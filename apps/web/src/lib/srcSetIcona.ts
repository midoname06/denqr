/**
 * `srcSet` delle icone 3D statiche (`public/home/tipi`, `builder`, `fiducia` e i passi di `public/genera`).
 *
 * Ogni icona ha una versione ridotta in una sottocartella (`tipi/160/`,
 * `builder/192/`, `fiducia/160/`, `genera/400/`): con `sizes` uguale alla dimensione mostrata, il browser
 * scarica la piccola sugli schermi normali e retina (2×) e l'originale solo
 * dove serve davvero (3×). Le icone si mostrano a 44-96 px, gli originali
 * sono 200-320 px. Per rigenerare le versioni ridotte dopo aver cambiato
 * un'icona: ridimensionare l'originale al lato indicato e salvarlo in WebP.
 */
const VARIANTI: { cartella: string; lato: number; originale: number }[] = [
  { cartella: '/home/tipi/', lato: 160, originale: 240 },
  { cartella: '/home/builder/', lato: 192, originale: 320 },
  { cartella: '/home/fiducia/', lato: 160, originale: 320 },
  { cartella: '/genera/', lato: 400, originale: 560 },
];

export function srcSetIcona(src: string): string | undefined {
  const v = VARIANTI.find((x) => src.startsWith(x.cartella) && !src.slice(x.cartella.length).includes('/'));
  if (!v) return undefined;
  return `${v.cartella}${v.lato}/${src.slice(v.cartella.length)} ${v.lato}w, ${src} ${v.originale}w`;
}
