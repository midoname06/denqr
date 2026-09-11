/**
 * Genera il set di loghi pronti per il pannello "Logo".
 *
 * I tracciati e i colori vengono da Simple Icons (icone ufficiali dei
 * marchi). I marchi restano dei rispettivi proprietari: qui servono solo a
 * far riconoscere all'utente la destinazione del proprio QR Code.
 *
 * Perché PNG e non SVG: il logo finisce dentro a un `<image href>` del
 * renderer, e resvg — che produce i PNG/PDF lato server — NON disegna gli
 * SVG in data URI (verificato). Con un SVG i loghi si vedrebbero
 * nell'anteprima del browser e sparirebbero dal file scaricato. I PNG in
 * data URI funzionano in entrambi i casi e restano incorporati nel design,
 * quindi non serve che il server vada a recuperare un file esterno.
 *
 *   pnpm --filter @qrv/api exec tsx src/scripts/build-brand-logos.ts
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import * as simpleIcons from 'simple-icons';

/**
 * Marchi offerti, nell'ordine in cui compaiono nel pannello.
 *
 * LinkedIn e Amazon non ci sono di proposito: Simple Icons li ha rimossi su
 * richiesta dei titolari del marchio, quindi non esiste un'icona ufficiale
 * da usare qui. Chi ne ha bisogno può sempre caricare il proprio file.
 */
const BRANDS: { slug: string; etichetta?: string }[] = [
  { slug: 'facebook' },
  { slug: 'instagram' },
  { slug: 'x', etichetta: 'X' },
  { slug: 'youtube' },
  { slug: 'tiktok' },
  { slug: 'whatsapp' },
  { slug: 'telegram' },
  { slug: 'pinterest' },
  { slug: 'snapchat' },
  { slug: 'threads' },
  { slug: 'spotify' },
  { slug: 'applemusic', etichetta: 'Apple Music' },
  { slug: 'twitch' },
  { slug: 'discord' },
  { slug: 'reddit' },
  { slug: 'paypal' },
  { slug: 'gmail' },
  { slug: 'googlemaps', etichetta: 'Google Maps' },
  { slug: 'googleplay', etichetta: 'Google Play' },
  { slug: 'appstore', etichetta: 'App Store' },
  { slug: 'wechat', etichetta: 'WeChat' },
  { slug: 'yelp' },
];

const LATO = 160; // px del badge quadrato

/** Un'icona di Simple Icons dal suo slug. */
function icona(slug: string): { title: string; hex: string; path: string } {
  const chiave =
    'si' +
    slug
      .split(/[^a-z0-9]/i)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join('');
  const ic = (simpleIcons as unknown as Record<string, { title: string; hex: string; path: string }>)[chiave];
  if (!ic) throw new Error(`Icona non trovata in simple-icons: ${slug} (cercata come ${chiave})`);
  return ic;
}

const voci: string[] = [];

for (const brand of BRANDS) {
  const ic = icona(brand.slug);

  // Badge: quadrato arrotondato nel colore ufficiale + glifo bianco.
  // Il glifo sta in una viewBox 24×24, riscalato con un margine interno.
  const scala = 0.56;
  const off = (24 - 24 * scala) / 2;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">` +
    `<rect width="24" height="24" rx="5.4" fill="#${ic.hex}"/>` +
    `<g transform="translate(${off} ${off}) scale(${scala})"><path d="${ic.path}" fill="#FFFFFF"/></g>` +
    `</svg>`;

  const png = new Resvg(svg, { fitTo: { mode: 'width', value: LATO } }).render().asPng();
  const uri = `data:image/png;base64,${Buffer.from(png).toString('base64')}`;

  voci.push(
    `  {\n` +
      `    id: '${brand.slug}',\n` +
      `    label: ${JSON.stringify(brand.etichetta ?? ic.title)},\n` +
      `    hex: '#${ic.hex}',\n` +
      `    src:\n      '${uri}',\n` +
      `  },`,
  );
  console.log(`✓ ${(brand.etichetta ?? ic.title).padEnd(14)} #${ic.hex}  ${(png.length / 1024).toFixed(1)} KB`);
}

const out = `/* File generato — non modificare a mano.
 * Rigeneralo con:
 *   pnpm --filter @qrv/api exec tsx src/scripts/build-brand-logos.ts
 *
 * Loghi ufficiali da Simple Icons, renderizzati in PNG e incorporati come
 * data URI: il renderer del server (resvg) non disegna gli SVG in data URI,
 * quindi con gli SVG i loghi sparirebbero dai file scaricati.
 * I marchi appartengono ai rispettivi proprietari.
 */

export interface BrandLogo {
  id: string;
  label: string;
  /** Colore ufficiale del marchio. */
  hex: string;
  /** PNG in data URI, pronto per il campo \`logo\` del design. */
  src: string;
}

export const BRAND_LOGOS: BrandLogo[] = [
${voci.join('\n')}
];
`;

const dest = resolve(process.cwd(), '../../packages/core/src/brand-logos.ts');
writeFileSync(dest, out);
console.log(`\nScritto ${dest} — ${BRANDS.length} loghi, ${(out.length / 1024).toFixed(0)} KB`);
