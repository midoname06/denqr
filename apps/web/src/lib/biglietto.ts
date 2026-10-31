import { buildMatrix, encodeQrContent, parseDesign, renderSvg, DEFAULT_DESIGN } from '@qrv/core';
import type { Lingua } from '@/i18n/lingue';

/**
 * Biglietto da visita con QR Code vCard, disegnato in SVG.
 *
 * Un solo disegno serve all'anteprima e al file da stampare: l'unità è il
 * decimo di millimetro, il biglietto è 85 × 55 mm (850 × 550) e attorno c'è
 * l'abbondanza di 3 mm che chiedono le tipografie. Lo sfondo arriva fino al
 * bordo dell'abbondanza; testi e QR restano almeno 4 mm dentro il taglio.
 * L'anteprima mostra solo l'area di taglio (stesso SVG, altra `viewBox`).
 *
 * Il font è quello di sistema (Helvetica/Arial): un SVG rasterizzato su
 * canvas non può caricare i font del sito, e così anteprima e PNG coincidono.
 */

export type ModelloBiglietto = 'classico' | 'scuro' | 'colore' | 'minimal';
export type Lato = 'fronte' | 'retro';

export interface DatiBiglietto {
  nome: string;
  cognome: string;
  ruolo: string;
  azienda: string;
  telefono: string;
  email: string;
  sito: string;
  indirizzo: string;
}

export const DATI_VUOTI: DatiBiglietto = { nome: '', cognome: '', ruolo: '', azienda: '', telefono: '', email: '', sito: '', indirizzo: '' };

/**
 * Mostrati finché il modulo è tutto vuoto, così l'anteprima non è un
 * rettangolo bianco; anche come segnaposto dei campi. Uno per lingua, con
 * nome, telefono e indirizzo del paese (persone e studi inventati).
 */
export const ESEMPI_BIGLIETTO: Record<Lingua, DatiBiglietto> = {
  it: {
    nome: 'Giulia',
    cognome: 'Bianchi',
    ruolo: 'Architetta',
    azienda: 'Studio Bianchi',
    telefono: '+39 333 123 4567',
    email: 'giulia@studiobianchi.it',
    sito: 'www.studiobianchi.it',
    indirizzo: 'Via Roma 10, Milano',
  },
  en: {
    nome: 'Emma',
    cognome: 'Clarke',
    ruolo: 'Architect',
    azienda: 'Clarke Studio',
    telefono: '+44 20 7946 0123',
    email: 'emma@clarkestudio.co.uk',
    sito: 'www.clarkestudio.co.uk',
    indirizzo: '10 High Street, Bristol',
  },
  es: {
    nome: 'Lucía',
    cognome: 'García',
    ruolo: 'Arquitecta',
    azienda: 'Estudio García',
    telefono: '+34 612 345 678',
    email: 'lucia@estudiogarcia.es',
    sito: 'www.estudiogarcia.es',
    indirizzo: 'Calle Mayor 10, Madrid',
  },
  fr: {
    nome: 'Camille',
    cognome: 'Martin',
    ruolo: 'Architecte',
    azienda: 'Atelier Martin',
    telefono: '+33 6 12 34 56 78',
    email: 'camille@ateliermartin.fr',
    sito: 'www.ateliermartin.fr',
    indirizzo: '10 rue des Lilas, Lyon',
  },
  de: {
    nome: 'Anna',
    cognome: 'Schneider',
    ruolo: 'Architektin',
    azienda: 'Studio Schneider',
    telefono: '+49 30 1234 5678',
    email: 'anna@studio-schneider.de',
    sito: 'www.studio-schneider.de',
    indirizzo: 'Hauptstraße 10, Berlin',
  },
  pt: {
    nome: 'Mariana',
    cognome: 'Souza',
    ruolo: 'Arquiteta',
    azienda: 'Estúdio Souza',
    telefono: '+55 11 91234-5678',
    email: 'mariana@estudiosouza.com.br',
    sito: 'www.estudiosouza.com.br',
    indirizzo: 'Rua das Flores 10, São Paulo',
  },
};

