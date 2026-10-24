import { traduttore, type Lingua } from '../../lingua.js';
import { badgeRete, chiaro, colore, coloreRete, esc, firma, hostedShell, hrefSicuro, immagine } from './shared.js';

/**
 * Pagina-link di "Più Links": un elenco di pulsanti su uno sfondo scelto
 * dall'utente. È la controparte 1:1 di `LinkPagePreview.tsx` nel builder.
 */

interface Voce {
  id?: string;
  label: string;
  url: string;
  icon?: string;
  network?: string;
  color?: string;
}

interface MultiLinkDati {
  title: string;
  subtitle: string;
  logoFileId: string;
  theme: 'pieno' | 'contorno' | 'griglia' | 'compatto';
  links: Voce[];
  heading: string;
  headingColor: string;
  description: string;
  descriptionColor: string;
  bgType: 'solid' | 'gradient' | 'image';
  bgColor: string;
  bgColor2: string;
  bgImageFileId: string;
  noLogo: boolean;
  videoUrl: string;
  metaTitle: string;
  metaDescription: string;
  hoursEnabled: boolean;
  hoursFrom: string;
  hoursTo: string;
}

/** YouTube e Vimeo si incorporano; qualunque altro video resta un link. */
function embedVideo(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function multilinkPage(d: MultiLinkDati, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const bg1 = colore(d.bgColor, '#0C1B29');
  const bg2 = colore(d.bgColor2, '#3D5DF9');
  const sfondoImg = d.bgType === 'image' && d.bgImageFileId ? immagine(d.bgImageFileId) : '';
  const sfondo =
    sfondoImg
      ? `#0C1B29 url("${esc(sfondoImg)}") center / cover no-repeat fixed`
      : d.bgType === 'gradient'
        ? `linear-gradient(160deg, ${bg1}, ${bg2}) fixed`
        : bg1;

  const titolo = d.heading || d.title;
  const descr = d.description || d.subtitle;
  const colTitolo = colore(d.headingColor, '#FFFFFF');
  const colDescr = colore(d.descriptionColor, '');
  const logo = !d.noLogo ? immagine(d.logoFileId) : '';
  const video = d.videoUrl ? embedVideo(d.videoUrl) : null;
  const orari = d.hoursEnabled && (d.hoursFrom || d.hoursTo);
  const griglia = d.theme === 'griglia';
  const contorno = d.theme === 'contorno';
  /* Sfondo chiaro (tinta unita o sfumatura fra due chiari): testo e firma
     passano allo scuro, altrimenti la descrizione bianca sparisce. */
  const fondoChiaro = !sfondoImg && chiaro(bg1) && (d.bgType !== 'gradient' || chiaro(bg2));

  const voci = (d.links ?? [])
    .filter((l) => l?.url?.trim())
    .map((l) => {
      const c = colore(l.color, '') || coloreRete(l.network) || '#0C1B29';
      const style = contorno
        ? `border:1.5px solid ${c};background:rgba(255,255,255,.94);color:${c}`
        : `background:${c};color:#fff`;
      return `<li><a href="${esc(hrefSicuro(l.url))}" target="_blank" rel="noopener" style="${style}">${badgeRete(l.network, griglia ? 26 : 20)}<span>${esc(l.label || 'Link')}</span></a></li>`;
    })
    .join('');

  const body = `
    ${
      !d.noLogo
        ? `<div class="logo">${logo ? `<img src="${esc(logo)}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true" fill="#0C1B29" style="width:44px;height:44px;opacity:.3"><circle cx="12" cy="8.4" r="4.3"/><path d="M3.7 21.6c0-4.5 3.7-7.2 8.3-7.2s8.3 2.7 8.3 7.2z"/></svg>`}</div>`
        : ''
    }
    <h1 class="titolo" style="color:${colTitolo}">${esc(titolo)}</h1>
    ${descr ? `<p class="descr" style="${colDescr ? `color:${colDescr}` : ''}">${esc(descr)}</p>` : ''}
    ${orari ? `<p class="orari">${esc(d.hoursFrom || '—')} – ${esc(d.hoursTo || '—')}</p>` : ''}
    ${
      d.videoUrl
        ? video
          ? `<div class="video"><iframe src="${esc(video)}" title="Video" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
          : `<a class="btn btn-outline" style="margin-top:16px" href="${esc(hrefSicuro(d.videoUrl))}" target="_blank" rel="noopener">${esc(t('Guarda il video'))}</a>`
        : ''
    }
    <ul class="links ${esc(d.theme)}">${voci}</ul>
    ${firma(fondoChiaro ? 'scuro' : 'chiaro')}`;

  const css = `
    body { background:${sfondo}; }
    .page { padding-top: 24px; }
    .logo { display:flex; justify-content:center; }
    .logo img, .logo svg { width:96px; height:96px; border-radius:999px; object-fit:cover; background:rgba(255,255,255,.95); }
    .logo svg { padding:22px; }
    .titolo { margin:18px 0 0; font-size:24px; font-weight:800; text-align:center; letter-spacing:-.01em; text-wrap:balance; }
    .descr { margin:8px auto 0; max-width:38ch; font-size:15px; line-height:1.5; text-align:center; color:${fondoChiaro ? 'rgba(12,27,41,.75)' : 'rgba(255,255,255,.88)'}; }
    .orari { width:fit-content; margin:14px auto 0; padding:6px 14px; border-radius:999px; background:rgba(255,255,255,.92); color:#16A34A; font-size:13px; font-weight:800; }
    .video { margin-top:18px; aspect-ratio:16/9; border-radius:14px; overflow:hidden; background:#000; }
    .video iframe { width:100%; height:100%; border:0; display:block; }
    .links { list-style:none; margin:22px 0 0; padding:0; display:grid; gap:10px; }
    .links.griglia { grid-template-columns:1fr 1fr; }
    .links a { display:flex; align-items:center; gap:12px; min-height:54px; padding:0 18px; border-radius:14px; text-decoration:none; font-size:15.5px; font-weight:700; transition: transform .15s ease-out, filter .15s ease-out; }
    .links a:active { transform:scale(.985); }
    .links a:hover { filter:brightness(1.06); }
    .links a span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .links.compatto a { min-height:46px; border-radius:999px; font-size:14.5px; }
    .links.griglia a { flex-direction:column; justify-content:center; gap:8px; min-height:104px; text-align:center; padding:14px 12px; }
    .links.griglia a span { white-space:normal; line-height:1.25; }
  `;

  return hostedShell({
    lingua: l,
    title: d.metaTitle || titolo,
    description: d.metaDescription || descr || undefined,
    image: logo || undefined,
    themeColor: sfondoImg ? '#0C1B29' : bg1,
    background: sfondo,
    css,
    body,
  });
}
