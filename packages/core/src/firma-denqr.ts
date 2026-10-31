/**
 * Il badge "Creato con DenQr" in fondo alle pagine ospitate (menu, DenQr Page,
 * DenQr Form): un solo disegno per tutte, come i badge "made with" di altri
 * servizi. È una pastiglia bianca con bordo sottile, quindi si legge su
 * qualunque sfondo scelto da chi ha creato la pagina.
 *
 * Il marchio è un SVG in linea (nitido a ogni densità, nessuna richiesta in
 * più, funziona anche nell'anteprima `srcDoc`). Il testo e il link seguono la
 * lingua della pagina: chi lo tocca arriva sul sito nella stessa lingua
 * (`/en`, `/fr`…; l'italiano sta alla radice).
 */

const LINGUE = ['it', 'en', 'fr', 'de', 'es', 'pt'] as const;
type LinguaFirma = (typeof LINGUE)[number];

const CREATO_CON: Record<LinguaFirma, string> = {
  it: 'Creato con',
  en: 'Made with',
  fr: 'Créé avec',
  de: 'Erstellt mit',
  es: 'Creado con',
  pt: 'Criado com',
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Lingua del sito più vicina a quella della pagina; sconosciuta = italiano. */
export function linguaFirma(lang?: string): LinguaFirma {
  const l = (lang ?? '').slice(0, 2).toLowerCase();
  return (LINGUE as readonly string[]).includes(l) ? (l as LinguaFirma) : 'it';
}

const MARCHIO =
  '<svg class="dq-marchio" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="24" fill="#82C644"/><g fill="none" stroke="#062312" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M22 37V22h15"/><path d="M63 22h15v15"/><path d="M22 63v15h15"/><path d="M78 63v15H63"/></g><rect x="37.5" y="37.5" width="25" height="25" rx="7" fill="none" stroke="#062312" stroke-width="8.5"/><rect x="46" y="46" width="8" height="8" rx="2" fill="#062312"/><rect x="48.6" y="48.6" width="2.8" height="2.8" rx="0.8" fill="#82C644"/></svg>';

export const FIRMA_DENQR_CSS = `
.dq-firma { display:flex; justify-content:center; margin:28px 0 0; padding:0 12px; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif; }
.dq-badge { display:inline-flex; align-items:center; gap:7px; min-height:38px; padding:6px 15px 6px 8px; border-radius:999px; background:#FFFFFF; border:1px solid rgba(14,15,12,.12); box-shadow:0 1px 2px rgba(14,15,12,.06), 0 8px 18px -10px rgba(14,15,12,.35); color:#5E615B; text-decoration:none; font-size:12px; font-weight:500; line-height:1; letter-spacing:0; transition:transform .15s ease, box-shadow .15s ease; -webkit-tap-highlight-color:transparent; }
.dq-badge:hover { transform:translateY(-1px); box-shadow:0 1px 2px rgba(14,15,12,.08), 0 12px 22px -10px rgba(14,15,12,.42); }
.dq-badge:focus-visible { outline:2px solid #3D5DF9; outline-offset:2px; }
.dq-marchio { width:24px; height:24px; flex:none; display:block; }
.dq-nome { font-size:15px; font-weight:800; letter-spacing:-.02em; color:#163300; }
.dq-nome b { font-weight:800; color:#4C9A1E; }
@media (prefers-reduced-motion:reduce) { .dq-badge { transition:none; } .dq-badge:hover { transform:none; } }`;

/**
 * @param href   indirizzo del sito (es. `https://denqr.com`); vuoto = niente badge.
 * @param lang   lingua della pagina: sceglie testo e versione del sito.
 * @param origine tipo di pagina, solo per capire da dove arrivano i clic (utm).
 */
export function firmaDenqr(opts: { href?: string; lang?: string; origine: 'menu' | 'page' | 'form' | 'quiz' | 'lost' | 'vote'; anteprima?: boolean }): string {
  if (!opts.href) return '';
  const lingua = linguaFirma(opts.lang);
  const base = opts.href.replace(/\/+$/, '');
  const url = `${base}${lingua === 'it' ? '/' : `/${lingua}`}?utm_source=badge&utm_medium=${opts.origine}`;
  const extra = opts.anteprima ? ' tabindex="-1" onclick="return false"' : '';
  return `<div class="dq-firma"><a class="dq-badge" href="${esc(url)}" target="_blank" rel="noopener"${extra}><span>${esc(CREATO_CON[lingua])}</span>${MARCHIO}<span class="dq-nome">Den<b>Qr</b></span></a></div>`;
}
