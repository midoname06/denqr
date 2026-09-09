import { z } from 'zod';
import type { AnyQrTypePlugin, QrCategory } from './types.js';
import {
  escapeMecard,
  escapeVcard,
  foldLines,
  hostedUrl,
  normalizePhone,
  normalizeUrl,
  toICalDate,
} from './helpers.js';

const urlField = z.string().trim().min(1, 'Inserisci un indirizzo').transform(normalizeUrl);

/* -------------------------------------------------------------------- URL -- */

export const urlPlugin: AnyQrTypePlugin = {
  id: 'url',
  slug: 'sito-web',
  name: 'Sito web',
  category: 'base',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z.object({ url: urlField }),
  encodeStatic: (d) => d.url,
  resolveDestination: (d) => d.url,
  hostedPage: false,
};

/**
 * Fabbrica per tutti i tipi che sono, tecnicamente, un URL con etichetta e
 * validazione dedicate (social, store, recensioni…).
 */
function urlLike(config: {
  id: string;
  slug: string;
  name: string;
  category: QrCategory;
  host?: RegExp;
  hostMessage?: string;
}): AnyQrTypePlugin {
  return {
    id: config.id,
    slug: config.slug,
    name: config.name,
    category: config.category,
    supportsStatic: true,
    supportsDynamic: true,
    schema: z.object({
      url: urlField.refine(
        (value) => !config.host || config.host.test(value),
        config.hostMessage ?? `L'indirizzo non sembra un link ${config.name}.`,
      ),
    }),
    encodeStatic: (d) => d.url,
    resolveDestination: (d) => d.url,
    hostedPage: false,
  };
}

export const socialUrlPlugins: AnyQrTypePlugin[] = [
  urlLike({ id: 'instagram', slug: 'instagram', name: 'Instagram', category: 'social', host: /instagram\.com/i }),
  urlLike({ id: 'facebook', slug: 'facebook', name: 'Facebook', category: 'social', host: /facebook\.com|fb\.me/i }),
  urlLike({ id: 'youtube', slug: 'youtube', name: 'YouTube', category: 'social', host: /youtube\.com|youtu\.be/i }),
  urlLike({ id: 'tiktok', slug: 'tiktok', name: 'TikTok', category: 'social', host: /tiktok\.com/i }),
  urlLike({ id: 'pinterest', slug: 'pinterest', name: 'Pinterest', category: 'social', host: /pinterest\./i }),
  urlLike({ id: 'linkedin', slug: 'linkedin', name: 'LinkedIn', category: 'social', host: /linkedin\.com/i }),
  urlLike({ id: 'twitter', slug: 'x-twitter', name: 'X (Twitter)', category: 'social', host: /x\.com|twitter\.com/i }),
  urlLike({ id: 'review', slug: 'recensioni', name: 'Google Review', category: 'business', host: /google\.|g\.page|maps\.app/i, hostMessage: 'Inserisci il link della tua scheda Google.' }),
  urlLike({ id: 'googleform', slug: 'google-form', name: 'Google Form', category: 'business', host: /forms\.gle|docs\.google\.com/i }),
  urlLike({ id: 'video', slug: 'video', name: 'Video', category: 'media' }),
  urlLike({ id: 'landing', slug: 'landing-page', name: 'Landing Page', category: 'business' }),
];

/* ------------------------------------------------------------------- Text -- */

export const textPlugin: AnyQrTypePlugin = {
  id: 'text',
  slug: 'testo',
  name: 'Testo',
  category: 'base',
  supportsStatic: true,
  supportsDynamic: false,
  schema: z.object({ text: z.string().trim().min(1).max(1200) }),
  encodeStatic: (d) => d.text,
  resolveDestination: null,
  hostedPage: false,
};

/* ------------------------------------------------------------------ Email -- */

/**
 * Query di una URI, percent-encoded.
 *
 * NON si usa `URLSearchParams`: quella applica la codifica dei *form*
 * (`application/x-www-form-urlencoded`), dove lo spazio diventa `+`. In una
 * URI vera — `mailto:` (RFC 6068), `bitcoin:` (BIP-21) — il `+` non è uno
 * spazio: i client di posta lo mostrano tale e quale, e l'utente si ritrova
 * il messaggio con i `+` al posto degli spazi. Lo spazio va scritto `%20`,
 * che è quello che fa `encodeURIComponent`.
 */
