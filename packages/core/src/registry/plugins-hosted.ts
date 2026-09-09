import { z } from 'zod';
import type { AnyQrTypePlugin } from './types.js';
import { normalizeUrl } from './helpers.js';

/**
 * Tipi che, in modalità dinamica, servono una pagina generata dalla
 * piattaforma (`/q/<shortCode>`) invece di un semplice redirect.
 * `resolveDestination: null` è il segnale che il redirect deve renderizzare
 * la pagina ospitata.
 */

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Usa un colore esadecimale, es. #3D5DF9')
  .or(z.literal(''));

const linkItem = z.object({
  id: z.string().trim().max(40).optional(),
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().min(1).transform(normalizeUrl),
  icon: z.string().trim().max(40).optional().default(''),
  /* Rete di provenienza (facebook, instagram, …) e colore del pulsante:
     nella pagina-link ogni voce ha il suo colore, di solito quello del
     marchio, e serve saperlo per disegnarla. */
  network: z.string().trim().max(24).optional().default(''),
  color: hexColor.optional().default(''),
});

/** Aspetto della pagina-link: sfondo, testate e loro colori. */
const aspettoPagina = {
  heading: z.string().trim().max(80).optional().default(''),
  headingColor: hexColor.optional().default(''),
  description: z.string().trim().max(200).optional().default(''),
  descriptionColor: hexColor.optional().default(''),
  /** `solid` tinta unita · `gradient` sfuma verso `bgColor2` · `image` foto. */
  bgType: z.enum(['solid', 'gradient', 'image']).optional().default('solid').catch('solid'),
  bgColor: hexColor.optional().default(''),
  bgColor2: hexColor.optional().default(''),
  bgImageFileId: z.string().trim().optional().default(''),
  /** Nasconde l'avatar anche quando un logo è stato caricato. */
  noLogo: z.boolean().optional().default(false),
};

/** I tre widget: ognuno è facoltativo e vuoto significa "non usato". */
const widget = {
  videoUrl: z.string().trim().max(300).optional().default(''),
  metaTitle: z.string().trim().max(120).optional().default(''),
  metaDescription: z.string().trim().max(300).optional().default(''),
  hoursEnabled: z.boolean().optional().default(false),
  hoursFrom: z.string().trim().max(5).optional().default(''),
  hoursTo: z.string().trim().max(5).optional().default(''),
  hoursTimezone: z.string().trim().max(40).optional().default(''),
};

/* ------------------------------------------------------------ Link social -- */

export const linkInBioPlugin: AnyQrTypePlugin = {
  id: 'linkinbio',
  slug: 'link-social',
  name: 'Link Social',
  category: 'social',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    title: z.string().trim().min(1, 'Inserisci un titolo').max(80),
    subtitle: z.string().trim().max(120).optional().default(''),
    bio: z.string().trim().max(300).optional().default(''),
    avatarFileId: z.string().trim().optional().default(''),
    theme: z.enum(['elegante', 'minimal', 'creativo', 'aziendale', 'colorato']).default('minimal'),
    links: z.array(linkItem).min(1, 'Aggiungi almeno un link').max(30),
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/* -------------------------------------------------------------- Più Links -- */

export const multiLinkPlugin: AnyQrTypePlugin = {
  id: 'multilink',
  slug: 'piu-links',
  name: 'Più Links',
  category: 'social',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    title: z.string().trim().min(1).max(80),
    subtitle: z.string().trim().max(140).optional().default(''),
    logoFileId: z.string().trim().optional().default(''),
    /* Quattro disposizioni dei pulsanti, come le miniature "Temi". Il
       `.catch` tiene aperte le pagine salvate con un tema poi ritirato. */
    theme: z
      .enum(['pieno', 'contorno', 'griglia', 'compatto'])
      .optional()
      .default('pieno')
      .catch('pieno'),
    links: z.array(linkItem).min(1, 'Aggiungi almeno un link').max(30),
    ...aspettoPagina,
    ...widget,
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/* ------------------------------------------------------------------- File -- */

const fileKinds = ['pdf', 'image', 'document', 'video', 'audio', 'other'] as const;

export const filePlugin: AnyQrTypePlugin = {
  id: 'file',
  slug: 'file',
  name: 'File',
  category: 'media',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    fileId: z.string().trim().min(1, 'Carica un file'),
    fileName: z.string().trim().max(200).optional().default(''),
    kind: z.enum(fileKinds).default('other'),
    title: z.string().trim().max(120).optional().default(''),
    description: z.string().trim().max(400).optional().default(''),
    /** Scarica direttamente invece di mostrare la pagina di anteprima. */
    directDownload: z.boolean().optional().default(false),
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/** PDF, immagine, video e MP3 condividono lo schema di File con etichette proprie. */
function fileLike(id: string, slug: string, name: string, kind: (typeof fileKinds)[number]): AnyQrTypePlugin {
  return {
    ...filePlugin,
    id,
    slug,
    name,
    schema: (filePlugin.schema as z.ZodObject<any>).extend({
      kind: z.literal(kind).default(kind),
    }),
  };
}

export const pdfPlugin = fileLike('pdf', 'pdf', 'PDF', 'pdf');
export const imagePlugin = fileLike('image', 'immagine', 'Immagine', 'image');
export const audioPlugin = fileLike('mp3', 'mp3', 'MP3', 'audio');

/* ------------------------------------------------------------------- Menu -- */

export const menuPlugin: AnyQrTypePlugin = {
  id: 'menu',
  slug: 'menu',
  name: 'Menu',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z
    .object({
      venue: z.string().trim().min(1, 'Inserisci il nome del locale').max(120),
      description: z.string().trim().max(300).optional().default(''),
      fileId: z.string().trim().optional().default(''),
      url: z.string().trim().optional().default(''),
      sections: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(80),
            items: z
              .array(
                z.object({
                  name: z.string().trim().min(1).max(120),
                  description: z.string().trim().max(200).optional().default(''),
                  price: z.string().trim().max(20).optional().default(''),
                }),
              )
              .max(100),
          }),
        )
        .max(20)
        .optional()
        .default([]),
    })
    .refine((d) => d.fileId || d.url || (d.sections?.length ?? 0) > 0, {
      message: 'Carica un PDF, indica un link oppure compila almeno una sezione',
      path: ['fileId'],
    }),
  encodeStatic: null,
  resolveDestination: (d) => (d.url ? normalizeUrl(d.url) : null),
  hostedPage: true,
};

