import { traduttore, type Lingua } from '../../lingua.js';
import { embedVideo } from '@qrv/core';
import { esc, fileUrl, firma, hostedShell, hrefSicuro, ICONA } from './shared.js';

/**
 * Pagina del QR "Video": il lettore in cima (YouTube/Vimeo incorporati con
 * i domini senza cookie, oppure `<video>` per un file caricato o un link
 * diretto .mp4/.webm), poi titolo, testo e il pulsante facoltativo.
 */

interface VideoDati {
  url: string;
  fileId: string;
  fileName: string;
  title: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
  autoplay: boolean;
}

export function videoPage(d: VideoDati, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const titolo = d.title || t('Guarda il video');
  const incorporato = d.url ? embedVideo(d.url) : null;
  /* Il link ha la precedenza: i QR vecchi con un file caricato passano al link
     appena ne viene inserito uno (il caricamento non si offre più nel builder). */
  const sorgente = d.url ? hrefSicuro(d.url) : d.fileId ? fileUrl(d.fileId) : '';

  let lettore: string;
  if (incorporato) {
    const parametri = d.autoplay ? (incorporato.provider === 'youtube' ? '?autoplay=1&mute=1&playsinline=1&rel=0' : '&autoplay=1&muted=1') : incorporato.provider === 'youtube' ? '?rel=0&playsinline=1' : '';
    lettore = `<div class="player"><iframe src="${esc(incorporato.embedUrl + parametri)}" title="${esc(titolo)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  } else if (sorgente) {
    /* Con autoplay serve `muted`: i browser mobili bloccano l'audio automatico. */
    lettore = `<div class="player"><video controls playsinline preload="metadata"${d.autoplay ? ' autoplay muted' : ''} src="${esc(sorgente)}"></video></div>`;
  } else {
    lettore = `<div class="player vuoto">${ICONA.file}</div>`;
  }

  const body = `
  <article class="card">
    ${lettore}
    <div class="corpo">
      <h1>${esc(titolo)}</h1>
      ${d.description ? `<p class="descr">${esc(d.description)}</p>` : ''}
      ${d.buttonUrl ? `<a class="btn btn-primary" href="${esc(hrefSicuro(d.buttonUrl))}" target="_blank" rel="noopener">${esc(d.buttonLabel || t('Scopri di più'))}</a>` : ''}
      ${!incorporato && !d.url && d.fileId ? `<a class="btn btn-outline" href="${esc(sorgente)}" download="${esc(d.fileName || '')}">${ICONA.download}<span>${esc(t('Scarica il video'))}</span></a>` : ''}
      ${incorporato ? `<a class="apri" href="${esc(hrefSicuro(d.url))}" target="_blank" rel="noopener">${esc(t('Apri su {servizio}', { servizio: incorporato.provider === 'youtube' ? 'YouTube' : 'Vimeo' }))}</a>` : ''}
    </div>
  </article>
  ${firma('chiaro')}`;

  const css = `
    .card { background:#fff; border-radius:22px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.35); }
    .player { position:relative; width:100%; aspect-ratio:16/9; background:#000; }
    .player iframe, .player video { position:absolute; inset:0; width:100%; height:100%; border:0; display:block; }
    .player.vuoto { display:flex; align-items:center; justify-content:center; color:#94A3B8; }
    .player.vuoto svg { width:44px; height:44px; }
    .corpo { padding:20px 22px 22px; display:flex; flex-direction:column; gap:10px; }
    h1 { margin:0; font-size:21px; font-weight:800; line-height:1.2; letter-spacing:-.01em; text-wrap:balance; }
    .descr { margin:0; font-size:15px; line-height:1.55; color:#64748B; white-space:pre-line; }
    .btn { margin-top:6px; }
    .btn + .btn { margin-top:0; }
    .apri { align-self:center; margin-top:4px; font-size:13px; font-weight:600; color:#64748B; text-decoration:none; }
    .apri:hover { color:#0C1B29; text-decoration:underline; }
  `;

  return hostedShell({
    lingua: l, title: titolo, description: d.description || undefined, css, body });
}