function queryUri(voci: [string, string][]): string {
  return voci
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
}

export const emailPlugin: AnyQrTypePlugin = {
  id: 'email',
  slug: 'email',
  name: 'Email',
  category: 'base',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z.object({
    to: z.string().trim().email('Indirizzo email non valido'),
    subject: z.string().trim().max(200).optional().default(''),
    body: z.string().trim().max(1000).optional().default(''),
  }),
  encodeStatic: (d) => {
    const query = queryUri([
      ['subject', d.subject],
      ['body', d.body],
    ]);
    return `mailto:${d.to}${query ? `?${query}` : ''}`;
  },
  resolveDestination: (d) => emailPlugin.encodeStatic!(d),
  hostedPage: false,
};

/* -------------------------------------------------------------------- SMS -- */

export const smsPlugin: AnyQrTypePlugin = {
  id: 'sms',
  slug: 'sms',
  name: 'SMS',
  category: 'base',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z.object({
    phone: z.string().trim().min(5, 'Numero troppo corto').transform(normalizePhone),
    message: z.string().trim().max(320).optional().default(''),
  }),
  encodeStatic: (d) => `SMSTO:${d.phone}:${d.message ?? ''}`,
  resolveDestination: (d) =>
    `sms:${d.phone}${d.message ? `?body=${encodeURIComponent(d.message)}` : ''}`,
  hostedPage: false,
};

/* --------------------------------------------------------------- Telefono -- */

export const phonePlugin: AnyQrTypePlugin = {
  id: 'phone',
  slug: 'telefono',
  name: 'Telefono',
  category: 'base',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z.object({
    phone: z.string().trim().min(5).transform(normalizePhone),
  }),
  encodeStatic: (d) => `tel:${d.phone}`,
  resolveDestination: (d) => `tel:${d.phone}`,
  hostedPage: false,
};

/* --------------------------------------------------------------- WhatsApp -- */

export const whatsappPlugin: AnyQrTypePlugin = {
  id: 'whatsapp',
  slug: 'whatsapp',
  name: 'WhatsApp',
  category: 'social',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z.object({
    phone: z.string().trim().min(6).transform(normalizePhone),
    message: z.string().trim().max(500).optional().default(''),
  }),
  encodeStatic: (d) => {
    const digits = d.phone.replace(/\D/g, '');
    const query = d.message ? `?text=${encodeURIComponent(d.message)}` : '';
    return `https://wa.me/${digits}${query}`;
  },
  resolveDestination: (d) => whatsappPlugin.encodeStatic!(d),
  hostedPage: false,
};

/* ------------------------------------------------------------------- WiFi -- */

export const wifiPlugin: AnyQrTypePlugin = {
  id: 'wifi',
  slug: 'wifi',
  name: 'WiFi',
  category: 'base',
  supportsStatic: true,
  // Una rete WiFi non si "reindirizza": esiste solo statica.
  supportsDynamic: false,
  schema: z
    .object({
      ssid: z.string().trim().min(1, 'Inserisci il nome della rete'),
      security: z.enum(['wpa', 'wep', 'none']).default('wpa'),
      password: z.string().max(128).optional().default(''),
      hidden: z.boolean().optional().default(false),
    })
    .refine((d) => d.security === 'none' || d.password.length > 0, {
      message: 'Inserisci la password della rete',
      path: ['password'],
    }),
  encodeStatic: (d) => {
    const type = d.security === 'none' ? 'nopass' : d.security.toUpperCase();
    const parts = [
      `T:${type}`,
      `S:${escapeMecard(d.ssid)}`,
      d.security === 'none' ? '' : `P:${escapeMecard(d.password ?? '')}`,
      d.hidden ? 'H:true' : '',
    ].filter(Boolean);
    return `WIFI:${parts.join(';')};;`;
  },
  resolveDestination: null,
  hostedPage: false,
};

/* --------------------------------------------------------------- Location -- */

