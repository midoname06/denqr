import { traduttore, type Lingua } from '../../lingua.js';
import { badgeRete, colore, esc, firma, hostedShell, hrefSicuro, ICONA, immagine } from './shared.js';

/**
 * Pagina-biglietto della vCard dinamica.
 *
 * Riproduce i quattro modelli di `VCardTemplates.tsx` del builder
 * (classico, laterale, tondo, ritratto): l'anteprima che l'utente ha
 * composto è quella che chi scansiona deve trovare. Cambia solo la scala
 * (qui reale, lì miniaturizzata) e il fatto che qui i pulsanti funzionano.
 */

type Modello = 'classico' | 'laterale' | 'tondo' | 'ritratto';

interface VCardDati {
  firstName: string;
  lastName: string;
  role: string;
  company: string;
  phone: string;
  mobile: string;
  fax: string;
  email: string;
  website: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  note: string;
  photo: string;
  cardTemplate: Modello;
  cardColor: string;
  cardGradient: string;
  cardFont: string;
  social: { label: string; url: string }[];
}

const FONT: Record<string, string> = {
  Inter: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  Georgia: "Georgia, 'Times New Roman', serif",
  'Courier New': "'Courier New', Courier, monospace",
  Verdana: 'Verdana, Geneva, sans-serif',
};

/** Sagoma di persona al posto della foto mancante — mai il volto di un altro. */
function sagoma(fill: string, size: number, opacity: number): string {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:${size}px;height:${size}px;opacity:${opacity}" fill="${fill}"><circle cx="12" cy="8.4" r="4.3"/><path d="M3.7 21.6c0-4.5 3.7-7.2 8.3-7.2s8.3 2.7 8.3 7.2z"/></svg>`;
}