export const MODELLI_BIGLIETTO: { id: ModelloBiglietto; nome: string; descrizione: string }[] = [
  { id: 'classico', nome: 'Classico', descrizione: 'Bianco con barra di colore, QR sul fronte' },
  { id: 'scuro', nome: 'Scuro', descrizione: 'Fondo scuro elegante, QR sul fronte' },
  { id: 'colore', nome: 'Colore', descrizione: 'Fronte a tinta piena, QR grande sul retro' },
  { id: 'minimal', nome: 'Minimal', descrizione: 'Tutto centrato, QR grande sul retro' },
];

export const COLORI_BIGLIETTO = ['#163300', '#1f5fbf', '#0f766e', '#7c3aed', '#be123c', '#c2410c', '#111827'];

const W = 850;
const H = 550;
/** Abbondanza: 3 mm per lato. */
const B = 30;
/** Margine di sicurezza dal taglio. */
const M = 55;
const FONT = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const SCURO = '#14181f';

/** Pixel del PNG a 300 dpi: 91 × 61 mm con l'abbondanza, 85 × 55 mm senza. */
export const PIXEL_STAMPA = { conAbbondanza: { w: 1075, h: 720 }, senza: { w: 1004, h: 650 } };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function luminanza(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}

/** Testo leggibile sopra un colore di fondo. */
export function testoSu(hex: string): string {
  return luminanza(hex) > 0.36 ? SCURO : '#ffffff';
}

/** Il colore scelto va bene come colore dei moduli del QR su bianco? (contrasto ≥ 4,5) */
const scuroAbbastanza = (hex: string) => 1.05 / (luminanza(hex) + 0.05) >= 4.5;

/* Larghezza stimata del testo: niente misure col canvas, così il disegno è
   lo stesso sul server e nel browser. Helvetica sta in media sul 0,53 em
   (0,58 in grassetto); si tiene un po' di margine. */
/* Sotto i 17 decimi di millimetro (circa 5 punti) un testo stampato non si
   legge più: oltre quel limite si accorcia con "…" invece di rimpicciolire. */
function adatta(testo: string, dimensione: number, max: number, grassetto = false, minimo = Math.min(dimensione, Math.max(dimensione * 0.72, 17))): { testo: string; size: number } {
  const em = grassetto ? 0.6 : 0.55;
  const serve = testo.length * em;
  const size = Math.max(minimo, Math.min(dimensione, max / Math.max(serve, 0.01)));
  if (serve * size <= max) return { testo, size };
  const caratteri = Math.max(1, Math.floor(max / (size * em)) - 1);
  return { testo: `${testo.slice(0, caratteri).trimEnd()}…`, size };
}

function testo(
  t: string,
  x: number,
  y: number,
  o: { size: number; max: number; colore: string; peso?: 400 | 600 | 700; ancora?: 'start' | 'middle'; spaziatura?: number; maiuscolo?: boolean },
): string {
  if (!t) return '';
  const contenuto = o.maiuscolo ? t.toUpperCase() : t;
  const grassetto = (o.peso ?? 400) >= 600;
  const f = adatta(contenuto, o.size, o.max - (o.spaziatura ?? 0) * contenuto.length, grassetto);
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${f.size.toFixed(1)}" font-weight="${o.peso ?? 400}" fill="${o.colore}"${o.ancora === 'middle' ? ' text-anchor="middle"' : ''}${o.spaziatura ? ` letter-spacing="${o.spaziatura}"` : ''}>${esc(f.testo)}</text>`;
}

/** Nome e cognome: su una riga se ci stanno ben leggibili, altrimenti su due. */
function nome(d: DatiBiglietto, x: number, y: number, o: { size: number; max: number; colore: string; ancora?: 'start' | 'middle' }): string {
  const intero = `${d.nome} ${d.cognome}`.trim();
  const unaRiga = intero.length * 0.6 * o.size * 0.8 <= o.max;
  if (unaRiga || !d.nome.trim() || !d.cognome.trim()) return testo(intero, x, y, { ...o, peso: 700 });
  const size = Math.min(o.size, (o.max / (Math.max(d.nome.trim().length, d.cognome.trim().length) * 0.6)) * 0.98);
  const passo = Math.round(Math.max(size, 30) * 1.08);
  return testo(d.nome.trim(), x, y - passo, { ...o, size, peso: 700 }) + testo(d.cognome.trim(), x, y, { ...o, size, peso: 700 });
}

