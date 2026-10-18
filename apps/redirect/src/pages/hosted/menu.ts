import { linguaDelPaese, renderMenuPage, type MenuPageData } from '@qrv/core';
import { config } from '../../config.js';
import { hostedShell, immagine } from './shared.js';

/**
 * Menu digitale: il renderer vero e proprio vive in `@qrv/core`
 * (`renderMenuPage`), condiviso con l'anteprima del builder. Qui si aggiunge
 * solo il guscio comune delle pagine ospitate.
 */
export function menuPage(d: MenuPageData, paese?: string | null): string {
  /* La lingua parte da quella del paese di chi guarda (IP); se manca la traduzione
     o il paese è plurilingue, decide il browser. */
  const r = renderMenuPage(d, { imageUrl: immagine, firmaHref: config.APP_URL, linguaIp: linguaDelPaese(paese) });
  return hostedShell({
    title: r.title,
    description: r.description,
    image: r.image,
    themeColor: r.themeColor,
    background: r.background,
    css: `body { padding:0; display:block; } .page { max-width:none; } ${r.css}`,
    body: r.body,
    script: r.script,
  });
}
