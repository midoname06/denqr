import { z } from 'zod';
import type { AnyQrTypePlugin } from './types.js';
import { normalizeUrl } from './helpers.js';
import { PAGE_BLOCK_KINDS, PAGE_BUTTON_STYLES, PAGE_FONTS, PAGE_SPACINGS, PAGE_TEMPLATES } from '../denqr-page.js';
import { FORM_FIELD_KINDS, FORM_KINDS_CON_OPZIONI, FORM_LIMITI } from '../denqr-form.js';
import { IDEALAB_IMPOSTAZIONI_DEFAULT as IDEALAB_D, IDEALAB_LIMITI, pulisciCategorie } from '../idealab.js';
import { quizSchema } from '../quiz.js';
import { lostSchema } from '../lost.js';
import { voteSchema } from '../vote.js';
import { testataSchema } from '../testata.js';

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
  /* Il builder manda URL assoluti (`logo`, `bgImage`): senza questi campi
     lo schema li scartava e la pagina usciva senza logo e senza sfondo. */
  logo: z.string().trim().max(500).optional().default(''),
  bgImage: z.string().trim().max(500).optional().default(''),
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

/* ------------------------------------------------------------------ Video -- */

/** Riconosce un video YouTube o Vimeo e ne restituisce l'URL da incorporare. */
export function embedVideo(url: string): { provider: 'youtube' | 'vimeo'; embedUrl: string } | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, '');
  if (host === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0];
    return id ? { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const shorts = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/);
    const id = shorts?.[1] ?? u.searchParams.get('v');
    return id && /^[\w-]{6,}$/.test(id)
      ? { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}` }
      : null;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = u.pathname.match(/(\d{6,})/)?.[1];
    return id ? { provider: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}?dnt=1` } : null;
  }
  return null;
}

/**
 * Video: pagina ospitata con il lettore (YouTube/Vimeo incorporati, oppure
 * un file .mp4/.webm caricato o linkato), titolo, testo e un pulsante.
 * Solo dinamico: un link YouTube "secco" resta il tipo YouTube.
 */
