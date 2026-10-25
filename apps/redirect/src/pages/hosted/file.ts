import { LOCALE_INTL, traduttore, type Lingua } from '../../lingua.js';
import { asset } from '../layout.js';
import { esc, fileUrl, firma, hostedShell, ICONA } from './shared.js';

/**
 * Pagina del QR "File" (e dei suoi alias PDF, Immagine, MP3): chi inquadra
 * il codice col telefono vede subito che cosa sta per scaricare (tipo, peso,
 * nome) e un pulsante grande per il pollice. Su schermi larghi il PDF si
 * vede anche in anteprima. Con `directDownload` il server salta la pagina e
 * manda subito al file (vedi `index.ts`).
 *
 * Stesso stile delle altre pagine del redirect e del sito: fondo salvia,
 * scheda bianca, pulsante lime, icona 3D del tipo "File".
 */

interface FileDati {
  fileId: string;
  fileName: string;
  kind: 'pdf' | 'image' | 'document' | 'video' | 'audio' | 'other';
  title: string;
  description: string;
  directDownload: boolean;
}

/** Dati del file caricato, letti dal database dal server (facoltativi). */
export interface InfoFile {
  size: number;
  mimeType: string;
  originalName: string;
}

const ETICHETTA: Record<FileDati['kind'], string> = {
  pdf: 'Documento PDF',
  image: 'Immagine',
  document: 'Documento',
  video: 'Video',
  audio: 'Audio',
  other: 'File',
};

/** "relazione.final.PDF" → "PDF"; senza estensione, dal tipo MIME. */
function estensione(nome: string, mime: string | undefined): string {
  const m = /\.([a-z0-9]{1,5})$/i.exec(nome.trim());
  if (m) return m[1]!.toUpperCase();
  const dopo = mime?.split('/')[1]?.split(/[+.;-]/)[0];
  return dopo && dopo.length <= 5 ? dopo.toUpperCase() : '';
}

/** 245 KB, 1,2 MB… con i separatori della lingua della pagina. */
function peso(byte: number, l: Lingua): string {
  const n = new Intl.NumberFormat(LOCALE_INTL[l], { maximumFractionDigits: 1 });
  if (byte < 1024 * 1024) return `${n.format(Math.max(1, Math.round(byte / 1024)))} KB`;
  return `${n.format(byte / (1024 * 1024))} MB`;
}

