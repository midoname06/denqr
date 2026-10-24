import { BRAND_LOGOS } from '@qrv/core';
import { config } from '../../config.js';
import { escapeHtml } from '../layout.js';

/**
 * Base comune delle pagine ospitate (`/<shortCode>` dei QR dinamici con
 * `hostedPage: true`): vCard, Più Links, File, Evento, App Store.
 *
 * Sono pagine servite ad alta frequenza a chi ha appena inquadrato un
 * codice col telefono, quindi: HTML statico, CSS inline, nessun framework,
 * nessun font esterno, tutto sotto i 30 KB. Devono aprirsi in un istante
 * anche con una connessione mobile scarsa.
 */

export const esc = escapeHtml;

/** URL pubblico di un file caricato (foto vCard, logo, PDF, audio…). */
export function fileUrl(fileId: string): string {
  return `${config.API_URL.replace(/\/$/, '')}/api/v1/files/${encodeURIComponent(fileId)}`;
}

/**
 * Le foto e i loghi arrivano già come URL assoluto dal builder (il campo
 * `photo` della vCard), oppure come id di file (`logoFileId`, `bgImageFileId`).
 * Questa funzione accetta entrambe le forme.
 */
export function immagine(valore: string): string {
  if (!valore) return '';
  return /^https?:\/\//i.test(valore) || valore.startsWith('data:') ? valore : fileUrl(valore);
}

/**
 * Il colore va sanificato: finisce dentro `style=""` e l'unica forma
 * ammessa è `#rrggbb`. Qualunque altra cosa torna al colore di ripiego.
 */
export function colore(valore: string | undefined, fallback: string): string {
  return valore && /^#[0-9a-fA-F]{6}$/.test(valore) ? valore : fallback;
}

/** Vero se un colore `#rrggbb` è chiaro: serve a scegliere testo scuro sopra. */
export function chiaro(hex: string): boolean {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return false;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h!, 16) / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.6;
}

/** URL sicuri per href: solo http(s), mailto, tel — mai `javascript:`. */
export function hrefSicuro(valore: string): string {
  const v = (valore ?? '').trim();
  if (/^(https?:|mailto:|tel:|sms:|geo:)/i.test(v)) return v;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(v)) return `https://${v}`;
  return '#';
}

const LOGHI = new Map(BRAND_LOGOS.map((b) => [b.id, b]));

/** Colore ufficiale del marchio, se la rete è nota. */
export function coloreRete(network: string | undefined): string | null {
  if (!network) return null;
  if (network === 'linkedin') return '#0A66C2';
  return LOGHI.get(network)?.hex ?? null;
}

/**
 * Badge della rete: il logo ufficiale (PNG in data URI, gli stessi
 * dell'anteprima nel builder), LinkedIn disegnato a mano perché Simple
 * Icons non lo distribuisce più, un glifo "link" per tutto il resto.
 */
export function badgeRete(network: string | undefined, size = 20): string {
  const logo = network ? LOGHI.get(network) : undefined;
  if (logo) {
    return `<img src="${logo.src}" alt="" aria-hidden="true" width="${size}" height="${size}" style="width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.22)}px;flex:none">`;
  }
  if (network === 'linkedin') {
    return `<span aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.22)}px;background:#0A66C2;color:#fff;flex:none"><svg viewBox="0 0 24 24" width="${Math.round(size * 0.66)}" height="${Math.round(size * 0.66)}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></span>`;
  }
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;opacity:.85"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>`;
}

/** Icone di sistema (lucide, tracciati inline) usate nelle pagine. */
export const ICONA = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  mobile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>',
  fax: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6"/><rect width="12" height="8" x="6" y="14"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
  apple: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>',
  android: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.81 10.81 0 0 0 1 18h22a10.81 10.81 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>',
} as const;

