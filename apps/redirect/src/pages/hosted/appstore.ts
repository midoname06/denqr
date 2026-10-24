import { traduttore, type Lingua } from '../../lingua.js';
import { esc, firma, hostedShell, hrefSicuro, ICONA } from './shared.js';

/**
 * Pagina di scelta del negozio per il QR "App Store", mostrata quando il
 * dispositivo non è riconoscibile (es. desktop) o quando sono disponibili
 * entrambi i link. Su iPhone/Android il server manda direttamente al
 * negozio giusto senza passare da qui (vedi `index.ts`).
 */

interface AppStoreDati {
  appName: string;
  ios: string;
  android: string;
  fallback: string;
}

export function appStorePage(d: AppStoreDati, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const body = `
  <article class="card">
    <div class="icona">${ICONA.download}</div>
    <h1>${esc(d.appName)}</h1>
    <p>${esc(t('Scegli il negozio del tuo dispositivo per scaricare l’app.'))}</p>
    <div class="negozi">
      ${d.ios ? `<a class="btn negozio" href="${esc(hrefSicuro(d.ios))}" rel="noopener">${ICONA.apple}<span><small>${esc(t('Scarica su'))}</small>App Store</span></a>` : ''}
      ${d.android ? `<a class="btn negozio" href="${esc(hrefSicuro(d.android))}" rel="noopener">${ICONA.android}<span><small>${esc(t('Disponibile su'))}</small>Google Play</span></a>` : ''}
    </div>
    ${d.fallback ? `<a class="sito" href="${esc(hrefSicuro(d.fallback))}" rel="noopener">${esc(t('Oppure visita il sito'))}</a>` : ''}
  </article>
  ${firma('chiaro')}`;

  const css = `
    .card { background:#fff; border-radius:22px; padding:30px 24px 26px; text-align:center; box-shadow:0 24px 60px rgba(0,0,0,.35); }
    .icona { display:flex; align-items:center; justify-content:center; width:64px; height:64px; margin:0 auto 16px; border-radius:18px; background:#FFF6E0; color:#D9950A; }
    .icona svg { width:28px; height:28px; }
    h1 { margin:0; font-size:22px; font-weight:800; letter-spacing:-.01em; }
    p { margin:8px 0 0; font-size:14.5px; line-height:1.5; color:#64748B; }
    .negozi { display:flex; flex-direction:column; gap:10px; margin-top:22px; }
    .negozio { background:#0C1B29; color:#fff; justify-content:flex-start; padding:0 20px; min-height:58px; border-radius:14px; }
    .negozio svg { width:26px; height:26px; }
    .negozio span { display:flex; flex-direction:column; align-items:flex-start; line-height:1.1; font-size:17px; }
    .negozio small { font-size:11px; font-weight:600; opacity:.75; letter-spacing:.02em; }
    .sito { display:inline-block; margin-top:18px; font-size:13.5px; font-weight:600; color:#3D5DF9; }
  `;

  return hostedShell({
    lingua: l, title: t('Scarica {app}', { app: d.appName }), css, body });
}
