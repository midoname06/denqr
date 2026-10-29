/**
 * Intestazione personalizzata delle pagine ospitate (DenQr Quiz e DenQr
 * IdeaLab): sfondo dello stile, un colore o una foto; il blocco del testo
 * (icona, titolo, descrizione) si sposta dove si vuole, come in un editor
 * grafico, con allineamento, dimensione e colore propri.
 *
 * La posizione è in percentuale (0-100) dello spazio libero: 0 = attaccato
 * a sinistra/in alto, 100 = a destra/in basso. Il blocco resta nel flusso
 * della pagina (spostamento relativo + traslazione in orizzontale, spaziatori
 * flessibili in verticale), quindi su un telefono stretto l'intestazione si allunga invece
 * di tagliare il testo.
 */

import { z } from 'zod';

export const TESTATA_SFONDI = ['tema', 'colore', 'foto'] as const;
export const TESTATA_ALLINEA = ['left', 'center', 'right'] as const;
export const TESTATA_LIMITI = { altezzaMin: 160, altezzaMax: 420, titoloMin: 20, titoloMax: 44, veloMax: 80 } as const;

export interface Testata {
  sfondo: (typeof TESTATA_SFONDI)[number];
  /** Colore pieno (`#rrggbb`), con `sfondo: 'colore'`. */
  colore?: string;
  /** Foto (URL http/https), con `sfondo: 'foto'`. */
  foto?: string;
  /** Quanto scurire la foto perché il testo si legga: 0-80 (%). */
  velo?: number;
  x: number;
  y: number;
  allinea: (typeof TESTATA_ALLINEA)[number];
  /** Dimensione del titolo in px. */
  titolo: number;
  /** Colore del testo (`#rrggbb`); assente = quello dello stile. */
  testo?: string;
  /** Altezza minima dell'intestazione in px. */
  altezza: number;
  icona: boolean;
}

/** Larghezza massima del blocco del testo: lascia sempre un po' di spazio per spostarlo di lato. */
export const LARGHEZZA_BLOCCO = 82;

export const TESTATA_DEFAULT: Testata = { sfondo: 'tema', x: 50, y: 50, allinea: 'center', titolo: 28, altezza: 220, icona: true };

const HEX = /^#[0-9a-fA-F]{6}$/;
/* Niente virgolette, parentesi, barre rovesciate o spazi: l'URL finisce dentro `url("…")` nel CSS. */
const URL_SICURO = /^https?:\/\/[^\s"'()\\<>]+$/;

const limita = (v: unknown, min: number, max: number, def: number) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : def;
  return Math.round(Math.min(max, Math.max(min, n)));
};

/** Intestazione pulita da qualunque input (payload salvato, anteprima): valori fuori posto tornano al default. */
export function testataPulita(v: unknown): Testata | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const r = v as Record<string, unknown>;
  const colore = typeof r.colore === 'string' && HEX.test(r.colore) ? r.colore : undefined;
  const foto = typeof r.foto === 'string' && r.foto.length <= 500 && URL_SICURO.test(r.foto) ? r.foto : undefined;
  let sfondo = (TESTATA_SFONDI as readonly unknown[]).includes(r.sfondo) ? (r.sfondo as Testata['sfondo']) : 'tema';
  if ((sfondo === 'colore' && !colore) || (sfondo === 'foto' && !foto)) sfondo = 'tema';
  return {
    sfondo,
    ...(colore ? { colore } : {}),
    ...(foto ? { foto } : {}),
    velo: limita(r.velo, 0, TESTATA_LIMITI.veloMax, 35),
    x: limita(r.x, 0, 100, 50),
    y: limita(r.y, 0, 100, 50),
    allinea: (TESTATA_ALLINEA as readonly unknown[]).includes(r.allinea) ? (r.allinea as Testata['allinea']) : 'center',
    titolo: limita(r.titolo, TESTATA_LIMITI.titoloMin, TESTATA_LIMITI.titoloMax, 28),
    ...(typeof r.testo === 'string' && HEX.test(r.testo) ? { testo: r.testo } : {}),
    altezza: limita(r.altezza, TESTATA_LIMITI.altezzaMin, TESTATA_LIMITI.altezzaMax, 220),
    icona: r.icona !== false,
  };
}

/** Per gli schemi dei payload: un'intestazione non valida si scarta, non blocca il salvataggio. */
export const testataSchema = z.unknown().optional().transform(testataPulita);

/**
 * CSS dell'intestazione personalizzata, da mettere dopo quello della pagina.
 * `sel` è la classe dell'intestazione (es. `.qz-testa`), che contiene un solo
 * `.tt-blocco` con icona, titolo e descrizione; `icona` è lo sfondo CSS
 * dell'icona dello stile. Senza intestazione personalizzata: stringa vuota.
 */
export function cssTestata(t: Testata | undefined, sel: string, icona: string): string {
  if (!t) return '';
  const s = `${sel}.tt`;
  const fondo =
    t.sfondo === 'foto' && t.foto
      ? `linear-gradient(rgba(0,0,0,${(t.velo ?? 0) / 100}),rgba(0,0,0,${(t.velo ?? 0) / 100})),url("${t.foto}") center/cover no-repeat,#222`
      : t.sfondo === 'colore' && t.colore
        ? t.colore
        : '';
  const margineIcona = t.allinea === 'left' ? '0 0 14px' : t.allinea === 'right' ? '0 0 14px auto' : '0 auto 14px';
  /* Gli pseudo-elementi dell'intestazione diventano gli spaziatori verticali (le decorazioni dello stile si spengono). */
  const spaziatore = 'content:""; display:block; position:static; width:auto; height:auto; min-height:0; margin:0; padding:0; border:0; border-radius:0; background:none; box-shadow:none; opacity:1;';
  return `
  ${s} { display:flex; flex-direction:column; min-height:${t.altezza}px; padding:22px 22px; text-align:${t.allinea};${fondo ? ` background:${fondo}; border-bottom:0; box-shadow:none;` : ''}${t.testo ? ` color:${t.testo};` : ''} }
  ${s}::before { ${spaziatore} flex:${t.y} 1 0px; }
  ${s}::after { ${spaziatore} flex:${100 - t.y} 1 0px; }
  ${s} .tt-blocco { position:relative; align-self:flex-start; max-width:${LARGHEZZA_BLOCCO}%; left:${t.x}%; transform:translateX(-${t.x}%); }
  ${s} .tt-blocco::before { ${t.icona ? `content:""; display:block; width:52px; height:52px; margin:${margineIcona}; border-radius:16px; background:${icona};` : 'content:none;'} }
  ${s} h1 { font-size:min(${t.titolo}px, 9vw); }
  ${s} p { margin-left:${t.allinea === 'left' ? '0' : 'auto'}; margin-right:${t.allinea === 'right' ? '0' : 'auto'}; }`;
}