/* Icone (tracciati Lucide, licenza ISC) disegnate a 24 × 24. */
const ICONE = {
  telefono: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  email: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  sito: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  indirizzo: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
} as const;

function icona(nome: keyof typeof ICONE, x: number, y: number, size: number, colore: string): string {
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${colore}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONE[nome]}</g>`;
}

/** Righe di contatto con icona, dall'alto in basso a partire da `y`. */
function contatti(d: DatiBiglietto, x: number, y: number, max: number, coloreTesto: string, coloreIcona: string, passo = 44): string {
  const righe = (['telefono', 'email', 'sito', 'indirizzo'] as const).filter((k) => d[k].trim());
  return righe
    .map((k, i) => {
      const yy = y + i * passo;
      return icona(k, x, yy - 21, 24, coloreIcona) + testo(d[k].trim(), x + 38, yy, { size: 23, max: max - 38, colore: coloreTesto });
    })
    .join('');
}

/** Il testo vCard del QR: lo stesso encoder del generatore e del server. */
export function vcardBiglietto(d: DatiBiglietto): string | null {
  const nome = d.nome.trim();
  const cognome = d.cognome.trim();
  // Lo schema vCard vuole nome e cognome: senza uno dei due il QR non c'è ancora.
  if (!nome || !cognome) return null;
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) ? d.email.trim() : '';
  try {
    return encodeQrContent({
      typeId: 'vcard',
      mode: 'static',
      payload: {
        firstName: nome,
        lastName: cognome,
        role: d.ruolo,
        company: d.azienda,
        phone: d.telefono,
        email,
        website: d.sito,
        address: d.indirizzo,
      },
    });
  } catch {
    return null;
  }
}

/** Traduce i pochi testi fissi stampati sul biglietto (di base restano in italiano). */
type Traduci = (testo: string) => string;

function qr(contenuto: string | null, x: number, y: number, size: number, colore: string, id: string, t: Traduci): string {
  if (!contenuto) {
    // Segnaposto finché mancano nome o cognome.
    return `<rect x="${x + 2}" y="${y + 2}" width="${size - 4}" height="${size - 4}" rx="12" fill="#ffffff" stroke="#9aa1ab" stroke-width="3" stroke-dasharray="12 9"/>` +
      testo('QR Code', x + size / 2, y + size / 2 - 4, { size: 24, max: size - 30, colore: '#5b616b', peso: 700, ancora: 'middle' }) +
      testo(t('con nome e cognome'), x + size / 2, y + size / 2 + 26, { size: 17, max: size - 24, colore: '#5b616b', ancora: 'middle' });
  }
  const design = parseDesign({ ...DEFAULT_DESIGN, foreground: colore, background: '#ffffff', margin: 0 });
  /* Correzione bassa: sul biglietto il QR è stampato pulito, senza logo
     sopra, e con meno moduli ogni quadratino è più grande — su 2 cm conta. */
  const svg = renderSvg(buildMatrix(contenuto, 'low'), design, { idPrefix: id });
  return svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `);
}

/** Riquadro bianco con il QR dentro (serve sui fondi scuri o colorati). */
function qrInRiquadro(contenuto: string | null, x: number, y: number, size: number, colore: string, id: string, t: Traduci): string {
  const pad = Math.round(size * 0.08);
  return `<rect x="${x - pad}" y="${y - pad}" width="${size + pad * 2}" height="${size + pad * 2}" rx="${pad * 1.2}" fill="#ffffff"/>` + qr(contenuto, x, y, size, colore, id, t);
}

/** Misure del logo dentro un riquadro massimo, rispettando le sue proporzioni. */
function misuraLogo(rapporto: number | undefined, wMax: number, hMax: number): { w: number; h: number } {
  const r = rapporto && Number.isFinite(rapporto) && rapporto > 0 ? rapporto : 1;
  return r >= wMax / hMax ? { w: wMax, h: wMax / r } : { w: hMax * r, h: hMax };
}

