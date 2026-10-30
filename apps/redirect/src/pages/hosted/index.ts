import { linguaDa, traduttore, type Lingua } from '../../lingua.js';
import { notFoundPage } from '../states.js';
import { LIMITI_IDEALAB_PRUDENTI, LIMITI_LOST_PRUDENTI, LIMITI_QUIZ_PRUDENTI, lostDocument, lostEntroIlPiano, lostPerVisitatore, type LostData, quizDocument, quizEntroIlPiano, quizPerVisitatore, type QuizData, denqrFormChiusoDocument, denqrFormDocument, denqrPageDocument, idealabDocument, idealabEntroIlPiano, idealabPerVisitatore, moduloChiuso, denqrPageVcard, getPlugin, parsePayload, type DenqrFormData, type DenqrPageData, type IdeaLabData } from '@qrv/core';
import { config } from '../../config.js';
import type { QrRedirectConfig } from '../../resolver.js';
import { appStorePage } from './appstore.js';
import { eventPage } from './event.js';
import { filePage, type InfoFile } from './file.js';
import { videoPage } from './video.js';
import { menuPage } from './menu.js';
import { multilinkPage } from './multilink.js';
import { esc, fileUrl, firma, hostedShell, hrefSicuro, immagine } from './shared.js';
import { vcardPage } from './vcard.js';

/**
 * Smista i QR con pagina ospitata al renderer del loro tipo.
 *
 * Ogni renderer riceve il payload già validato dallo schema del plugin
 * (`parsePayload`): così un payload salvato con un campo in meno non fa
 * cadere la pagina, prende i default. I tipi ritirati dal catalogo
 * (menu, coupon, business…) hanno una pagina generica: i QR già stampati
 * devono continuare ad aprire qualcosa di sensato.
 */

export type EsitoOspitato = { html: string } | { redirect: string };

export interface ContestoOspitato {
  shortCode: string;
  /** Sistema operativo di chi scansiona, dal user agent. */
  os: string | null;
  /** Paese di chi guarda (ISO, dal GeoIP): preseleziona la bandiera nei campi telefono. */
  paese?: string | null;
  /** Tipo e peso del file caricato (QR File), letti dal database. */
  file?: InfoFile | null;
  /** Intestazione Accept-Language di chi guarda: con il paese decide la lingua dei testi fissi di DenQr IdeaLab. */
  acceptLanguage?: string | null;
}

/** `qr.denqr.com/<shortCode>/contatto.vcf` — il file vCard per "Salva contatto". */
export function vcfUrl(shortCode: string): string {
  return `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}/contatto.vcf`;
}

/** `qr.denqr.com/<shortCode>/evento.ics` — il file calendario. */
export function icsUrl(shortCode: string): string {
  return `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}/evento.ics`;
}

export function renderHosted(qr: QrRedirectConfig, ctx: ContestoOspitato): EsitoOspitato {
  const d = parsePayload(qr.type, qr.payload) as Record<string, any>;
  /* Scritte fisse nella lingua dell'account di chi ha creato il QR. */
  const l = linguaDa(qr.ownerLocale);

  switch (qr.type) {
    case 'vcard':
      return { html: vcardPage(d as any, { vcfUrl: vcfUrl(ctx.shortCode) }, l) };

    case 'denqrpage':
      return { html: paginaDenqr(d as DenqrPageData, ctx.shortCode, undefined, qr.ownerLocale) };

    case 'denqrform':
      return { html: moduloDenqr(d as DenqrFormData, ctx.shortCode, undefined, ctx.paese, qr.ownerLocale) };

    case 'idealab':
      return { html: laboratorioIdee(idealabEntroIlPiano(idealabPerVisitatore(d as IdeaLabData, { paese: ctx.paese, acceptLanguage: ctx.acceptLanguage }), qr.idealab ?? LIMITI_IDEALAB_PRUDENTI), ctx.shortCode, ctx.paese) };

    case 'denqrvote':
      /* La pagina vera la serve `paginaVotazione` in server.ts (cookie e gettone): qui si arriva solo per errore. */
      return { html: notFoundPage(l) };

    case 'denqrlost':
      return { html: paginaOggetto(lostEntroIlPiano(lostPerVisitatore(d as LostData, { paese: ctx.paese, acceptLanguage: ctx.acceptLanguage }), qr.lost ?? LIMITI_LOST_PRUDENTI), ctx.shortCode) };

    case 'denqrquiz':
      return { html: paginaQuiz(quizEntroIlPiano(quizPerVisitatore(d as QuizData, { paese: ctx.paese, acceptLanguage: ctx.acceptLanguage }), qr.quiz ?? LIMITI_QUIZ_PRUDENTI), ctx.shortCode) };

    case 'multilink':
    case 'linkinbio':
      return { html: multilinkPage(normalizzaMultilink(d), l) };

    case 'menu':
      /* Prima versione del tipo: solo un PDF caricato → pagina del file. */
      if (!(d.sections?.length > 0) && d.fileId) return { html: filePage({ ...d, kind: 'pdf', title: d.venue } as any, l, ctx.file) };
      /* Menu senza lingua salvata e senza traduzioni: testi fissi nella lingua
         del proprietario. Con traduzioni la lingua di base resta l'italiano,
         altrimenti il selettore delle lingue si confonderebbe. */
      return { html: menuPage((d.language || Object.keys(d.translations ?? {}).length ? d : { ...d, language: qr.ownerLocale }) as any, ctx.paese) };

    case 'file':
    case 'pdf':
    case 'image':
    case 'mp3':
      if (d.directDownload) return { redirect: fileUrl(d.fileId) };
      return { html: filePage(d as any, l, ctx.file) };

    case 'video':
      return { html: videoPage(d as any, l) };

    case 'event':
      return { html: eventPage(d as any, { icsUrl: icsUrl(ctx.shortCode) }, l) };

    case 'appstore': {
      // Dispositivo riconosciuto e negozio disponibile: dritti al negozio.
      if (ctx.os === 'iOS' && d.ios) return { redirect: hrefSicuro(d.ios) };
      if (ctx.os === 'Android' && d.android) return { redirect: hrefSicuro(d.android) };
      return { html: appStorePage(d as any, l) };
    }

    default:
      return { html: paginaGenerica(qr.type, d, l) };
  }
}

