import { traduttore, type Lingua } from '../lingua.js';
import { BASE_CSS, escapeHtml, logoHtml } from './layout.js';

/** Durata della pagina prima del salto alla destinazione. */
const ATTESA_MS = 2000;

/**
 * Pagina di passaggio con il marchio DenQr, per i QR dinamici del piano Free.
 *
 * Due secondi di logo prima della destinazione: è il "prezzo" del piano
 * gratuito e insieme un canale di scoperta (chi scansiona vede chi ha fatto
 * il codice). I piani a pagamento saltano dritti alla destinazione.
 *
 * Il salto avviene in tre modi, dal più al meno affidabile: JavaScript,
 * `meta refresh` se JS è spento, e un link cliccabile se anche quello
 * fallisce. Nessuno resta mai bloccato su questa pagina.
 *
 * Niente font web qui: la pagina vive due secondi, il marchio usa il
 * grassetto di sistema e arriva subito.
 */
export function brandingPage(destinazione: string, appUrl: string, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const url = escapeHtml(destinazione);
  // Dentro <script> l'HTML non protegge: un "</script>" nell'URL chiuderebbe
  // il blocco. Il "<" diventa <, che per JS è lo stesso carattere.
  const urlJs = JSON.stringify(destinazione).replace(/</g, '\\u003c');
  const secondi = Math.round(ATTESA_MS / 1000);
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<meta http-equiv="refresh" content="${secondi};url=${url}" />
<title>${escapeHtml(t('Reindirizzamento'))} · DenQr</title>
<style>
  ${BASE_CSS}
  body {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 32px 16px; text-align: center; gap: 0;
  }
  .scheda {
    width: 100%; max-width: 380px; background: #fff; border-radius: 28px; padding: 34px 28px 30px;
    animation: entra .45s cubic-bezier(.22,1,.36,1) both;
  }
  .sopra { font-size: 14px; color: var(--muted); margin: 0 0 18px; }
  .marchio { gap: 14px; }
  .marchio .tessera { width: 64px; height: 64px; }
  .marchio .tessera svg { width: 64px; height: 64px; }
  .marchio .nome { font-size: 44px; letter-spacing: -0.03em; line-height: 1; }
  .barra { height: 6px; border-radius: 999px; background: var(--sage); margin: 28px 0 0; overflow: hidden; }
  .barra i { display: block; height: 100%; width: 100%; background: var(--lime); border-radius: inherit;
    transform-origin: left; animation: riempi ${ATTESA_MS}ms linear both; }
  .stato { font-size: 14px; color: var(--body); margin: 14px 0 0; font-weight: 600; }
  .vai { font-size: 13px; color: var(--muted); margin: 22px 0 0; max-width: 380px; }
  .vai a { color: var(--ink); font-weight: 600; word-break: break-all; }
  @keyframes riempi { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes entra { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: none; } }
  @media (max-width: 400px) { .marchio .nome { font-size: 38px; } .marchio .tessera { width: 56px; height: 56px; } .marchio .tessera svg { width: 44px; height: 44px; } }
  @media (prefers-reduced-motion: reduce) { .scheda, .barra i { animation: none; } }
</style>
</head>
<body>
  <div class="scheda">
    <p class="sopra">${escapeHtml(t('QR Code creato con')).replace('QR Code', 'QR&nbsp;Code')}</p>
    ${logoHtml(appUrl, 'marchio')}
    <div class="barra" aria-hidden="true"><i></i></div>
    <p class="stato" role="status">${escapeHtml(t('Ti stiamo portando a destinazione…'))}</p>
  </div>
  <p class="vai">${escapeHtml(t('Se non succede nulla,'))} <a href="${url}" rel="noopener">${escapeHtml(t('continua qui'))}</a>.</p>
  <script>setTimeout(function(){ location.replace(${urlJs}); }, ${ATTESA_MS});</script>
</body>
</html>`;
}
