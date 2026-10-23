import type { Articolo } from './tipi';
import { menuQrCodeRistorante } from './menu-qr-code-ristorante';
import { qrCodeStaticoODinamico } from './qr-code-statico-o-dinamico';
import { qrCodeWifi } from './qr-code-wifi';
import { qrCodeBigliettoDaVisita } from './qr-code-biglietto-da-visita';

/**
 * Articoli della sezione Risorse, dal più recente. Solo in italiano per ora:
 * non sono in `PAGINE_TRADOTTE`, quindi le altre lingue rimandano alla
 * versione italiana e la sitemap li elenca una volta sola.
 *
 * Per aggiungerne uno: nuovo file in questa cartella, voce qui sotto.
 * Ogni articolo finisce anche in sitemap.xml e nell'elenco "Guide" di Risorse.
 */
export const ARTICOLI: Articolo[] = [qrCodeBigliettoDaVisita, qrCodeWifi, qrCodeStaticoODinamico, menuQrCodeRistorante];

export const ARTICOLI_PER_SLUG = new Map(ARTICOLI.map((a) => [a.slug, a]));

export const percorsoArticolo = (slug: string) => `/risorse/${slug}`;