export interface ShellOptions {
  title: string;
  description?: string;
  /** Immagine per l'anteprima nelle chat (og:image). */
  image?: string;
  /** Sfondo dell'intera pagina, CSS `background`. */
  background?: string;
  /** Colore della barra del browser su mobile. */
  themeColor?: string;
  css?: string;
  body: string;
  /** Script inline opzionale (es. auto-redirect App Store). */
  script?: string;
  /** Lingua della pagina (attributo `lang`); di base italiano. */
  lingua?: string;
}

/**
 * Guscio comune: reset, font di sistema, `.page` centrata e larga al massimo
 * 480px (è una pagina da telefono), firma DenQr discreta in fondo.
 */
export function hostedShell(o: ShellOptions): string {
  const descr = o.description ? esc(o.description) : '';
  return `<!doctype html>
<html lang="${esc(o.lingua ?? 'it')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
${descr ? `<meta name="description" content="${descr}">` : ''}
<meta property="og:title" content="${esc(o.title)}">
${descr ? `<meta property="og:description" content="${descr}">` : ''}
${o.image ? `<meta property="og:image" content="${esc(o.image)}">` : ''}
<meta name="theme-color" content="${esc(o.themeColor ?? '#0C1B29')}">
<meta name="robots" content="noindex">
<style>
  :root { color-scheme: light; }
  *,*::before,*::after { box-sizing: border-box; }
  html,body { margin:0; min-height:100%; }
  body {
    background: ${o.background ?? '#0C1B29'};
    color: #0C1B29;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    padding: max(16px, env(safe-area-inset-top)) 16px max(20px, env(safe-area-inset-bottom));
    display: flex; flex-direction: column; align-items: center;
  }
  .page { width: 100%; max-width: 480px; margin: 0 auto; }
  a { color: inherit; }
  .btn {
    display:flex; align-items:center; justify-content:center; gap:9px;
    min-height: 50px; padding: 0 18px; border-radius: 999px; border: 0;
    font: inherit; font-size: 15px; font-weight: 700; text-decoration: none; cursor: pointer;
    transition: transform .15s ease-out, filter .15s ease-out;
  }
  .btn:active { transform: scale(.985); }
  .btn svg { width: 19px; height: 19px; flex: none; }
  .btn-primary { background: #FDB312; color: #0C1B29; }
  .btn-primary:hover { filter: brightness(1.04); }
  .btn-outline { background: #fff; color: #0C1B29; border: 1.5px solid #E5E7EB; }
  .btn-outline:hover { border-color: #0C1B29; }
  .firma {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    margin-top: 28px; font-size: 13px; font-weight: 800; letter-spacing: -.01em;
    color: rgba(255,255,255,.7); text-decoration: none;
  }
  /* Logo attuale del sito: tessera lime con il mirino verde scuro. */
  .firma .tessera { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 6px; background: #9FE870; flex: none; }
  .firma .marchio { width: 17px; height: 17px; }
  .firma > span:last-child { color: #FFFFFF; }
  .firma b { color: #9FE870; font-weight: 800; }
  .firma.scuro > span:last-child { color: #0E0F0C; }
  .firma.scuro b { color: #163300; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
  ${o.css ?? ''}
</style>
</head>
<body>
  <main class="page">${o.body}</main>
  ${o.script ? `<script>${o.script}</script>` : ''}
</body>
</html>`;
}

/** La firma col marchio DenQr sotto ogni pagina: chiara su fondo scuro, o `scuro` su fondo chiaro. */
export function firma(tono: 'chiaro' | 'scuro' = 'chiaro'): string {
  return `<a class="firma${tono === 'scuro' ? ' scuro' : ''}" href="${esc(config.APP_URL)}" rel="noopener"><span class="tessera" aria-hidden="true"><svg class="marchio" viewBox="0 0 100 100"><path d="M15 32V15h17M68 15h17v17M32 85H15V68M85 68v17H68" fill="none" stroke="#163300" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="33" y="33" width="34" height="34" rx="9" fill="none" stroke="#163300" stroke-width="8"/><rect x="47" y="47" width="6" height="6" rx="1.3" fill="#163300"/></svg></span><span>Den<b>Qr</b></span></a>`;
}