export const videoPlugin: AnyQrTypePlugin = {
  id: 'video',
  slug: 'video',
  name: 'Video',
  category: 'media',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z
    .object({
      url: z.string().trim().max(500).optional().default(''),
      fileId: z.string().trim().max(100).optional().default(''),
      fileName: z.string().trim().max(200).optional().default(''),
      title: z.string().trim().max(120).optional().default(''),
      description: z.string().trim().max(600).optional().default(''),
      buttonLabel: z.string().trim().max(40).optional().default(''),
      buttonUrl: z.string().trim().max(500).optional().default(''),
      autoplay: z.boolean().optional().default(false),
    })
    .refine((d) => d.url || d.fileId, { message: 'Inserisci il link di un video o caricane uno', path: ['url'] })
    .refine((d) => !d.url || /^https?:\/\//i.test(d.url), { message: 'Il link deve iniziare con http:// o https://', path: ['url'] })
    .refine((d) => !d.buttonUrl || /^https?:\/\//i.test(d.buttonUrl), { message: 'Il link del pulsante deve iniziare con http:// o https://', path: ['buttonUrl'] }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/* ------------------------------------------------------------------ Menu -- */

export const MENU_LAYOUTS = [
  'testo-tab',
  'lista-foto-sezione',
  'card-scorrimento',
  'copertine',
  'tab-foto-sinistra',
  'griglia',
] as const;
export type MenuLayout = (typeof MENU_LAYOUTS)[number];

export const MENU_FONTS = ['classico', 'pulito', 'morbido', 'moderno', 'amichevole'] as const;
/** Stili "pro" del menu (copertina con foto, tab a pillola, barra in basso). Vuoto = layout classici. */
export const MENU_STYLES = ['premium', 'classico', 'scuro', 'minimal', 'rustico'] as const;
export type MenuStyle = (typeof MENU_STYLES)[number];
export const MENU_SHAPES = ['cerchio', 'arrotondato', 'quadrato'] as const;
/** Etichette dei piatti: chiavi corte, testo deciso dal renderer. */
export const MENU_TAGS = ['veg', 'vegano', 'senza-glutine', 'piccante', 'novita', 'consigliato'] as const;

const menuItem = z.object({
  id: z.string().trim().max(40).optional().default(''),
  name: z.string().trim().min(1, 'Scrivi il nome del piatto').max(120),
  /** Prezzo come testo ("9,50", "9.50", "da 12"): il renderer aggiunge la valuta. */
  price: z.string().trim().max(24).optional().default(''),
  description: z.string().trim().max(240).optional().default(''),
  photo: z.string().trim().max(500).optional().default(''),
  soldOut: z.boolean().optional().default(false),
  tags: z.array(z.enum(MENU_TAGS)).max(4).optional().default([]),
});

const menuSection = z.object({
  id: z.string().trim().max(40).optional().default(''),
  name: z.string().trim().min(1, 'Scrivi il nome della sezione').max(80),
  note: z.string().trim().max(160).optional().default(''),
  photo: z.string().trim().max(500).optional().default(''),
  items: z.array(menuItem).max(150),
});

/**
 * Menu digitale: sezioni e piatti, aspetto, contatti. `photo`, `logo` e
 * `banner` sono URL assoluti (file già caricati) o id di file. I campi
 * `fileId`/`url` restano per i QR "Menu" della prima versione (PDF o link).
 */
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
      logo: z.string().trim().max(500).optional().default(''),
      showLogo: z.boolean().optional().default(true),
      banner: z.string().trim().max(500).optional().default(''),
      currency: z.string().trim().max(8).optional().default('EUR'),
      currencyStyle: z.enum(['symbol', 'code']).optional().default('symbol').catch('symbol'),
      layout: z.enum(MENU_LAYOUTS).optional().default('tab-foto-sinistra').catch('tab-foto-sinistra'),
      showItemPhotos: z.boolean().optional().default(true),
      showSectionPhotos: z.boolean().optional().default(true),
      sections: z.array(menuSection).max(40).optional().default([]),
      /* Lingue: quella in cui è scritto il menu e le traduzioni, indicizzate
         per id di sezione/piatto così restano valide anche riordinando. */
      language: z.string().trim().regex(/^[a-z]{2}$/).optional().default('it').catch('it'),
      translations: z
        .record(
          z.string().regex(/^[a-z]{2}$/),
          z.object({
            description: z.string().trim().max(300).optional().default(''),
            heroTitle: z.string().trim().max(60).optional().default(''),
            heroSubtitle: z.string().trim().max(80).optional().default(''),
            sections: z.record(z.object({ name: z.string().trim().max(80).optional().default(''), note: z.string().trim().max(160).optional().default('') })).optional().default({}),
            items: z.record(z.object({ name: z.string().trim().max(120).optional().default(''), description: z.string().trim().max(240).optional().default('') })).optional().default({}),
          }),
        )
        .optional()
        .default({})
        .refine((t) => Object.keys(t).length <= 8, 'Al massimo 8 lingue'),
      /* Aspetto */
      bgType: z.enum(['color', 'image']).optional().default('color').catch('color'),
      bgColor: hexColor.optional().default(''),
      bgImage: z.string().trim().max(500).optional().default(''),
      nameColor: hexColor.optional().default(''),
      textColor: hexColor.optional().default(''),
      accentColor: hexColor.optional().default(''),
      pillColor: hexColor.optional().default(''),
      font: z.enum(MENU_FONTS).optional().default('morbido').catch('morbido'),
      textSize: z.enum(['s', 'm', 'l']).optional().default('m').catch('m'),
      style: z.enum([...MENU_STYLES, '']).optional().default('').catch(''),
      heroTitle: z.string().trim().max(60).optional().default(''),
      heroSubtitle: z.string().trim().max(80).optional().default(''),
      logoShape: z.enum(MENU_SHAPES).optional().default('cerchio').catch('cerchio'),
      photoShape: z.enum(MENU_SHAPES).optional().default('arrotondato').catch('arrotondato'),
      /* Contatti: solo quelli compilati compaiono in alto a destra. */
      phone: z.string().trim().max(40).optional().default(''),
      whatsapp: z.string().trim().max(40).optional().default(''),
      maps: z.string().trim().max(500).optional().default(''),
      website: z.string().trim().max(300).optional().default(''),
      facebook: z.string().trim().max(300).optional().default(''),
      instagram: z.string().trim().max(300).optional().default(''),
      tiktok: z.string().trim().max(300).optional().default(''),
      /* Prima versione del tipo Menu: PDF caricato o link esterno. */
      fileId: z.string().trim().optional().default(''),
      url: z.string().trim().optional().default(''),
    })
    .refine((d) => d.fileId || d.url || d.sections.length > 0, {
      message: 'Aggiungi almeno una sezione con un piatto',
      path: ['sections'],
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

/* ------------------------------------------------------------ DenQr Page -- */

const socialPagina = z.string().trim().max(200).optional().default('');

const pageBlock = z.object({
  id: z.string().trim().max(40).optional(),
  kind: z.enum(PAGE_BLOCK_KINDS).catch('custom'),
  label: z.string().trim().max(60).optional().default(''),
  value: z.string().trim().max(500).optional().default(''),
  enabled: z.boolean().optional().default(true),
});

/**
 * DenQr Page: profilo, pulsanti, social, contatti e aspetto. La pagina la
 * disegna `renderDenqrPage` (`denqr-page.ts`), la stessa funzione
 * dell'anteprima nel builder. Solo dinamico: il QR punta alla pagina, che si
 * modifica senza ristampare.
 */
export const denqrPagePlugin: AnyQrTypePlugin = {
  id: 'denqrpage',
  slug: 'denqr-page',
  name: 'DenQr Page',
  category: 'social',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    template: z.enum(PAGE_TEMPLATES).optional().default('minimal').catch('minimal'),
    name: z.string().trim().min(1, 'Inserisci il nome').max(80),
    role: z.string().trim().max(80).optional().default(''),
    bio: z.string().trim().max(240).optional().default(''),
    business: z.string().trim().max(80).optional().default(''),
    username: z.string().trim().max(40).optional().default(''),
    avatar: z.string().trim().max(500).optional().default(''),
    cover: z.string().trim().max(500).optional().default(''),
    blocks: z.array(pageBlock).max(30).optional().default([]),
    phone: z.string().trim().max(40).optional().default(''),
    email: z.string().trim().max(120).optional().default(''),
    whatsapp: z.string().trim().max(40).optional().default(''),
    address: z.string().trim().max(200).optional().default(''),
    website: z.string().trim().max(300).optional().default(''),
    saveContact: z.boolean().optional().default(true),
    socials: z
      .object({
        instagram: socialPagina, facebook: socialPagina, tiktok: socialPagina, youtube: socialPagina,
        linkedin: socialPagina, x: socialPagina, whatsapp: socialPagina,
      })
      .optional()
      .default({}),
    accentColor: hexColor.optional().default(''),
    bgColor: hexColor.optional().default(''),
    textColor: hexColor.optional().default(''),
    buttonColor: hexColor.optional().default(''),
    buttonStyle: z.enum(PAGE_BUTTON_STYLES).optional().default('pieno').catch('pieno'),
    font: z.enum(PAGE_FONTS).optional().default('moderno').catch('moderno'),
    spacing: z.enum(PAGE_SPACINGS).optional().default('normale').catch('normale'),
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

const campoModulo = z
  .object({
    id: z.string().trim().min(1).max(40),
    kind: z.enum(FORM_FIELD_KINDS).catch('testo'),
    label: z.string().trim().max(200).optional().default(''),
    help: z.string().trim().max(300).optional().default(''),
    required: z.boolean().optional().default(false),
    placeholder: z.string().trim().max(120).optional().default(''),
    options: z.array(z.string().trim().min(1).max(120)).max(FORM_LIMITI.opzioni).optional().default([]),
    correct: z.array(z.string().trim().min(1).max(120)).max(FORM_LIMITI.opzioni).optional().default([]),
    points: z.number().int().min(0).max(100).optional().default(1),
  })
  .superRefine((f, ctx) => {
    if (FORM_KINDS_CON_OPZIONI.includes(f.kind) && f.options.length < 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['options'], message: `Aggiungi almeno un\u2019opzione a \u201c${f.label || 'scelta'}\u201d` });
    }
  });

/**
 * DenQr Form: titolo, campi, testi di invio e ringraziamento, colori. La
 * pagina la disegna `renderDenqrForm` (`denqr-form.ts`), la stessa funzione
 * dell'anteprima nell'editor; le risposte le controlla `validaRisposte`.
 * Solo dinamico: il modulo si modifica senza ristampare il QR.
 */
export const denqrFormPlugin: AnyQrTypePlugin = {
  id: 'denqrform',
  slug: 'denqr-form',
  name: 'DenQr Form',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    title: z.string().trim().min(1, 'Dai un titolo al modulo').max(120),
    description: z.string().trim().max(1000).optional().default(''),
    fields: z
      .array(campoModulo)
      .min(1, 'Aggiungi almeno un campo')
      .max(FORM_LIMITI.campi)
      .refine((l) => l.some((f) => f.kind !== 'sezione'), 'Aggiungi almeno un campo da compilare')
      .refine((l) => new Set(l.map((f) => f.id)).size === l.length, 'Due campi hanno lo stesso identificativo'),
    submitLabel: z.string().trim().max(40).optional().default(''),
    thanksTitle: z.string().trim().max(80).optional().default(''),
    thanksText: z.string().trim().max(500).optional().default(''),
    closesAt: z.string().datetime({ offset: true }).optional().or(z.literal('')).default('').catch(''),
    closed: z.boolean().optional().default(false).catch(false),
    closedTitle: z.string().trim().max(80).optional().default(''),
    closedText: z.string().trim().max(500).optional().default(''),
    accent: hexColor.optional().default(''),
    bgColor: hexColor.optional().default(''),
    logo: z.string().trim().max(500).optional().default(''),
    headerType: z.enum(['pieno', 'sfumato', 'immagine']).optional().default('pieno').catch('pieno'),
    headerColor: hexColor.optional().default(''),
    headerImage: z.string().trim().max(500).optional().default(''),
    headerAlign: z.enum(['centro', 'sinistra']).optional().default('centro').catch('centro'),
    headerSize: z.enum(['piccolo', 'medio', 'grande']).optional().default('medio').catch('medio'),
    headerText: z.union([z.enum(['auto', 'chiaro', 'scuro']), z.string().regex(/^#[0-9a-fA-F]{6}$/)]).optional().default('auto').catch('auto'),
    backdrop: z.string().trim().max(500).optional().default(''),
    lang: z.enum(['it', 'en', 'fr', 'de', 'es', 'pt']).optional().default('it').catch('it'),
    notify: z.boolean().optional().default(false),
    notifyTo: z.string().trim().max(200).optional().default('').refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Scrivi un indirizzo email valido per le notifiche'),
    quiz: z.boolean().optional().default(false),
    quizPass: z.number().int().min(0).max(100).optional().default(0),
    quizShowResult: z.boolean().optional().default(true),
    quizShowCorrect: z.boolean().optional().default(false),
    quizPassText: z.string().trim().max(300).optional().default(''),
    quizFailText: z.string().trim().max(300).optional().default(''),
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/* ---------------------------------------------------------- DenQr IdeaLab -- */

/** Laboratorio di idee: la pagina pubblica raccoglie idee (vedi `idealab.ts`). */
export const ideaLabPlugin: AnyQrTypePlugin = {
  id: 'idealab',
  slug: 'idealab',
  name: 'DenQr IdeaLab',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z.object({
    title: z.string().trim().min(1, 'Dai un titolo al laboratorio').max(IDEALAB_LIMITI.titolo),
    description: z.string().trim().max(IDEALAB_LIMITI.descrizione).optional().default(''),
    lang: z.enum(['it', 'en', 'fr', 'de', 'es', 'pt']).optional().default('it').catch('it'),
    /* Impostazioni del laboratorio: i laboratori creati prima non le hanno e prendono i default. */
    autoLang: z.boolean().optional().default(IDEALAB_D.autoLang).catch(IDEALAB_D.autoLang),
    allowAnonymous: z.boolean().optional().default(IDEALAB_D.allowAnonymous).catch(IDEALAB_D.allowAnonymous),
    showEmail: z.boolean().optional().default(IDEALAB_D.showEmail).catch(IDEALAB_D.showEmail),
    showPhone: z.boolean().optional().default(IDEALAB_D.showPhone).catch(IDEALAB_D.showPhone),
    requireEmail: z.boolean().optional().default(IDEALAB_D.requireEmail).catch(IDEALAB_D.requireEmail),
    categoriesEnabled: z.boolean().optional().default(IDEALAB_D.categoriesEnabled).catch(IDEALAB_D.categoriesEnabled),
    categories: z.array(z.string()).max(100).optional().default([]).catch([]).transform(pulisciCategorie),
    voting: z.boolean().optional().default(IDEALAB_D.voting).catch(IDEALAB_D.voting),
    autoPublish: z.boolean().optional().default(IDEALAB_D.autoPublish).catch(IDEALAB_D.autoPublish),
    confirmEmail: z.boolean().optional().default(IDEALAB_D.confirmEmail).catch(IDEALAB_D.confirmEmail),
    approvalEmail: z.boolean().optional().default(IDEALAB_D.approvalEmail).catch(IDEALAB_D.approvalEmail),
    rejectionEmail: z.boolean().optional().default(IDEALAB_D.rejectionEmail).catch(IDEALAB_D.rejectionEmail),
    hideBranding: z.boolean().optional().default(IDEALAB_D.hideBranding).catch(IDEALAB_D.hideBranding),
    testata: testataSchema,
  }),
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/** DenQr Quiz: domande una alla volta, punteggio e classifica calcolati dal server (vedi `quiz.ts`). */
export const quizPlugin: AnyQrTypePlugin = {
  id: 'denqrquiz',
  slug: 'denqrquiz',
  name: 'DenQr Quiz',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: quizSchema,
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/** DenQr Lost: QR per un oggetto; chi lo trova scrive al proprietario senza vederne i dati (vedi `lost.ts`). */
export const lostPlugin: AnyQrTypePlugin = {
  id: 'denqrlost',
  slug: 'denqrlost',
  name: 'DenQr Lost',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: lostSchema,
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};

/** DenQr Vote: votazioni live; voti validati e contati dal server (vedi `vote.ts`). */
export const votePlugin: AnyQrTypePlugin = {
  id: 'denqrvote',
  slug: 'denqrvote',
  name: 'DenQr Vote',
  category: 'business',
  supportsStatic: false,
  supportsDynamic: true,
  schema: voteSchema,
  encodeStatic: null,
  resolveDestination: null,
  hostedPage: true,
};
