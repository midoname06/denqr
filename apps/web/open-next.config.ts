import { defineCloudflareConfig } from '@opennextjs/cloudflare';

/**
 * Adapter ufficiale Cloudflare per Next.js (sostituisce il vecchio
 * @cloudflare/next-on-pages, ora in manutenzione). Produce un Worker che
 * serve l'app — pagine statiche, route dinamiche e route handler inclusi.
 *
 * Config minima: questa repo non usa ISR/ On-Demand Revalidation né ha
 * bisogno di cache incrementale — solo pagine 'use client' con dati fetchati
 * lato browser verso apps/api. Se in futuro si aggiunge ISR, qui va
 * configurato un `incrementalCache` (es. R2).
 */
export default defineCloudflareConfig();