/* --------------------------------------------------------- Business page -- */

export const businessPlugin: AnyQrTypePlugin = {
  id: 'business',
  slug: 'business-page',
  name: 'Business Page',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    company: z.string().trim().min(1).max(120),
    claim: z.string().trim().max(160).optional().default(''),
    description: z.string().trim().max(600).optional().default(''),
    logoFileId: z.string().trim().optional().default(''),
    website: z.string().trim().optional().default(''),
    phone: z.string().trim().max(40).optional().default(''),
    email: z.string().trim().optional().default(''),
    address: z.string().trim().max(200).optional().default(''),
    hours: z.string().trim().max(300).optional().default(''),
    links: z.array(linkItem).max(12).optional().default([]),
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/* ----------------------------------------------------------------- Coupon -- */

export const couponPlugin: AnyQrTypePlugin = {
  id: 'coupon',
  slug: 'coupon',
  name: 'Coupon',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    title: z.string().trim().min(1).max(120),
    code: z.string().trim().max(40).optional().default(''),
    description: z.string().trim().max(400).optional().default(''),
    expiresAt: z.string().trim().optional().default(''),
    terms: z.string().trim().max(600).optional().default(''),
    redeemUrl: z.string().trim().optional().default(''),
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/* ------------------------------------------------------------- GS1 Digital -- */

export const gs1Plugin: AnyQrTypePlugin = {
  id: 'gs1',
  slug: 'gs1-digital',
  name: 'GS1 Digital Link',
  category: 'business',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z.object({
    gtin: z.string().trim().regex(/^\d{8,14}$/, 'Il GTIN deve contenere da 8 a 14 cifre'),
    batch: z.string().trim().max(20).optional().default(''),
    serial: z.string().trim().max(20).optional().default(''),
    expiry: z.string().trim().max(10).optional().default(''),
    resolverUrl: z.string().trim().default('https://id.gs1.org'),
  }),
  encodeStatic: (d) => {
    const base = normalizeUrl(d.resolverUrl).replace(/\/$/, '');
    let path = `${base}/01/${d.gtin.padStart(14, '0')}`;
    if (d.batch) path += `/10/${encodeURIComponent(d.batch)}`;
    if (d.serial) path += `/21/${encodeURIComponent(d.serial)}`;
    if (d.expiry) path += `?17=${encodeURIComponent(d.expiry)}`;
    return path;
  },
  resolveDestination: (d) => gs1Plugin.encodeStatic!(d),
  hostedPage: false,
};