/* "Link Social" (ritirato) e "Più Links" condividono il renderer: il primo
   ha `title/subtitle/avatarFileId`, il secondo `heading/description/
   logoFileId`. Qui si allineano sui nomi del secondo. */
function normalizzaMultilink(d: Record<string, any>) {
  return {
    title: d.title ?? '',
    subtitle: d.subtitle ?? '',
    logoFileId: d.logoFileId || d.logo || d.avatarFileId || '',
    theme: (['pieno', 'contorno', 'griglia', 'compatto'] as const).includes(d.theme) ? d.theme : 'pieno',
    links: Array.isArray(d.links) ? d.links : [],
    heading: d.heading ?? '',
    headingColor: d.headingColor ?? '',
    description: d.description ?? d.bio ?? '',
    descriptionColor: d.descriptionColor ?? '',
    bgType: d.bgType ?? 'solid',
    bgColor: d.bgColor ?? '',
    bgColor2: d.bgColor2 ?? '',
    bgImageFileId: d.bgImageFileId || d.bgImage || '',
    noLogo: Boolean(d.noLogo),
    videoUrl: d.videoUrl ?? '',
    metaTitle: d.metaTitle ?? '',
    metaDescription: d.metaDescription ?? '',
    hoursEnabled: Boolean(d.hoursEnabled),
    hoursFrom: d.hoursFrom ?? '',
    hoursTo: d.hoursTo ?? '',
  };
}

/** Pagina di ripiego per i tipi ospitati senza un renderer dedicato. */
function paginaGenerica(tipo: string, d: Record<string, any>, l: Lingua): string {
  const t = traduttore(l);
  let nome = tipo;
  try {
    nome = getPlugin(tipo).name;
  } catch {
    /* tipo sconosciuto: resta l'id */
  }
  const titolo = d.title ?? d.venue ?? d.company ?? d.appName ?? nome;
  const testo = d.description ?? d.claim ?? '';
  const link = d.url ?? d.website ?? d.redeemUrl ?? '';
  const fileId = d.fileId ?? '';

  const body = `
  <article class="card">
    <p class="tipo">${esc(nome)}</p>
    <h1>${esc(String(titolo))}</h1>
    ${testo ? `<p class="descr">${esc(String(testo))}</p>` : ''}
    ${fileId ? `<a class="btn btn-primary" href="${esc(fileUrl(String(fileId)))}" target="_blank" rel="noopener">${esc(t('Apri il documento'))}</a>` : ''}
    ${link ? `<a class="btn ${fileId ? 'btn-outline' : 'btn-primary'}" href="${esc(hrefSicuro(String(link)))}" target="_blank" rel="noopener">${esc(t('Apri il link'))}</a>` : ''}
  </article>
  ${firma('chiaro')}`;

  const css = `
    .card { background:#fff; border-radius:22px; padding:28px 24px; box-shadow:0 24px 60px rgba(0,0,0,.35); display:flex; flex-direction:column; gap:10px; }
    .tipo { margin:0; font-size:11.5px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; color:#94A3B8; }
    h1 { margin:0; font-size:22px; font-weight:800; letter-spacing:-.01em; }
    .descr { margin:0; font-size:15px; line-height:1.55; color:#64748B; white-space:pre-line; }
    .btn { margin-top:8px; } .btn + .btn { margin-top:0; }
  `;
  return hostedShell({ lingua: l, title: String(titolo), css, body });
}

