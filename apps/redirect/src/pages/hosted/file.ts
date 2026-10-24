import { traduttore, type Lingua } from '../../lingua.js';
import { esc, fileUrl, firma, hostedShell, ICONA } from './shared.js';

/**
 * Pagina del QR "File" (e dei suoi alias PDF, Immagine, MP3): anteprima
 * adatta al tipo di contenuto e pulsante di download. Con `directDownload`
 * il server salta la pagina e manda subito al file (vedi `index.ts`).
 */

interface FileDati {
  fileId: string;
  fileName: string;
  kind: 'pdf' | 'image' | 'document' | 'video' | 'audio' | 'other';
  title: string;
  description: string;
  directDownload: boolean;
}

const ETICHETTA: Record<FileDati['kind'], string> = {
  pdf: 'Documento PDF',
  image: 'Immagine',
  document: 'Documento',
  video: 'Video',
  audio: 'Audio',
  other: 'File',
};

export function filePage(d: FileDati, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const url = fileUrl(d.fileId);
  const nome = d.fileName || t(ETICHETTA[d.kind]);
  const titolo = d.title || nome;

  let anteprima: string;
  switch (d.kind) {
    case 'image':
      anteprima = `<a class="img" href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(url)}" alt="${esc(titolo)}"></a>`;
      break;
    case 'audio':
      anteprima = `<div class="media"><div class="disco">${ICONA.file}</div><audio controls preload="metadata" src="${esc(url)}"></audio></div>`;
      break;
    case 'video':
      anteprima = `<video class="video" controls playsinline preload="metadata" src="${esc(url)}"></video>`;
      break;
    case 'pdf':
      /* Sui telefoni l'embed del PDF è inaffidabile (iOS lo mostra a una
         pagina sola, Android spesso per niente): meglio un'anteprima
         onesta con il pulsante grande. Su schermi larghi si incorpora. */
      anteprima = `<iframe class="pdf" src="${esc(url)}#toolbar=0&view=FitH" title="${esc(titolo)}" loading="lazy"></iframe>`;
      break;
    default:
      anteprima = `<div class="media"><div class="disco">${ICONA.file}</div><p class="tipo">${esc(t(ETICHETTA[d.kind]))}</p></div>`;
  }

  const body = `
  <article class="card">
    ${anteprima}
    <div class="corpo">
      <h1>${esc(titolo)}</h1>
      ${d.description ? `<p class="descr">${esc(d.description)}</p>` : ''}
      ${d.fileName && d.title ? `<p class="nomefile">${esc(d.fileName)}</p>` : ''}
      <a class="btn btn-primary" href="${esc(`${url}?download=1`)}" download="${esc(d.fileName || '')}">${ICONA.download}<span>${esc(t(d.kind === 'image' ? 'Scarica immagine' : d.kind === 'audio' ? 'Scarica audio' : d.kind === 'video' ? 'Scarica video' : 'Scarica'))}</span></a>
      ${d.kind === 'pdf' || d.kind === 'document' ? `<a class="btn btn-outline" href="${esc(url)}" target="_blank" rel="noopener">${esc(t('Apri nel browser'))}</a>` : ''}
    </div>
  </article>
  ${firma('chiaro')}`;

  const css = `
    .card { background:#fff; border-radius:22px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.35); }
    .img { display:block; background:#0C1B29; }
    .img img { display:block; width:100%; max-height:70vh; object-fit:contain; }
    .video { display:block; width:100%; max-height:70vh; background:#000; }
    .pdf { display:none; width:100%; height:60vh; border:0; background:#F1F5F9; }
    @media (min-width: 720px) { .pdf { display:block; } }
    .media { display:flex; flex-direction:column; align-items:center; gap:16px; padding:32px 22px 8px; }
    .disco { display:flex; align-items:center; justify-content:center; width:84px; height:84px; border-radius:999px; background:#FFF6E0; color:#D9950A; }
    .disco svg { width:38px; height:38px; }
    .tipo { margin:0; font-size:13px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#94A3B8; }
    audio { width:100%; }
    .corpo { padding:20px 22px 22px; display:flex; flex-direction:column; gap:10px; }
    h1 { margin:0; font-size:21px; font-weight:800; line-height:1.2; letter-spacing:-.01em; text-wrap:balance; }
    .descr { margin:0; font-size:15px; line-height:1.55; color:#64748B; }
    .nomefile { margin:0; font-size:12.5px; color:#94A3B8; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .btn { margin-top:6px; }
    .btn + .btn { margin-top:0; }
  `;

  return hostedShell({
    lingua: l,
    title: titolo,
    description: d.description || undefined,
    image: d.kind === 'image' ? url : undefined,
    css,
    body,
  });
}