export const locationPlugin: AnyQrTypePlugin = {
  id: 'location',
  slug: 'posizione',
  name: 'Posizione',
  category: 'business',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z
    .object({
      address: z.string().trim().min(1, 'Inserisci un indirizzo'),
      lat: z.number().min(-90).max(90).nullable().optional(),
      lng: z.number().min(-180).max(180).nullable().optional(),
    }),
  encodeStatic: (d) =>
    d.lat != null && d.lng != null
      ? `geo:${d.lat},${d.lng}?q=${encodeURIComponent(d.address)}`
      : `https://maps.google.com/?q=${encodeURIComponent(d.address)}`,
  resolveDestination: (d) =>
    d.lat != null && d.lng != null
      ? `https://maps.google.com/?q=${d.lat},${d.lng}`
      : `https://maps.google.com/?q=${encodeURIComponent(d.address)}`,
  hostedPage: false,
};

/* ------------------------------------------------------------------ Event -- */

export const eventPlugin: AnyQrTypePlugin = {
  id: 'event',
  slug: 'evento',
  name: 'Evento',
  category: 'business',
  supportsStatic: true,
  supportsDynamic: true,
  schema: z
    .object({
      title: z.string().trim().min(1, "Inserisci il titolo dell'evento"),
      start: z.string().trim().min(1, 'Inserisci la data di inizio'),
      end: z.string().trim().optional().default(''),
      place: z.string().trim().max(200).optional().default(''),
      description: z.string().trim().max(600).optional().default(''),
      url: z.string().trim().optional().default(''),
    })
    .refine((d) => !Number.isNaN(Date.parse(d.start)), {
      message: 'Data di inizio non valida',
      path: ['start'],
    }),
  encodeStatic: (d) => {
    const lines = [
      'BEGIN:VEVENT',
      `SUMMARY:${escapeVcard(d.title)}`,
      `DTSTART:${toICalDate(d.start)}`,
      d.end && !Number.isNaN(Date.parse(d.end)) ? `DTEND:${toICalDate(d.end)}` : '',
      d.place ? `LOCATION:${escapeVcard(d.place)}` : '',
      d.description ? `DESCRIPTION:${escapeVcard(d.description)}` : '',
      d.url ? `URL:${d.url}` : '',
      'END:VEVENT',
    ].filter(Boolean);
    return foldLines(lines);
  },
  // In modalità dinamica serviamo una pagina con "Aggiungi al calendario".
  resolveDestination: null,
  hostedPage: true,
};

/* ------------------------------------------------------------------ vCard -- */

const vcardSchema = z.object({
  firstName: z.string().trim().min(1, 'Inserisci il nome'),
  lastName: z.string().trim().min(1, 'Inserisci il cognome'),
  role: z.string().trim().max(120).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  mobile: z.string().trim().max(40).optional().default(''),
  fax: z.string().trim().max(40).optional().default(''),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
  website: z.string().trim().optional().default(''),
  address: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  /** Provincia o regione: è lo slot "region" dell'ADR, prima sempre vuoto. */
  state: z.string().trim().max(80).optional().default(''),
  zip: z.string().trim().max(20).optional().default(''),
  country: z.string().trim().max(80).optional().default(''),
  note: z.string().trim().max(600).optional().default(''),
  photo: z.string().trim().optional().default(''),
  /* Aspetto della pagina-biglietto ospitata (`hostedPage: true`). Non
     finisce nel testo vCard: descrive come si presenta la card che si apre
     scansionando il QR dinamico. */
  /* `.catch` come per la cornice: se un modello viene ritirato dal
     catalogo, le vCard già salvate con quel valore non devono rendere
     illeggibile l'intero payload — degradano al modello base. */
  cardTemplate: z
    .enum(['classico', 'laterale', 'tondo', 'ritratto'])
    .optional()
    .default('classico')
    .catch('classico'),
  cardColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Usa un colore esadecimale, es. #3D5DF9')
    .optional()
    .default('#3D5DF9'),
  /* Secondo colore dello sfondo: se c'è, la testata sfuma da `cardColor` a
     questo. Vuoto significa tinta piatta — non è un colore "spento", è
     l'assenza della sfumatura. */
  cardGradient: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Usa un colore esadecimale, es. #FDB312')
    .or(z.literal(''))
    .optional()
    .default(''),
  cardFont: z
    .enum(['Inter', 'Georgia', 'Courier New', 'Verdana'])
    .optional()
    .default('Inter'),
  social: z
    .array(z.object({ label: z.string().trim().max(40), url: z.string().trim() }))
    .max(10)
    .optional()
    .default([]),
});