/** Contenuto del file .vcf: lo stesso testo del QR statico. */
export function vcfText(qr: QrRedirectConfig): string | null {
  if (qr.type === 'denqrpage') return denqrPageVcard(parsePayload('denqrpage', qr.payload) as unknown as DenqrPageData);
  if (qr.type !== 'vcard') return null;
  const plugin = getPlugin('vcard');
  return plugin.encodeStatic?.(parsePayload('vcard', qr.payload)) ?? null;
}

/** Contenuto del file .ics: il VEVENT del QR statico dentro un VCALENDAR. */
export function icsText(qr: QrRedirectConfig): string | null {
  if (qr.type !== 'event') return null;
  const vevent = getPlugin('event').encodeStatic?.(parsePayload('event', qr.payload));
  if (!vevent) return null;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DenQr//IT', vevent, 'END:VCALENDAR'].join('\r\n');
}

/**
 * DenQr Page: il documento lo costruisce `@qrv/core`, lo stesso
 * dell'anteprima nel builder. Serve sia da `qr.denqr.com/<codice>` sia da
 * `denqr.com/p/<nome>`; `url` è l'indirizzo pubblico, per le anteprime nelle chat.
 */
export function paginaDenqr(d: DenqrPageData, shortCode: string, url?: string, lingua?: string): string {
  const base = config.REDIRECT_URL.replace(/\/$/, '');
  return denqrPageDocument(d, {
    imageUrl: immagine,
    vcfUrl: vcfUrl(shortCode),
    firmaHref: config.APP_URL,
    url,
    trackUrl: `${base}/${encodeURIComponent(shortCode)}/clic`,
    lang: lingua,
  });
}

/** Indirizzo a cui il modulo invia le risposte. */
export function rispostaUrl(shortCode: string): string {
  return `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}/risposta`;
}

/**
 * DenQr Form: il documento lo costruisce `@qrv/core`, lo stesso
 * dell'anteprima nell'editor. Le risposte vanno a `/<codice>/risposta`.
 */
export function moduloDenqr(d: DenqrFormData, shortCode: string, url?: string, paese?: string | null, lingua?: string): string {
  /* I moduli salvano la loro lingua; quelli creati prima che esistesse la
     scelta prendono la lingua dell'account del proprietario. */
  const dati = d.lang ? d : { ...d, lang: lingua as DenqrFormData['lang'] };
  /* Dopo la data di chiusura scelta dal proprietario: niente modulo, solo il messaggio. */
  if (moduloChiuso(dati)) {
    return denqrFormChiusoDocument(dati, { imageUrl: immagine, firmaHref: config.APP_URL });
  }
  return denqrFormDocument(dati, {
    actionUrl: rispostaUrl(shortCode),
    imageUrl: immagine,
    firmaHref: config.APP_URL,
    url,
    paese: paese ?? undefined,
    flagBase: `${config.APP_URL.replace(/\/$/, '')}/flags`,
  });
}

/** Indirizzo a cui la pagina di un DenQr IdeaLab invia le idee. */
export function ideaUrl(shortCode: string): string {
  return `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}/idea`;
}

/** DenQr IdeaLab: la pagina pubblica, costruita da `@qrv/core` come un DenQr Form, con la sezione "Idee della community". */
export function laboratorioIdee(d: IdeaLabData, shortCode: string, paese?: string | null): string {
  const base = `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}`;
  return idealabDocument(d, {
    actionUrl: ideaUrl(shortCode),
    communityUrl: `${base}/community`,
    votoUrl: `${base}/voto`,
    imageUrl: immagine,
    firmaHref: config.APP_URL,
    paese: paese ?? undefined,
    flagBase: `${config.APP_URL.replace(/\/$/, '')}/flags`,
  });
}

/** DenQr Quiz: la pagina pubblica (senza soluzioni: le ha solo il server). */
export function paginaQuiz(d: QuizData, shortCode: string): string {
  const base = `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}`;
  return quizDocument(d, { inizioUrl: `${base}/quiz/inizio`, fineUrl: `${base}/quiz/fine`, firmaHref: config.APP_URL });
}

/** DenQr Lost: la pagina pubblica dell'oggetto (mai l'email del proprietario). */
export function paginaOggetto(d: LostData, shortCode: string, extra: { inviato?: boolean; errori?: Record<string, string> } = {}): string {
  const base = `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}`;
  const sito = config.APP_URL.replace(/\/$/, '');
  const lingua = d.lang && d.lang !== 'it' ? `/${d.lang}` : '';
  return lostDocument(d, { inviaUrl: `${base}/lost/messaggio`, firmaHref: config.APP_URL, privacyHref: `${sito}${lingua}/privacy`, ...extra });
}