export function vcardPage(d: VCardDati, opzioni: { vcfUrl: string }, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const nome = [d.firstName, d.lastName].filter(Boolean).join(' ');
  const col = colore(d.cardColor, '#3D5DF9');
  const grad = colore(d.cardGradient, '');
  const sfondo = grad ? `linear-gradient(135deg, ${col}, ${grad})` : col;
  const font = FONT[d.cardFont] ?? FONT.Inter;
  const foto = immagine(d.photo);
  const sottotitolo = [d.role, d.company].filter(Boolean).join(' · ');
  const indirizzo = [d.address, [d.zip, d.city].filter(Boolean).join(' '), d.state, d.country]
    .filter(Boolean)
    .join(', ');

  /* Le tre azioni rapide: solo quelle per cui c'è un dato. */
  const azioni = [
    d.mobile || d.phone
      ? { icona: ICONA.phone, label: t('Chiama'), href: `tel:${(d.mobile || d.phone).replace(/[^\d+]/g, '')}` }
      : null,
    d.email ? { icona: ICONA.mail, label: 'Email', href: `mailto:${d.email}` } : null,
    d.website ? { icona: ICONA.globe, label: t('Sito'), href: hrefSicuro(d.website) } : null,
  ].filter((a): a is NonNullable<typeof a> => a !== null);

  const righe = [
    { icona: ICONA.mobile, label: t('Cellulare'), value: d.mobile, href: `tel:${d.mobile.replace(/[^\d+]/g, '')}` },
    { icona: ICONA.phone, label: t('Telefono'), value: d.phone, href: `tel:${d.phone.replace(/[^\d+]/g, '')}` },
    { icona: ICONA.fax, label: 'Fax', value: d.fax, href: '' },
    { icona: ICONA.mail, label: 'Email', value: d.email, href: `mailto:${d.email}` },
    { icona: ICONA.globe, label: t('Sito web'), value: d.website.replace(/^https?:\/\//, ''), href: hrefSicuro(d.website) },
    {
      icona: ICONA.pin,
      label: t('Indirizzo'),
      value: indirizzo,
      href: indirizzo ? `https://maps.google.com/?q=${encodeURIComponent(indirizzo)}` : '',
    },
    { icona: ICONA.building, label: t('Organizzazione'), value: d.company, href: '' },
  ].filter((r) => r.value);

  const social = (d.social ?? []).filter((s) => s?.url?.trim());

  const tondo = (size: number, bordo = 0) =>
    `<div class="tondo" style="width:${size}px;height:${size}px;${bordo ? `box-shadow:0 0 0 ${bordo}px rgba(255,255,255,.9);` : ''}">${
      foto ? `<img src="${esc(foto)}" alt="">` : sagoma(col, Math.round(size * 0.66), 0.38)
    }</div>`;

  const blocNome = (su: 'colore' | 'bianco') =>
    `<div class="nome ${su}"><h1>${esc(nome || t('Biglietto da visita'))}</h1>${
      sottotitolo ? `<p>${esc(sottotitolo)}</p>` : ''
    }</div>`;

  const blocDescr = (su: 'colore' | 'bianco') =>
    d.note ? `<p class="descr ${su}">${esc(d.note)}</p>` : '';

  const blocAzioni = (forma: 'barra' | 'riquadri' | 'pile', veste: 'pieno' | 'bianco') =>
    azioni.length
      ? `<div class="azioni ${forma} ${veste}">${azioni
          .map((a) => `<a href="${esc(a.href)}">${a.icona}<span>${a.label}</span></a>`)
          .join('')}</div>`
      : '';

  let testata: string;
  switch (d.cardTemplate) {
    case 'laterale':
      testata = `
        <div class="testata laterale">
          ${blocNome('colore')}
          <div class="curva"></div>
          <div class="ritratto">${tondo(112, 4)}</div>
        </div>
        <div class="dopo">${blocDescr('bianco')}</div>
        ${blocAzioni('riquadri', 'pieno')}`;
      break;
    case 'tondo':
      testata = `
        <div class="testata tondo-pannello">
          <div class="ritratto">${tondo(116)}</div>
          ${blocNome('colore')}
          ${blocDescr('colore')}
          ${blocAzioni('riquadri', 'bianco')}
        </div>`;
      break;
    case 'ritratto':
      testata = `
        <div class="testata ritratto-pieno">
          ${foto ? `<img src="${esc(foto)}" alt="">` : `<div class="vuoto">${sagoma('#FFFFFF', 96, 0.42)}</div>`}
          <div class="curva"></div>
        </div>
        <div class="dopo">${blocNome('bianco')}${blocDescr('bianco')}</div>
        ${blocAzioni('pile', 'pieno')}`;
      break;
    default:
      testata = `
        <div class="testata classico">
          ${tondo(84)}
          ${blocNome('colore')}
        </div>
        ${blocAzioni('barra', 'pieno')}
        <div class="dopo">${blocDescr('bianco')}</div>`;
  }

  const body = `
  <article class="card" style="font-family:${font}">
    ${testata}
    <div class="corpo">
      ${
        righe.length
          ? `<ul class="righe">${righe
              .map(
                (r) =>
                  `<li>${r.href ? `<a href="${esc(r.href)}">` : '<div>'}<span class="ic">${r.icona}</span><span class="tx"><span class="lb">${r.label}</span><span class="vl">${esc(r.value)}</span></span>${r.href ? '</a>' : '</div>'}</li>`,
              )
              .join('')}</ul>`
          : ''
      }
      ${
        social.length
          ? `<ul class="social">${social
              .map(
                (s) =>
                  `<li><a href="${esc(hrefSicuro(s.url))}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">${badgeRete(s.label.toLowerCase(), 38)}</a></li>`,
              )
              .join('')}</ul>`
          : ''
      }
      <a class="btn btn-primary salva" href="${esc(opzioni.vcfUrl)}" download>${ICONA.download}<span>${esc(t('Salva contatto'))}</span></a>
    </div>
  </article>
  ${firma('chiaro')}`;

  const css = `
    .card { background:#fff; border-radius:22px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.35); }
    .testata { position:relative; background:${sfondo}; color:#fff; }
    .tondo { display:flex; align-items:center; justify-content:center; overflow:hidden; border-radius:999px; background:#fff; flex:none; margin:0 auto; }
    .tondo img { width:100%; height:100%; object-fit:cover; }
    .nome h1 { margin:0; font-size:24px; font-weight:800; line-height:1.15; letter-spacing:-.01em; text-align:center; }
    .nome p { margin:5px 0 0; font-size:14.5px; text-align:center; }
    .nome.colore h1 { color:#fff; } .nome.colore p { color:rgba(255,255,255,.88); }
    .nome.bianco h1 { color:#0E0F0C; } .nome.bianco p { color:#545651; }
    .descr { margin:10px 0 0; font-size:14px; line-height:1.5; text-align:center; }
    .descr.colore { color:rgba(255,255,255,.85); } .descr.bianco { color:#545651; }
    .dopo { padding: 8px 22px 0; }
    .dopo:empty { display:none; }
    .azioni a { display:flex; align-items:center; justify-content:center; gap:7px; text-decoration:none; font-weight:700; font-size:13.5px; }
    .azioni svg { width:18px; height:18px; }
    .azioni.barra { display:flex; background:${sfondo}; }
    .azioni.barra a { flex:1; padding:12px 0; color:#fff; }
    .azioni.barra a + a { border-left:1px solid rgba(255,255,255,.25); }
    .azioni.riquadri { display:flex; gap:10px; padding:16px 22px 0; }
    .azioni.riquadri a { flex:1; flex-direction:column; gap:5px; padding:12px 0; border-radius:14px; font-size:12.5px; }
    .azioni.riquadri.pieno a { background:${sfondo}; color:#fff; }
    .azioni.riquadri.bianco a { background:#fff; color:${col}; }
    .azioni.pile { display:flex; flex-direction:column; gap:9px; padding:16px 22px 0; }
    .azioni.pile a { padding:13px 0; border-radius:999px; background:${sfondo}; color:#fff; }
    .testata.classico { display:flex; flex-direction:column; align-items:center; padding:26px 22px 22px; gap:14px; }
    .testata.laterale { padding-top:24px; }
    .testata.laterale .nome { padding:0 22px; }
    .curva { position:absolute; left:0; right:0; bottom:0; height:52px; background:#fff; border-top-left-radius:50% 100%; border-top-right-radius:50% 100%; }
    .testata.laterale .ritratto { position:relative; display:flex; justify-content:center; padding-top:20px; margin-bottom:-24px; }
    .testata.tondo-pannello { margin:14px 14px 0; border-radius:20px; padding:24px 18px 20px; }
    .testata.tondo-pannello .ritratto { display:flex; justify-content:center; }
    .testata.tondo-pannello .nome { margin-top:14px; }
    .testata.tondo-pannello .azioni.riquadri { padding:16px 0 0; }
    .testata.ritratto-pieno { height:250px; overflow:hidden; }
    .testata.ritratto-pieno img { width:100%; height:100%; object-fit:cover; object-position:top; display:block; }
    .testata.ritratto-pieno .vuoto { display:flex; align-items:center; justify-content:center; height:100%; }
    .testata.ritratto-pieno .curva { height:44px; }
    .corpo { padding:18px 22px 22px; }
    .righe { list-style:none; margin:0; padding:0; display:grid; gap:9px; }
    .righe li > a, .righe li > div { display:flex; align-items:center; gap:12px; background:#F4F5F2; border-radius:12px; padding:11px 13px; text-decoration:none; color:inherit; }
    .righe li > a:active { background:#EBECE8; }
    .ic { display:flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:999px; background:#fff; color:${col}; flex:none; }
    .ic svg { width:17px; height:17px; }
    .tx { min-width:0; display:flex; flex-direction:column; }
    .lb { font-size:11.5px; color:#545651; line-height:1.3; }
    .vl { font-size:15px; font-weight:600; color:#0E0F0C; line-height:1.35; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .social { list-style:none; margin:18px 0 0; padding:18px 0 0; border-top:1px solid #EBECE8; display:flex; flex-wrap:wrap; justify-content:center; gap:12px; }
    .social a { display:block; }
    .salva { margin-top:18px; width:100%; }
  `;

  return hostedShell({
    lingua: l,
    title: nome ? `${nome} · ${t('Biglietto da visita')}` : t('Biglietto da visita'),
    description: sottotitolo || d.note || undefined,
    image: foto || undefined,
    themeColor: col,
    css,
    body,
  });
}