export const vcardPlugin: AnyQrTypePlugin = {
  id: 'vcard',
  slug: 'vcard',
  name: 'vCard',
  category: 'business',
  supportsStatic: true,
  supportsDynamic: true,
  schema: vcardSchema,
  encodeStatic: (d) => {
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${escapeVcard(d.lastName)};${escapeVcard(d.firstName)};;;`,
      `FN:${escapeVcard(`${d.firstName} ${d.lastName}`.trim())}`,
      d.company ? `ORG:${escapeVcard(d.company)}` : '',
      d.role ? `TITLE:${escapeVcard(d.role)}` : '',
      d.phone ? `TEL;TYPE=WORK,VOICE:${normalizePhone(d.phone)}` : '',
      d.mobile ? `TEL;TYPE=CELL:${normalizePhone(d.mobile)}` : '',
      d.fax ? `TEL;TYPE=FAX:${normalizePhone(d.fax)}` : '',
      d.email ? `EMAIL;TYPE=INTERNET:${d.email}` : '',
      d.website ? `URL:${normalizeUrl(d.website)}` : '',
      d.address || d.city || d.state || d.zip || d.country
        ? `ADR;TYPE=WORK:;;${escapeVcard(d.address)};${escapeVcard(d.city)};${escapeVcard(d.state)};${escapeVcard(d.zip)};${escapeVcard(d.country)}`
        : '',
      d.note ? `NOTE:${escapeVcard(d.note)}` : '',
      ...(d.social ?? []).map(
        (s: { label: string; url: string }) =>
          `X-SOCIALPROFILE;TYPE=${escapeVcard(s.label)}:${s.url}`,
      ),
      'END:VCARD',
    ].filter(Boolean);
    return foldLines(lines);
  },
  // La versione dinamica apre una pagina profilo aggiornabile.
  resolveDestination: null,
  hostedPage: true,
};

/* ---------------------------------------------------------------- Bitcoin -- */

export const bitcoinPlugin: AnyQrTypePlugin = {
  id: 'bitcoin',
  slug: 'bitcoin',
  name: 'Bitcoin',
  category: 'business',
  supportsStatic: true,
  supportsDynamic: false,
  schema: z.object({
    address: z.string().trim().min(20, 'Indirizzo wallet non valido'),
    amount: z.string().trim().optional().default(''),
    label: z.string().trim().max(80).optional().default(''),
  }),
  encodeStatic: (d) => {
    const query = queryUri([
      ['amount', d.amount],
      ['label', d.label],
    ]);
    return `bitcoin:${d.address}${query ? `?${query}` : ''}`;
  },
  resolveDestination: null,
  hostedPage: false,
};

/* ------------------------------------------------------------- App Store -- */

export const appStorePlugin: AnyQrTypePlugin = {
  id: 'appstore',
  slug: 'app-store',
  name: 'App Store',
  category: 'media',
  supportsStatic: false,
  supportsDynamic: true,
  schema: z
    .object({
      appName: z.string().trim().min(1, "Inserisci il nome dell'app"),
      ios: z.string().trim().optional().default(''),
      android: z.string().trim().optional().default(''),
      fallback: z.string().trim().optional().default(''),
    })
    .refine((d) => d.ios || d.android, {
      message: 'Inserisci almeno un link (iOS o Android)',
      path: ['ios'],
    }),
  encodeStatic: null,
  /**
   * La scelta fra App Store e Play Store dipende dal dispositivo: la fa il
   * rules engine al momento della scansione. Qui restituiamo il fallback.
   */
  resolveDestination: (d, ctx) =>
    d.fallback ? normalizeUrl(d.fallback) : hostedUrl(ctx.appUrl, ctx.shortCode),
  hostedPage: true,
};