function logoSvg(logo: string, x: number, y: number, w: number, h: number): string {
  return `<image href="${esc(logo)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
}

/** Logo centrato in una targhetta bianca grande quanto lui (retro dei modelli scuri e colorati). */
function logoInTarghetta(logo: string, rapporto: number | undefined, cx: number, cy: number, wMax: number, hMax: number, pad: number): { svg: string; basso: number } {
  const { w, h } = misuraLogo(rapporto, wMax, hMax);
  const x = cx - w / 2;
  const y = cy - h / 2;
  return {
    svg: `<rect x="${x - pad}" y="${y - pad}" width="${w + pad * 2}" height="${h + pad * 2}" rx="${pad}" fill="#ffffff"/>` + logoSvg(logo, x, y, w, h),
    basso: y + h + pad,
  };
}

export interface OpzioniBiglietto {
  dati: DatiBiglietto;
  modello: ModelloBiglietto;
  colore: string;
  /** Immagine del logo come data URL (resta nel browser). */
  logo?: string | null;
  /** Larghezza diviso altezza del logo: serve a fargli stare attorno la targhetta giusta. */
  logoRapporto?: number;
  /** Mostra l'abbondanza (file per la tipografia) o solo l'area di taglio (anteprima). */
  abbondanza?: boolean;
  /** Prefisso degli id interni dell'SVG: due biglietti nella stessa pagina non devono pestarsi. */
  id?: string;
  /** Traduzione dei testi fissi ("Inquadra per salvare il contatto"…) nella lingua della pagina. */
  tr?: Traduci;
}

/** SVG di un lato del biglietto. */
export function svgBiglietto(lato: Lato, o: OpzioniBiglietto): string {
  const d = o.dati;
  const t: Traduci = o.tr ?? ((x) => x);
  const id = `${o.id ?? 'b'}-${lato}`;
  const nomeCompleto = `${d.nome} ${d.cognome}`.trim();
  const vcard = vcardBiglietto(d);
  const accento = o.colore;
  const suAccento = testoSu(accento);
  const coloreQr = scuroAbbastanza(accento) ? accento : SCURO;
  const corpo: string[] = [];
  const sfondo = (colore: string) => `<rect x="${-B}" y="${-B}" width="${W + B * 2}" height="${H + B * 2}" fill="${colore}"/>`;

  if (o.modello === 'classico') {
    if (lato === 'fronte') {
      const qrSize = 230;
      const qrX = W - M - qrSize;
      const max = qrX - M - 40;
      corpo.push(sfondo('#ffffff'), `<rect x="${-B}" y="${-B}" width="${B + 22}" height="${H + B * 2}" fill="${accento}"/>`);
      if (o.logo) { const l = misuraLogo(o.logoRapporto, 240, 70); corpo.push(logoSvg(o.logo, M + 10, M - 5, l.w, l.h)); }
      else corpo.push(testo(d.azienda, M + 10, M + 40, { size: 24, max, colore: accento, peso: 700, spaziatura: 1.5, maiuscolo: true }));
      corpo.push(
        nome(d, M + 10, 228, { size: 50, max, colore: SCURO }),
        testo(d.ruolo, M + 10, 272, { size: 26, max, colore: accento, peso: 600 }),
        contatti(d, M + 10, 352, max, '#3a3f47', accento),
      );
      corpo.push(qr(vcard, qrX, H - M - qrSize - 10, qrSize, coloreQr, id, t));
    } else {
      corpo.push(sfondo(accento));
      if (o.logo) corpo.push(logoInTarghetta(o.logo, o.logoRapporto, W / 2, H / 2 - 20, 380, 150, 26).svg);
      else corpo.push(testo(d.azienda || nomeCompleto, W / 2, H / 2 + 10, { size: 54, max: W - M * 2, colore: suAccento, peso: 700, ancora: 'middle' }));
      corpo.push(testo(d.sito, W / 2, H - M - 10, { size: 24, max: W - M * 2, colore: suAccento, ancora: 'middle', spaziatura: 1 }));
    }
  } else if (o.modello === 'scuro') {
    if (lato === 'fronte') {
      const qrSize = 200;
      const qrX = W - M - qrSize - 10;
      const max = qrX - M - 50;
      corpo.push(sfondo(SCURO));
      if (o.logo) { const l = misuraLogo(o.logoRapporto, 240, 70); corpo.push(logoSvg(o.logo, M, M - 5, l.w, l.h)); }
      else corpo.push(testo(d.azienda, M, M + 40, { size: 22, max, colore: '#c9ced6', peso: 600, spaziatura: 2, maiuscolo: true }));
      corpo.push(
        nome(d, M, 225, { size: 50, max, colore: '#ffffff' }),
        `<rect x="${M}" y="248" width="70" height="5" rx="2.5" fill="${luminanza(accento) < 0.03 ? '#ffffff' : accento}"/>`,
        testo(d.ruolo, M, 298, { size: 25, max, colore: '#c9ced6' }),
        contatti(d, M, 372, max, '#e6e9ee', luminanza(accento) < 0.03 ? '#c9ced6' : accento, 42),
      );
      corpo.push(qrInRiquadro(vcard, qrX, H - M - qrSize - 16, qrSize, SCURO, id, t));
    } else {
      corpo.push(sfondo(SCURO), `<rect x="${-B}" y="${H - 22}" width="${W + B * 2}" height="${22 + B}" fill="${luminanza(accento) < 0.03 ? '#3a3f47' : accento}"/>`);
      let ySito = H / 2 + 80;
      if (o.logo) {
        const t = logoInTarghetta(o.logo, o.logoRapporto, W / 2, H / 2 - 40, 380, 150, 26);
        corpo.push(t.svg);
        ySito = t.basso + 60;
      } else corpo.push(testo(d.azienda || nomeCompleto, W / 2, H / 2, { size: 54, max: W - M * 2, colore: '#ffffff', peso: 700, ancora: 'middle' }));
      corpo.push(testo(d.sito, W / 2, ySito, { size: 24, max: W - M * 2, colore: '#c9ced6', ancora: 'middle', spaziatura: 1 }));
    }
  } else if (o.modello === 'colore') {
    if (lato === 'fronte') {
      const max = W - M * 2;
      const tenue = suAccento === '#ffffff' ? 'rgba(255,255,255,0.82)' : 'rgba(20,24,31,0.78)';
      corpo.push(sfondo(accento));
      if (o.logo) {
        const l = misuraLogo(o.logoRapporto, 230, 62);
        corpo.push(`<rect x="${M - 12}" y="${M - 20}" width="${l.w + 24}" height="${l.h + 24}" rx="12" fill="#ffffff"/>`, logoSvg(o.logo, M, M - 8, l.w, l.h));
      }
      else corpo.push(testo(d.azienda, M, M + 40, { size: 24, max, colore: suAccento, peso: 700, spaziatura: 1.5, maiuscolo: true }));
      corpo.push(
        nome(d, M, 238, { size: 56, max, colore: suAccento }),
        testo(d.ruolo, M, 284, { size: 27, max, colore: tenue }),
        contatti(d, M, 368, max, suAccento, suAccento, 42),
      );
    } else {
      const qrSize = 270;
      corpo.push(sfondo('#ffffff'));
      corpo.push(qr(vcard, (W - qrSize) / 2, 62, qrSize, coloreQr, id, t));
      corpo.push(
        testo(t('Inquadra per salvare il contatto'), W / 2, 395, { size: 23, max: W - M * 2, colore: '#5b616b', ancora: 'middle' }),
        testo(d.azienda || nomeCompleto, W / 2, 448, { size: 30, max: W - M * 2, colore: accento === '#ffffff' ? SCURO : coloreQr, peso: 700, ancora: 'middle' }),
        `<rect x="${-B}" y="${H - 16}" width="${W + B * 2}" height="${16 + B}" fill="${accento}"/>`,
      );
    }
  } else {
    // minimal
    if (lato === 'fronte') {
      const max = W - M * 2;
      corpo.push(sfondo('#ffffff'));
      if (o.logo) { const l = misuraLogo(o.logoRapporto, 240, 70); corpo.push(logoSvg(o.logo, W / 2 - l.w / 2, M - 10, l.w, l.h)); }
      else corpo.push(testo(d.azienda, W / 2, M + 40, { size: 21, max, colore: '#5b616b', peso: 600, ancora: 'middle', spaziatura: 3, maiuscolo: true }));
      corpo.push(
        nome(d, W / 2, 248, { size: 50, max, colore: SCURO, ancora: 'middle' }),
        testo(d.ruolo, W / 2, 292, { size: 22, max, colore: '#5b616b', ancora: 'middle', spaziatura: 2.5, maiuscolo: true }),
        `<rect x="${W / 2 - 35}" y="318" width="70" height="4" rx="2" fill="${accento}"/>`,
      );
      /* Contatti a coppie su una riga finché ci stanno; i lunghi vanno da soli. */
      const righe: string[] = [];
      for (const coppia of [[d.telefono, d.email], [d.sito, d.indirizzo]]) {
        const pieni = coppia.map((v) => v.trim()).filter(Boolean);
        const insieme = pieni.join('   ·   ');
        if (insieme.length * 0.55 * 23 <= max) righe.push(insieme);
        else righe.push(...pieni);
      }
      const passo = righe.length > 3 ? 34 : 40;
      righe.filter(Boolean).forEach((r, i, tutte) => {
        corpo.push(testo(r, W / 2, H - M - 6 - (tutte.length - 1 - i) * passo, { size: righe.length > 3 ? 21 : 23, max, colore: '#3a3f47', ancora: 'middle' }));
      });
    } else {
      const qrSize = 260;
      corpo.push(sfondo('#f5f5f0'));
      corpo.push(qrInRiquadro(vcard, (W - qrSize) / 2, 82, qrSize, coloreQr, id, t));
      corpo.push(
        testo(t('Inquadra per salvare il contatto'), W / 2, 438, { size: 22, max: W - M * 2, colore: '#5b616b', ancora: 'middle', spaziatura: 0.5 }),
        `<rect x="${W / 2 - 35}" y="466" width="70" height="4" rx="2" fill="${accento}"/>`,
      );
    }
  }

  const vista = o.abbondanza ? `${-B} ${-B} ${W + B * 2} ${H + B * 2}` : `0 0 ${W} ${H}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vista}" role="img" aria-label="${esc(t(lato === 'fronte' ? 'Fronte del biglietto da visita' : 'Retro del biglietto da visita'))}"><defs><clipPath id="${id}-c"><rect x="${-B}" y="${-B}" width="${W + B * 2}" height="${H + B * 2}"/></clipPath></defs><g clip-path="url(#${id}-c)">${corpo.join('')}</g></svg>`;
}

/** Qualche testo non ci sta ed è stato accorciato con "…" (sul biglietto, non nel QR). */
export function testiAccorciati(o: OpzioniBiglietto): boolean {
  return (['fronte', 'retro'] as const).some((lato) => svgBiglietto(lato, o).includes('…</text>'));
}

/** PNG a 300 dpi di un lato, nel browser (SVG rasterizzato su canvas). */
export async function pngBiglietto(lato: Lato, o: OpzioniBiglietto): Promise<Blob> {
  const px = o.abbondanza ? PIXEL_STAMPA.conAbbondanza : PIXEL_STAMPA.senza;
  const svg = svgBiglietto(lato, { ...o, id: `${o.id ?? 'b'}-png` }).replace('<svg ', `<svg width="${px.w}" height="${px.h}" `);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((ok, ko) => {
      img.onload = () => ok();
      img.onerror = () => ko(new Error('Immagine non disegnabile'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = px.w;
    canvas.height = px.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas non disponibile');
    ctx.drawImage(img, 0, 0, px.w, px.h);
    return await new Promise<Blob>((ok, ko) => canvas.toBlob((b) => (b ? ok(b) : ko(new Error('PNG non riuscito'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
