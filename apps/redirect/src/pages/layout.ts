import { traduttore, type Lingua } from '../lingua.js';
/**
 * Pagine pubbliche servite dal redirect (password, scaduto, in pausa…).
 * HTML statico, senza framework: sono pagine leggerissime servite ad alta
 * frequenza, con la stessa identità visiva del sito (`apps/web/src/styles/index.css`):
 * sabbia #e8ebe6, inchiostro #0e0f0c, un solo accento lime #9fe870, titoli
 * Archivo 900 condensato maiuscolo.
 */

/**
 * Le immagini (icone 3D) stanno nel sito, in `apps/web/public/redirect/`: il
 * redirect non serve file statici. Si legge l'env direttamente e non da
 * `config` per non trascinare la validazione dell'intera configurazione
 * dentro i test delle pagine.
 */
const APP_URL = (process.env.APP_URL ?? 'https://denqr.com').replace(/\/$/, '');
export const asset = (path: string) => `${APP_URL}/${path.replace(/^\//, '')}`;

/**
 * Archivo condensato e Inter serviti da denqr.com (`apps/web/public/fonts`),
 * non da Google Fonts: così l'IP di chi apre un QR non arriva a Google senza
 * consenso. Se il font non si carica resta Arial Narrow, anch'esso stretto.
 */
export const FONT_LINK =
  `<style>@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62% 125%;font-display:swap;src:url(${asset('fonts/archivo-latin.woff2')}) format('woff2')}` +
  `@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url(${asset('fonts/inter-latin.woff2')}) format('woff2')}</style>`;

/** Variabili e regole comuni alle pagine del redirect. */
export const BASE_CSS = `
  :root {
    color-scheme: light;
    --ink: #0e0f0c; --ink-deep: #163300; --body: #454745; --muted: #5e615b;
    --sage: #e8ebe6; --line: #dfe2dc; --lime: #9fe870; --lime-pale: #e2f6d5;
    --display: 'Archivo', 'Arial Narrow', 'Helvetica Neue Condensed', Arial, sans-serif;
    --text: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; background: var(--sage); color: var(--ink); font-family: var(--text); -webkit-font-smoothing: antialiased; }
  .titolo {
    font-family: var(--display); font-weight: 900; font-stretch: 66%; font-variation-settings: 'wdth' 66;
    text-transform: uppercase; letter-spacing: -0.01em; line-height: .95; margin: 0; text-wrap: balance;
  }
  .logo { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
  .logo .tessera { display: inline-flex; width: 36px; height: 36px; flex: none; }
  .logo .tessera svg { width: 36px; height: 36px; }
  .logo .nome { font-weight: 900; font-size: 24px; letter-spacing: -0.035em; color: #062312; }
  .logo .nome b { color: #5FA82A; font-weight: 900; }
`;

/**
 * Logo DenQr come nel sito (`LogoTessera` in `apps/web/src/components/site/Logo.tsx`
 * e `public/favicon.svg`): tessera verde #82c644 con il mirino #062312.
 */
const MIRINO = `<svg viewBox="0 0 100 100" aria-hidden="true">
<rect width="100" height="100" rx="24" fill="#82C644"/>
<g fill="none" stroke="#062312" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
<path d="M22 37V22h15"/><path d="M63 22h15v15"/><path d="M22 63v15h15"/><path d="M78 63v15H63"/></g>
<rect x="37.5" y="37.5" width="25" height="25" rx="7" fill="none" stroke="#062312" stroke-width="8.5"/>
<rect x="46" y="46" width="8" height="8" rx="2" fill="#062312"/>
<rect x="48.6" y="48.6" width="2.8" height="2.8" rx="0.8" fill="#82C644"/></svg>`;

export function logoHtml(href = APP_URL, classe = ''): string {
  return `<a class="logo ${classe}" href="${escapeHtml(href)}" rel="noopener" aria-label="DenQr"><span class="tessera">${MIRINO}</span><span class="nome">Den<b>Qr</b></span></a>`;
}

export function pageLayout(input: { title: string; body: string; lingua?: Lingua }): string {
  const t = traduttore(input.lingua ?? 'it');
  return `<!doctype html>
<html lang="${input.lingua ?? 'it'}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${escapeHtml(input.title)} · DenQr</title>
${FONT_LINK}
<style>
  ${BASE_CSS}
  body { display: flex; flex-direction: column; align-items: center; padding: 24px 16px 40px; }
  header { width: 100%; max-width: 440px; display: flex; justify-content: center; padding: 8px 0 28px; }
  main { width: 100%; max-width: 440px; margin: auto 0; }
  .card { background: #fff; border-radius: 28px; padding: 32px 28px 30px; text-align: center; }
  .icona { width: 112px; height: 112px; margin: -4px auto 14px; display: block; }
  h1.titolo { font-size: 34px; }
  p { font-size: 15px; line-height: 1.6; color: var(--body); margin: 12px 0 0; text-wrap: pretty; }
  form { display: flex; flex-direction: column; gap: 10px; text-align: left; margin-top: 24px; }
  label { font-size: 13px; font-weight: 600; color: var(--ink); }
  input[type="password"] {
    height: 48px; border-radius: 14px; border: 1px solid var(--line); background: #f7f8f6; padding: 0 16px;
    font: inherit; font-size: 16px; color: var(--ink); outline: none; transition: border-color .15s, box-shadow .15s;
  }
  input[type="password"]:focus { border-color: var(--ink-deep); background: #fff; box-shadow: 0 0 0 4px rgba(159,232,112,.45); }
  button {
    height: 50px; border: none; border-radius: 999px; background: var(--lime); color: var(--ink);
    font: inherit; font-weight: 700; font-size: 16px; cursor: pointer; margin-top: 6px;
    transition: background-color .15s, transform .1s;
  }
  button:hover { background: #8fdc5e; }
  button:active { transform: scale(.98); }
  button:focus-visible { outline: 3px solid var(--ink-deep); outline-offset: 2px; }
  .error { color: #a8200d; background: #ffe7e3; border-radius: 12px; padding: 10px 12px; font-size: 14px; margin: 0 0 4px; }
  footer { margin-top: 24px; font-size: 13px; color: var(--muted); }
  footer a { color: var(--ink); font-weight: 600; }
  @media (max-width: 400px) { .card { padding: 26px 20px 24px; } h1.titolo { font-size: 30px; } }
</style>
</head>
<body>
  <header>${logoHtml()}</header>
  <main><div class="card">${input.body}</div></main>
  <footer>${escapeHtml(t('Crea anche tu i tuoi QR Code su'))} <a href="${escapeHtml(APP_URL)}" rel="noopener">denqr.com</a></footer>
</body>
</html>`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