export function filePage(d: FileDati, l: Lingua = 'it', info?: InfoFile | null): string {
  const t = traduttore(l);
  const url = fileUrl(d.fileId);
  const nomeFile = d.fileName || info?.originalName || '';
  const titolo = d.title || nomeFile || t(ETICHETTA[d.kind]);
  const ext = estensione(nomeFile, info?.mimeType);
  const etichettaScarica = t(d.kind === 'image' ? 'Scarica immagine' : d.kind === 'audio' ? 'Scarica audio' : d.kind === 'video' ? 'Scarica video' : 'Scarica');
  const apribile = d.kind === 'pdf' || d.kind === 'document' || d.kind === 'image';

  /* In alto: il contenuto vero quando il telefono lo sa mostrare bene
     (immagine, video, audio); per i documenti l'icona, e il PDF incorporato
     solo su schermi larghi (sui telefoni l'embed è inaffidabile). */
  let anteprima = '';
  switch (d.kind) {
    case 'image':
      anteprima = `<a class="anteprima img" href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(url)}" alt="${esc(titolo)}"></a>`;
      break;
    case 'video':
      anteprima = `<div class="anteprima"><video controls playsinline preload="metadata" src="${esc(url)}"></video></div>`;
      break;
    case 'pdf':
      anteprima = `<div class="anteprima pdf"><iframe src="${esc(url)}#toolbar=0&view=FitH" title="${esc(titolo)}" loading="lazy"></iframe></div>`;
      break;
  }

  const dettagli = [ext ? `<span class="chip">${esc(ext)}</span>` : `<span class="chip">${esc(t(ETICHETTA[d.kind]))}</span>`, info?.size ? `<span class="peso">${esc(peso(info.size, l))}</span>` : '']
    .filter(Boolean)
    .join('');

  const body = `
  <article class="scheda">
    ${anteprima}
    <div class="corpo">
      <div class="testa">
        <img class="icona" src="${esc(asset(d.kind === 'video' ? 'home/tipi/video.webp' : 'home/tipi/file.webp'))}" width="72" height="72" alt="" aria-hidden="true">
        <div class="dettagli">${dettagli}</div>
      </div>
      <h1>${esc(titolo)}</h1>
      ${d.description ? `<p class="descr">${esc(d.description)}</p>` : ''}
      ${nomeFile && nomeFile !== titolo ? `<p class="nomefile">${ICONA.file}<span>${esc(nomeFile)}</span></p>` : ''}
      ${d.kind === 'audio' ? `<audio controls preload="metadata" src="${esc(url)}"></audio>` : ''}
      <div class="azioni">
        <a class="azione principale" href="${esc(`${url}?download=1`)}" download="${esc(nomeFile)}">${ICONA.download}<span>${esc(etichettaScarica)}</span></a>
        ${apribile ? `<a class="azione secondaria" href="${esc(url)}" target="_blank" rel="noopener">${esc(t('Apri nel browser'))}</a>` : ''}
      </div>
    </div>
  </article>
  ${firma('scuro')}`;

  const css = `
    /* Scheda al centro dello schermo: sul telefono niente vuoto sotto. */
    body { background:#E8EBE6; color:#0E0F0C; min-height:100dvh; justify-content:center; }
    .page { padding-top: 8px; }
    .anteprima.img img[alt] { color:transparent; }
    .scheda { background:#fff; border-radius:28px; overflow:hidden; box-shadow:0 1px 0 rgba(14,15,12,.04), 0 24px 60px -32px rgba(22,51,0,.35); }
    .anteprima { background:#F4F6F2; border-bottom:1px solid #E3E6E0; }
    .anteprima.img img { display:block; width:100%; max-height:62vh; object-fit:contain; }
    .anteprima video { display:block; width:100%; max-height:62vh; background:#000; }
    .anteprima.pdf { display:none; }
    .anteprima.pdf iframe { display:block; width:100%; height:58vh; border:0; }
    @media (min-width: 720px) { .anteprima.pdf { display:block; } }
    .corpo { padding:24px 22px 22px; display:flex; flex-direction:column; gap:12px; }
    .testa { display:flex; align-items:center; gap:14px; }
    .icona { width:64px; height:64px; flex:none; object-fit:contain; filter:drop-shadow(0 6px 8px rgba(14,15,12,.14)); }
    .dettagli { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
    .chip { display:inline-flex; align-items:center; height:28px; padding:0 12px; border-radius:999px; background:#E2F6D5; color:#163300; font-size:13px; font-weight:800; letter-spacing:.04em; }
    .peso { font-size:14px; font-weight:600; color:#5E615B; }
    h1 { margin:4px 0 0; font-size:22px; line-height:1.25; font-weight:800; letter-spacing:-.01em; overflow-wrap:anywhere; text-wrap:balance; }
    .descr { margin:0; font-size:15.5px; line-height:1.55; color:#454745; white-space:pre-line; }
    .nomefile { display:flex; align-items:center; gap:8px; margin:0; padding:10px 12px; border-radius:14px; background:#F4F6F2; font-size:13.5px; color:#454745; }
    .nomefile svg { width:16px; height:16px; flex:none; color:#5E615B; }
    .nomefile span { min-width:0; overflow-wrap:anywhere; }
    audio { width:100%; margin-top:2px; }
    .azioni { display:flex; flex-direction:column; gap:10px; margin-top:8px; }
    .azione { display:flex; align-items:center; justify-content:center; gap:10px; min-height:56px; padding:0 20px; border-radius:999px; font-size:16.5px; font-weight:700; text-decoration:none; transition:transform .15s ease-out, background-color .15s ease-out, border-color .15s ease-out; }
    .azione:active { transform:scale(.98); }
    .azione svg { width:20px; height:20px; flex:none; }
    .principale { background:#9FE870; color:#163300; }
    .principale:hover { background:#8FDC5E; }
    .secondaria { background:#fff; color:#0E0F0C; border:1.5px solid #0E0F0C; }
    .secondaria:hover { background:#F4F6F2; }
    .azione:focus-visible { outline:3px solid #163300; outline-offset:2px; }
    @media (min-width: 520px) { .corpo { padding:28px 28px 26px; } h1 { font-size:24px; } }
  `;

  return hostedShell({
    lingua: l,
    title: titolo,
    description: d.description || undefined,
    image: d.kind === 'image' ? url : undefined,
    themeColor: '#E8EBE6',
    background: '#E8EBE6',
    css,
    body,
  });
}
