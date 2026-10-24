import { escapeVcard } from './registry/helpers.js';

/**
 * DenQr Page: la pagina mobile personale (profilo, pulsanti, social,
 * contatti) collegata a un QR dinamico.
 *
 * Lo stesso HTML serve due posti: la pagina vera su `qr.denqr.com` e
 * l'anteprima live del builder (iframe). Una sola implementazione, così
 * quello che l'utente vede mentre compila è esattamente quello che apre chi
 * inquadra il codice. Nessuna dipendenza e nessuna risorsa esterna (font di
 * sistema, icone inline): si apre in un istante anche su rete mobile e non
 * manda a terzi l'indirizzo di chi visita.
 */

export const PAGE_BLOCK_KINDS = [
  'website', 'booking', 'whatsapp', 'call', 'email', 'instagram', 'facebook',
  'tiktok', 'youtube', 'linkedin', 'location', 'menu', 'file', 'custom',
] as const;
export type PageBlockKind = (typeof PAGE_BLOCK_KINDS)[number];

export const PAGE_SOCIALS = ['instagram', 'facebook', 'tiktok', 'youtube', 'linkedin', 'x', 'whatsapp'] as const;
export type PageSocial = (typeof PAGE_SOCIALS)[number];

export const PAGE_BUTTON_STYLES = ['pieno', 'outline', 'soft', 'minimal'] as const;
export type PageButtonStyle = (typeof PAGE_BUTTON_STYLES)[number];

export const PAGE_FONTS = ['moderno', 'deciso', 'elegante', 'arrotondato'] as const;
export type PageFont = (typeof PAGE_FONTS)[number];

export const PAGE_SPACINGS = ['compatta', 'normale', 'ampia'] as const;
export type PageSpacing = (typeof PAGE_SPACINGS)[number];

export const PAGE_TEMPLATES = ['minimal', 'professional', 'creator', 'business', 'dark', 'elegant', 'tramonto', 'oceano', 'rosa', 'notte', 'foresta', 'lavanda', 'sole', 'studio'] as const;
export type PageTemplate = (typeof PAGE_TEMPLATES)[number];

export interface PageBlock {
  id?: string;
  kind: PageBlockKind;
  label?: string;
  /** Link, numero, email, username o indirizzo, secondo il tipo. */
  value: string;
  enabled?: boolean;
}

export interface DenqrPageData {
  template?: PageTemplate;
  name: string;
  /** Riga sotto il nome, es. "Hair Stylist · Milano". */
  role?: string;
  bio?: string;
  business?: string;
  username?: string;
  avatar?: string;
  cover?: string;
  blocks?: PageBlock[];
  phone?: string;
  email?: string;
  whatsapp?: string;
  address?: string;
  website?: string;
  saveContact?: boolean;
  socials?: Partial<Record<PageSocial, string>>;
  accentColor?: string;
  bgColor?: string;
  textColor?: string;
  buttonColor?: string;
  buttonStyle?: PageButtonStyle;
  font?: PageFont;
  spacing?: PageSpacing;
}

/** Aspetto di partenza di ogni modello; l'utente poi cambia quello che vuole. */
export const PAGE_TEMPLATE_PRESETS: Record<
  PageTemplate,
  { nome: string; nota: string; aspetto: Required<Pick<DenqrPageData, 'accentColor' | 'bgColor' | 'textColor' | 'buttonColor' | 'buttonStyle' | 'font' | 'spacing'>> }
> = {
  minimal: {
    nome: 'Minimal',
    nota: 'Bianco, essenziale',
    aspetto: { accentColor: '#0E0F0C', bgColor: '#FFFFFF', textColor: '#0E0F0C', buttonColor: '#0E0F0C', buttonStyle: 'soft', font: 'moderno', spacing: 'normale' },
  },
  professional: {
    nome: 'Professional',
    nota: 'Verde scuro, ordinato',
    aspetto: { accentColor: '#163300', bgColor: '#F4F6F2', textColor: '#0E0F0C', buttonColor: '#163300', buttonStyle: 'pieno', font: 'moderno', spacing: 'normale' },
  },
  creator: {
    nome: 'Creator',
    nota: 'Lime, deciso',
    aspetto: { accentColor: '#0E0F0C', bgColor: '#9FE870', textColor: '#0E0F0C', buttonColor: '#0E0F0C', buttonStyle: 'pieno', font: 'deciso', spacing: 'normale' },
  },
  business: {
    nome: 'Business',
    nota: 'Pulito, a contorno',
    aspetto: { accentColor: '#163300', bgColor: '#FFFFFF', textColor: '#0E0F0C', buttonColor: '#163300', buttonStyle: 'outline', font: 'moderno', spacing: 'compatta' },
  },
  dark: {
    nome: 'Dark',
    nota: 'Scuro con accento lime',
    aspetto: { accentColor: '#9FE870', bgColor: '#0E0F0C', textColor: '#FFFFFF', buttonColor: '#9FE870', buttonStyle: 'pieno', font: 'moderno', spacing: 'normale' },
  },
  elegant: {
    nome: 'Elegant',
    nota: 'Serif, toni caldi',
    aspetto: { accentColor: '#5B4A2E', bgColor: '#F6F2EA', textColor: '#1F1A14', buttonColor: '#1F1A14', buttonStyle: 'minimal', font: 'elegante', spacing: 'ampia' },
  },
  tramonto: {
    nome: 'Tramonto',
    nota: 'Caldo, arancio e crema',
    aspetto: { accentColor: '#C2410C', bgColor: '#FFF3E8', textColor: '#2B1608', buttonColor: '#C2410C', buttonStyle: 'pieno', font: 'arrotondato', spacing: 'normale' },
  },
  oceano: {
    nome: 'Oceano',
    nota: 'Azzurro, fresco',
    aspetto: { accentColor: '#0B5FA5', bgColor: '#EAF4FB', textColor: '#0A2540', buttonColor: '#0B5FA5', buttonStyle: 'soft', font: 'moderno', spacing: 'normale' },
  },
  rosa: {
    nome: 'Rosa',
    nota: 'Morbido, romantico',
    aspetto: { accentColor: '#B4235A', bgColor: '#FDEEF3', textColor: '#3A0D1F', buttonColor: '#B4235A', buttonStyle: 'pieno', font: 'arrotondato', spacing: 'ampia' },
  },
  notte: {
    nome: 'Notte',
    nota: 'Blu notte, accento ciano',
    aspetto: { accentColor: '#7DD3FC', bgColor: '#0B1220', textColor: '#F1F5F9', buttonColor: '#7DD3FC', buttonStyle: 'pieno', font: 'deciso', spacing: 'normale' },
  },
  foresta: {
    nome: 'Foresta',
    nota: 'Verde naturale, a contorno',
    aspetto: { accentColor: '#14532D', bgColor: '#E6F0E4', textColor: '#0F2A17', buttonColor: '#14532D', buttonStyle: 'outline', font: 'moderno', spacing: 'ampia' },
  },
  lavanda: {
    nome: 'Lavanda',
    nota: 'Viola tenue, morbido',
    aspetto: { accentColor: '#6D28D9', bgColor: '#F2EDFC', textColor: '#231046', buttonColor: '#6D28D9', buttonStyle: 'soft', font: 'arrotondato', spacing: 'normale' },
  },
  sole: {
    nome: 'Sole',
    nota: 'Giallo, allegro e deciso',
    aspetto: { accentColor: '#0E0F0C', bgColor: '#FFD93B', textColor: '#0E0F0C', buttonColor: '#0E0F0C', buttonStyle: 'pieno', font: 'deciso', spacing: 'compatta' },
  },
  studio: {
    nome: 'Studio',
    nota: 'Galleria, minimale',
    aspetto: { accentColor: '#0E0F0C', bgColor: '#F3F2EE', textColor: '#0E0F0C', buttonColor: '#0E0F0C', buttonStyle: 'minimal', font: 'elegante', spacing: 'ampia' },
  },
};

export const PAGE_BLOCK_INFO: Record<PageBlockKind, { nome: string; etichetta: string; segnaposto: string }> = {
  website: { nome: 'Sito web', etichetta: 'Visita il sito', segnaposto: 'https://www.esempio.it' },
  booking: { nome: 'Prenota', etichetta: 'Prenota ora', segnaposto: 'https://link-di-prenotazione.it' },
  whatsapp: { nome: 'WhatsApp', etichetta: 'Scrivimi su WhatsApp', segnaposto: '+39 333 123 4567' },
  call: { nome: 'Chiamami', etichetta: 'Chiamami', segnaposto: '+39 02 1234 5678' },
  email: { nome: 'Email', etichetta: 'Scrivimi una email', segnaposto: 'nome@esempio.it' },
  instagram: { nome: 'Instagram', etichetta: 'Instagram', segnaposto: '@nomeutente' },
  facebook: { nome: 'Facebook', etichetta: 'Facebook', segnaposto: 'nomepagina' },
  tiktok: { nome: 'TikTok', etichetta: 'TikTok', segnaposto: '@nomeutente' },
  youtube: { nome: 'YouTube', etichetta: 'YouTube', segnaposto: '@canale' },
  linkedin: { nome: 'LinkedIn', etichetta: 'LinkedIn', segnaposto: 'https://linkedin.com/in/nome' },
  location: { nome: 'Posizione', etichetta: 'Come arrivare', segnaposto: 'Via Roma 10, Milano' },
  menu: { nome: 'Menu', etichetta: 'Guarda il menu', segnaposto: 'https://link-al-menu.it' },
  file: { nome: 'Download file', etichetta: 'Scarica il file', segnaposto: 'https://link-al-file.pdf' },
  custom: { nome: 'Link personalizzato', etichetta: 'Il mio link', segnaposto: 'https://…' },
};

export const PAGE_SOCIAL_INFO: Record<PageSocial, { nome: string; segnaposto: string }> = {
  instagram: { nome: 'Instagram', segnaposto: '@nomeutente' },
  facebook: { nome: 'Facebook', segnaposto: 'nomepagina' },
  tiktok: { nome: 'TikTok', segnaposto: '@nomeutente' },
  youtube: { nome: 'YouTube', segnaposto: '@canale' },
  linkedin: { nome: 'LinkedIn', segnaposto: 'in/nome o link' },
  x: { nome: 'X', segnaposto: '@nomeutente' },
  whatsapp: { nome: 'WhatsApp', segnaposto: '+39 333 123 4567' },
};

/* ------------------------------------------------------------- utilità -- */

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function colore(v: string | undefined, fallback: string): string {
  return v && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
}

function luminanza(hex: string): number {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return 1;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h!, 16) / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

const chiaro = (hex: string) => luminanza(hex) > 0.55;

/** Rapporto di contrasto WCAG fra due colori `#RRGGBB`. */
function contrasto(a: string, b: string): number {
  const lin = (hex: string) => {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    if (!m) return 1;
    const [r, g, bl] = [m[1], m[2], m[3]].map((h) => {
      const c = parseInt(h!, 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [lin(a), lin(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

/** `#RRGGBB` + opacità → `rgba()`: per tinte morbide derivate da un colore. */
function alfa(hex: string, a: number): string {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex;
  return `rgba(${parseInt(m[1]!, 16)},${parseInt(m[2]!, 16)},${parseInt(m[3]!, 16)},${a})`;
}

function hrefSicuro(v: string): string {
  const s = (v ?? '').trim();
  if (/^(https?:|mailto:|tel:|sms:|geo:)/i.test(s)) return s;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(s)) return `https://${s}`;
  return '#';
}

const soloCifre = (v: string) => v.replace(/[^\d]/g, '');
const telHref = (v: string) => `tel:${v.replace(/[^\d+]/g, '')}`;
const waHref = (v: string) => (/^https?:\/\//i.test(v.trim()) ? v.trim() : `https://wa.me/${soloCifre(v)}`);
const mailHref = (v: string) => (/^mailto:/i.test(v.trim()) ? v.trim() : `mailto:${v.trim()}`);
const mappaHref = (v: string) =>
  /^https?:\/\//i.test(v.trim()) ? v.trim() : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.trim())}`;

function socialHref(v: string, base: string): string {
  const s = v.trim();
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+\.[a-z]{2,}\//i.test(s)) return `https://${s}`;
  return `${base}${s.replace(/^@/, '')}`;
}

const BASE_SOCIAL: Record<Exclude<PageSocial, 'whatsapp'>, string> = {
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  tiktok: 'https://tiktok.com/@',
  youtube: 'https://youtube.com/@',
  linkedin: 'https://linkedin.com/',
  x: 'https://x.com/',
};

/** Link vero di un social a partire da username o URL. */
export function pageSocialHref(rete: PageSocial, valore: string): string {
  if (!valore.trim()) return '#';
  if (rete === 'whatsapp') return waHref(valore);
  if (rete === 'linkedin' && !/^https?:|\//i.test(valore.trim())) return `https://linkedin.com/in/${valore.trim().replace(/^@/, '')}`;
  return socialHref(valore, BASE_SOCIAL[rete]);
}

/** Link vero di un pulsante a partire da quello che l'utente ha scritto. */
export function pageBlockHref(b: Pick<PageBlock, 'kind' | 'value'>): string {
  const v = (b.value ?? '').trim();
  if (!v) return '#';
  switch (b.kind) {
    case 'whatsapp':
      return waHref(v);
    case 'call':
      return telHref(v);
    case 'email':
      return mailHref(v);
    case 'location':
      return mappaHref(v);
    case 'instagram':
    case 'facebook':
    case 'tiktok':
    case 'youtube':
    case 'linkedin':
      return pageSocialHref(b.kind, v);
    default:
      return hrefSicuro(v);
  }
}

/* --------------------------------------------------------------- icone -- */

const tratto = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const pieno = (d: string) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;

const ICONE = {
  globe: tratto('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
  calendar: tratto('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  phone: tratto('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  mail: tratto('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  pin: tratto('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  menu: tratto('<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'),
  download: tratto('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
  link: tratto('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  arrow: tratto('<path d="M7 17 17 7M7 7h10v10"/>'),
  userPlus: tratto('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
  user: pieno('M12 12a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2zm0 2.2c-4.6 0-8.4 2.7-8.4 6.3V22h16.8v-1.5c0-3.6-3.8-6.3-8.4-6.3z'),
  whatsapp: pieno('M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8zm-3 4.3c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.5-.4-.5-.6-.5h-.5z'),
  instagram: pieno('M12 2.2c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1C3.8 15 3.8 14.7 3.8 12s0-3 .1-4.1C4 5.2 5.3 3.9 8 3.8 9 3.7 9.3 3.7 12 3.7zm0 3.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-8.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z'),
  facebook: pieno('M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.4V14h2.8v8z'),
  tiktok: pieno('M16.5 3c.3 2.3 1.6 3.7 3.8 3.9v3.2c-1.4.1-2.6-.3-3.8-1.1v6.2c0 3.8-3.5 6.4-7 5.1-2.6-1-4-3.8-3.2-6.5.8-2.6 3.3-4.2 6-3.8v3.3c-1.4-.4-2.6.2-3 1.2-.5 1.3.4 2.7 1.8 2.8 1.3.1 2.3-.9 2.3-2.2V3h3.1z'),
  youtube: pieno('M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z'),
  linkedin: pieno('M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z'),
  x: pieno('M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z'),
} as const;

const ICONA_BLOCCO: Record<PageBlockKind, string> = {
  website: ICONE.globe,
  booking: ICONE.calendar,
  whatsapp: ICONE.whatsapp,
  call: ICONE.phone,
  email: ICONE.mail,
  instagram: ICONE.instagram,
  facebook: ICONE.facebook,
  tiktok: ICONE.tiktok,
  youtube: ICONE.youtube,
  linkedin: ICONE.linkedin,
  location: ICONE.pin,
  menu: ICONE.menu,
  file: ICONE.download,
  custom: ICONE.link,
};

const ICONA_SOCIAL: Record<PageSocial, string> = {
  instagram: ICONE.instagram,
  facebook: ICONE.facebook,
  tiktok: ICONE.tiktok,
  youtube: ICONE.youtube,
  linkedin: ICONE.linkedin,
  x: ICONE.x,
  whatsapp: ICONE.whatsapp,
};

const FONT_STACK: Record<PageFont, { titolo: string; testo: string; peso: number; spaziatura: string; maiuscolo: boolean }> = {
  moderno: {
    titolo: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif",
    testo: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif",
    peso: 800, spaziatura: '-0.02em', maiuscolo: false,
  },
  deciso: {
    titolo: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', Arial, sans-serif",
    testo: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif",
    peso: 900, spaziatura: '0', maiuscolo: true,
  },
  elegante: {
    titolo: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif",
    testo: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif",
    peso: 600, spaziatura: '-0.01em', maiuscolo: false,
  },
  arrotondato: {
    titolo: "ui-rounded, 'SF Pro Rounded', 'Avenir Next', Nunito, 'Segoe UI', sans-serif",
    testo: "ui-rounded, 'SF Pro Rounded', 'Avenir Next', Nunito, 'Segoe UI', sans-serif",
    peso: 800, spaziatura: '-0.01em', maiuscolo: false,
  },
};

const SPAZIO: Record<PageSpacing, { gap: number; pulsante: number; sezione: number }> = {
  compatta: { gap: 8, pulsante: 50, sezione: 20 },
  normale: { gap: 11, pulsante: 56, sezione: 26 },
  ampia: { gap: 14, pulsante: 60, sezione: 34 },
};

/* ------------------------------------------------------------- render -- */

export interface PageRenderOptions {
  /** Trasforma il valore salvato (URL o id file) nell'URL dell'immagine. */
  imageUrl: (v: string) => string;
  /** Link del file vCard per "Salva contatto"; vuoto = pulsante nascosto. */
  vcfUrl?: string;
  /**
   * Dove segnalare i tocchi sui pulsanti (statistiche dei click). Vuoto o in
   * anteprima: nessuno script. Il segnale parte con `sendBeacon`, quindi non
   * rallenta l'apertura del link.
   */
  trackUrl?: string;
  /** Anteprima nel builder: i link non portano fuori dall'iframe. */
  anteprima?: boolean;
  /** Firma "DenQr" in fondo (link al sito); vuoto = nessuna firma. */
  firmaHref?: string;
  /** Lingua delle scritte della pagina ("Salva contatto", "Telefono"…); di base italiano. */
  lang?: string;
}

/** Scritte fisse della pagina nelle lingue del sito. I testi scritti dall'utente restano come sono. */
const TESTI_PAGINA = {
  it: { tua: 'La tua pagina', telefono: 'Telefono', sito: 'Sito web', indirizzo: 'Indirizzo', contatti: 'Contatti', salva: 'Salva contatto' },
  en: { tua: 'Your page', telefono: 'Phone', sito: 'Website', indirizzo: 'Address', contatti: 'Contacts', salva: 'Save contact' },
  es: { tua: 'Tu página', telefono: 'Teléfono', sito: 'Sitio web', indirizzo: 'Dirección', contatti: 'Contactos', salva: 'Guardar contacto' },
  fr: { tua: 'Votre page', telefono: 'Téléphone', sito: 'Site web', indirizzo: 'Adresse', contatti: 'Contacts', salva: 'Enregistrer le contact' },
  de: { tua: 'Deine Seite', telefono: 'Telefon', sito: 'Website', indirizzo: 'Adresse', contatti: 'Kontakte', salva: 'Kontakt speichern' },
} as const;
/** Testi predefiniti dei pulsanti (quando l'utente non ne scrive uno) nelle altre lingue; in italiano restano quelli di PAGE_BLOCK_INFO. */
const BLOCCHI_PAGINA: Partial<Record<string, Partial<Record<PageBlockKind, string>>>> = {
  "en": {
    "website": "Visit the website",
    "booking": "Book now",
    "whatsapp": "Message me on WhatsApp",
    "call": "Call me",
    "email": "Send me an email",
    "location": "Get directions",
    "menu": "See the menu",
    "file": "Download the file",
    "custom": "My link"
  },
  "es": {
    "website": "Visita la web",
    "booking": "Reserva ahora",
    "whatsapp": "Escríbeme por WhatsApp",
    "call": "Llámame",
    "email": "Escríbeme un email",
    "location": "Cómo llegar",
    "menu": "Ver la carta",
    "file": "Descarga el archivo",
    "custom": "Mi enlace"
  },
  "fr": {
    "website": "Visiter le site",
    "booking": "Réserver",
    "whatsapp": "Écrivez-moi sur WhatsApp",
    "call": "Appelez-moi",
    "email": "Envoyez-moi un e-mail",
    "location": "Itinéraire",
    "menu": "Voir le menu",
    "file": "Télécharger le fichier",
    "custom": "Mon lien"
  },
  "de": {
    "website": "Website besuchen",
    "booking": "Jetzt buchen",
    "whatsapp": "Schreib mir auf WhatsApp",
    "call": "Ruf mich an",
    "email": "Schreib mir eine E-Mail",
    "location": "Anfahrt",
    "menu": "Speisekarte ansehen",
    "file": "Datei herunterladen",
    "custom": "Mein Link"
  }
};
type LinguaPagina = keyof typeof TESTI_PAGINA;
const linguaPagina = (l?: string): LinguaPagina => (l && l in TESTI_PAGINA ? (l as LinguaPagina) : 'it');

export interface PageRendered {
  title: string;
  description: string;
  background: string;
  themeColor: string;
  css: string;
  body: string;
  image?: string;
  /** Script della pagina (oggi solo il segnale dei click); vuoto se non serve. */
  script: string;
}

/** Ci sono dati da salvare in rubrica? Serve almeno un modo per contattare. */
export function pageHaContatti(d: DenqrPageData): boolean {
  return Boolean(d.phone?.trim() || d.email?.trim() || d.whatsapp?.trim() || d.website?.trim() || d.address?.trim());
}

export function renderDenqrPage(d: DenqrPageData, opts: PageRenderOptions): PageRendered {
  const T = TESTI_PAGINA[linguaPagina(opts.lang)];
  const preset = PAGE_TEMPLATE_PRESETS[d.template ?? 'minimal']?.aspetto ?? PAGE_TEMPLATE_PRESETS.minimal.aspetto;
  const bg = colore(d.bgColor, preset.bgColor);
  const fondoChiaro = chiaro(bg);
  const ink = colore(d.textColor, fondoChiaro ? '#0E0F0C' : '#FFFFFF');
  const accent = colore(d.accentColor, preset.accentColor);
  const btn = colore(d.buttonColor, preset.buttonColor);
  const btnInk = chiaro(btn) ? '#0E0F0C' : '#FFFFFF';
  const stile: PageButtonStyle = d.buttonStyle ?? preset.buttonStyle;
  const font = FONT_STACK[d.font ?? preset.font] ?? FONT_STACK.moderno;
  const spazio = SPAZIO[d.spacing ?? preset.spacing] ?? SPAZIO.normale;
  const muted = alfa(ink, 0.68);
  const linea = alfa(ink, fondoChiaro ? 0.12 : 0.16);
  const superficie = fondoChiaro ? alfa(ink, 0.045) : alfa(ink, 0.08);
  const accentInk = chiaro(accent) ? '#0E0F0C' : '#FFFFFF';

  const fuori = opts.anteprima ? 'tabindex="-1" data-anteprima="1"' : 'target="_blank" rel="noopener"';
  const avatar = d.avatar ? opts.imageUrl(d.avatar) : '';
  const cover = d.cover ? opts.imageUrl(d.cover) : '';
  const nome = d.name?.trim() || d.business?.trim() || T.tua;
  const iniziali = nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

  /* ------------------------------------------------------- testata -- */
  const testata = `
    <header class="dp-head${cover ? ' con-cover' : ''}">
      ${cover ? `<div class="dp-cover"><img src="${esc(cover)}" alt=""></div>` : ''}
      <div class="dp-avatar">${avatar ? `<img src="${esc(avatar)}" alt="">` : `<span>${esc(iniziali || '·')}</span>`}</div>
      <h1 class="dp-nome">${esc(nome)}</h1>
      ${d.role?.trim() ? `<p class="dp-ruolo">${esc(d.role)}</p>` : ''}
      ${d.business?.trim() && d.business.trim() !== nome ? `<p class="dp-attivita">${esc(d.business)}</p>` : ''}
      ${d.bio?.trim() ? `<p class="dp-bio">${esc(d.bio)}</p>` : ''}
      ${d.username?.trim() ? `<p class="dp-user">@${esc(d.username.trim().replace(/^@/, ''))}</p>` : ''}
    </header>`;

  /* ------------------------------------------------------- pulsanti -- */
  const blocchi = (d.blocks ?? []).filter((b) => b && b.enabled !== false && (b.value ?? '').trim());
  const pulsanti = blocchi
    .map((b, i) => {
      const info = PAGE_BLOCK_INFO[b.kind] ?? PAGE_BLOCK_INFO.custom;
      const etichetta = b.label?.trim() || BLOCCHI_PAGINA[linguaPagina(opts.lang)]?.[b.kind] || info.etichetta;
      const href = pageBlockHref(b);
      /* Il primo pulsante è l'azione principale: sempre pieno, col colore
         dei pulsanti. Gli altri seguono lo stile scelto. */
      const classe = i === 0 ? 'dp-btn primario' : `dp-btn ${stile}`;
      return `<li><a class="${classe}" href="${esc(href)}" ${fuori} data-blocco="${esc(b.id ?? String(i))}"><span class="ico">${ICONA_BLOCCO[b.kind] ?? ICONE.link}</span><span class="txt">${esc(etichetta)}</span><span class="frc">${ICONE.arrow}</span></a></li>`;
    })
    .join('');

  /* --------------------------------------------------------- social -- */
  const social = PAGE_SOCIALS.filter((r) => d.socials?.[r]?.trim())
    .map(
      (r) =>
        `<a href="${esc(pageSocialHref(r, d.socials![r]!))}" ${fuori} data-blocco="social:${r}" aria-label="${esc(PAGE_SOCIAL_INFO[r].nome)}" title="${esc(PAGE_SOCIAL_INFO[r].nome)}">${ICONA_SOCIAL[r]}</a>`,
    )
    .join('');

  /* ------------------------------------------------------- contatti -- */
  const righe: string[] = [];
  const riga = (icona: string, testo: string, href: string, etichetta: string, campo: string) =>
    righe.push(`<li><a href="${esc(href)}" ${fuori} data-blocco="contatto:${campo}"><span class="ico">${icona}</span><span class="txt"><small>${esc(etichetta)}</small>${esc(testo)}</span></a></li>`);
  if (d.phone?.trim()) riga(ICONE.phone, d.phone.trim(), telHref(d.phone), T.telefono, 'phone');
  if (d.whatsapp?.trim()) riga(ICONE.whatsapp, d.whatsapp.trim(), waHref(d.whatsapp), 'WhatsApp', 'whatsapp');
  if (d.email?.trim()) riga(ICONE.mail, d.email.trim(), mailHref(d.email), 'Email', 'email');
  if (d.website?.trim()) riga(ICONE.globe, d.website.trim().replace(/^https?:\/\//i, '').replace(/\/$/, ''), hrefSicuro(d.website), T.sito, 'website');
  if (d.address?.trim()) riga(ICONE.pin, d.address.trim(), mappaHref(d.address), T.indirizzo, 'address');
  const salva = d.saveContact !== false && opts.vcfUrl && pageHaContatti(d);
  const contatti = righe.length
    ? `<section class="dp-contatti" aria-label="${T.contatti}"><ul>${righe.join('')}</ul>${
        salva
          ? `<a class="dp-salva" data-blocco="salva" href="${esc(opts.vcfUrl!)}" ${opts.anteprima ? 'tabindex="-1" data-anteprima="1"' : 'download'}>${ICONE.userPlus}<span>${T.salva}</span></a>`
          : ''
      }</section>`
    : '';

  const firma = opts.firmaHref
    ? `<a class="dp-firma" href="${esc(opts.firmaHref)}" ${opts.anteprima ? 'tabindex="-1" data-anteprima="1"' : 'rel="noopener"'}><span class="tessera" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M15 32V15h17M68 15h17v17M32 85H15V68M85 68v17H68" fill="none" stroke="#163300" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="33" y="33" width="34" height="34" rx="9" fill="none" stroke="#163300" stroke-width="8"/><rect x="47" y="47" width="6" height="6" rx="1.3" fill="#163300"/></svg></span><span>Den<b>Qr</b> Page</span></a>`
    : '';

  const vuota = !pulsanti && !social && !contatti;
  const body = `<div class="dp">
    ${testata}
    ${social ? `<nav class="dp-social" aria-label="Social">${social}</nav>` : ''}
    ${pulsanti ? `<ul class="dp-links">${pulsanti}</ul>` : ''}
    ${vuota && opts.anteprima ? '<p class="dp-vuoto">Aggiungi pulsanti, social o contatti: compariranno qui.</p>' : ''}
    ${contatti}
    ${firma}
  </div>`;

  /* ------------------------------------------------------------ css -- */
  const btnStili = `
    .dp-btn.primario { background:${btn}; color:${btnInk}; }
    .dp-btn.pieno { background:${btn}; color:${btnInk}; }
    .dp-btn.outline { background:transparent; color:${ink}; box-shadow: inset 0 0 0 1.5px ${alfa(btn, 0.9)}; }
    .dp-btn.soft { background:${alfa(btn, fondoChiaro ? 0.08 : 0.16)}; color:${ink}; }
    .dp-btn.minimal { background:transparent; color:${ink}; border-radius:0; box-shadow: inset 0 -1px 0 ${linea}; padding-left:4px; padding-right:4px; }
    .dp-btn.minimal .ico { background:transparent; }
  `;

  const css = `
    .dp { --ink:${ink}; --muted:${muted}; --linea:${linea}; --sup:${superficie}; --acc:${accent};
      width:100%; max-width:520px; margin:0 auto; color:var(--ink); font-family:${font.testo};
      font-size:15px; line-height:1.5; padding:0 0 28px; }
    .dp a { color:inherit; text-decoration:none; -webkit-tap-highlight-color:transparent; }
    .dp svg { width:20px; height:20px; flex:none; }
    .dp-head { display:flex; flex-direction:column; align-items:center; text-align:center; padding-top:28px; }
    .dp-head.con-cover { padding-top:0; }
    .dp-cover { width:100%; aspect-ratio: 16 / 7; border-radius:0 0 28px 28px; overflow:hidden; background:var(--sup); }
    .dp-cover img { width:100%; height:100%; object-fit:cover; display:block; }
    .dp-avatar { width:104px; height:104px; border-radius:999px; overflow:hidden; display:flex; align-items:center; justify-content:center;
      background:${accent}; color:${accentInk}; font-family:${font.titolo}; font-weight:800; font-size:34px; letter-spacing:-.02em;
      box-shadow: 0 0 0 4px ${bg}, 0 8px 24px ${alfa('#000000', 0.12)}; }
    .con-cover .dp-avatar { margin-top:-52px; }
    .dp-avatar img { width:100%; height:100%; object-fit:cover; display:block; }
    .dp-nome { margin:18px 18px 0; font-family:${font.titolo}; font-weight:${font.peso}; font-size:${font.maiuscolo ? 34 : 26}px;
      line-height:1.08; letter-spacing:${font.spaziatura}; ${font.maiuscolo ? 'text-transform:uppercase;' : ''} text-wrap:balance; }
    .dp-ruolo { margin:8px 18px 0; font-size:14px; font-weight:600; color:${contrasto(accent, bg) >= 3 ? accent : ink}; }
    .dp-attivita { margin:2px 18px 0; font-size:13px; color:var(--muted); }
    .dp-bio { margin:12px auto 0; padding:0 22px; max-width:36ch; color:var(--muted); font-size:15px; text-wrap:pretty; }
    .dp-user { margin:12px 0 0; padding:5px 12px; border-radius:999px; background:var(--sup); font-size:13px; font-weight:600; color:var(--muted); }
    .dp-social { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; margin:${spazio.sezione - 4}px 16px 0; }
    .dp-social a { width:44px; height:44px; border-radius:999px; display:flex; align-items:center; justify-content:center;
      background:var(--sup); color:var(--ink); transition: transform .2s cubic-bezier(.22,1,.36,1), background .2s; }
    .dp-social a:hover { transform: translateY(-2px); background:${alfa(ink, fondoChiaro ? 0.09 : 0.14)}; }
    .dp-social svg { width:19px; height:19px; }
    .dp-links { list-style:none; margin:${spazio.sezione}px 16px 0; padding:0; display:grid; grid-template-columns:minmax(0,1fr); gap:${spazio.gap}px; }
    .dp-btn { display:flex; align-items:center; gap:12px; min-height:${spazio.pulsante}px; padding:0 16px 0 8px; border-radius:16px;
      font-weight:700; font-size:15px; transition: transform .2s cubic-bezier(.22,1,.36,1), filter .2s, box-shadow .2s; }
    .dp-btn:hover { transform: translateY(-1px); filter: brightness(1.04); }
    .dp-btn:active { transform: scale(.985); }
    .dp-btn .ico { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex:none; }
    .dp-btn.primario .ico, .dp-btn.pieno .ico { background:${alfa(btnInk, 0.14)}; }
    .dp-btn.outline .ico, .dp-btn.soft .ico { background:${alfa(btn, fondoChiaro ? 0.1 : 0.2)}; color:${fondoChiaro ? btn : ink}; }
    .dp-btn .txt { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .dp-btn .frc { opacity:.55; transition: transform .2s cubic-bezier(.22,1,.36,1), opacity .2s; }
    .dp-btn .frc svg { width:16px; height:16px; }
    .dp-btn:hover .frc { opacity:1; transform: translate(2px,-2px); }
    ${btnStili}
    .dp-vuoto { margin:28px 24px 0; padding:18px; border:1.5px dashed var(--linea); border-radius:16px; text-align:center; color:var(--muted); font-size:13px; }
    .dp-contatti { margin:${spazio.sezione + 4}px 16px 0; border-radius:20px; background:var(--sup); padding:6px; }
    .dp-contatti ul { list-style:none; margin:0; padding:0; }
    .dp-contatti li + li { border-top:1px solid var(--linea); }
    .dp-contatti li a { display:flex; align-items:center; gap:12px; padding:10px 10px; min-height:52px; }
    .dp-contatti .ico { width:34px; height:34px; border-radius:10px; display:flex; align-items:center; justify-content:center; background:${fondoChiaro ? '#FFFFFF' : alfa(ink, 0.08)}; flex:none; }
    .dp-contatti .ico svg { width:17px; height:17px; }
    .dp-contatti .txt { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:14px; font-weight:600; }
    .dp-contatti small { display:block; font-size:11px; font-weight:600; color:var(--muted); letter-spacing:.01em; }
    .dp .dp-salva { margin:6px 4px 4px; display:flex; align-items:center; justify-content:center; gap:8px; min-height:48px; border-radius:14px;
      background:${accent}; color:${accentInk}; font-weight:700; font-size:14px; }
    .dp-salva svg { width:18px; height:18px; }
    .dp-firma { display:flex; align-items:center; justify-content:center; gap:7px; margin-top:30px; font-size:12px; font-weight:700; color:var(--muted); font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; }
    .dp-firma .tessera { width:20px; height:20px; border-radius:6px; background:#9FE870; display:inline-flex; align-items:center; justify-content:center; }
    .dp-firma .tessera svg { width:15px; height:15px; }
    .dp-firma b { color:${fondoChiaro ? '#163300' : '#9FE870'}; }
    @media (min-width: 720px) {
      .dp { margin-top:40px; margin-bottom:40px; border-radius:32px; overflow:hidden; background:${bg};
        box-shadow: 0 1px 2px ${alfa('#000000', 0.04)}, 0 20px 60px ${alfa('#000000', fondoChiaro ? 0.08 : 0.4)}; padding-bottom:32px; }
    }
    @media (prefers-reduced-motion: reduce) { .dp * { transition:none !important; } }
  `;

  /* Su schermo largo la pagina diventa una scheda: il fondo intorno è una
     tinta appena più scura (o chiara) dello sfondo scelto. */
  const background = bg;
  return {
    title: nome,
    description: (d.bio?.trim() || d.role?.trim() || '').slice(0, 160),
    background,
    themeColor: bg,
    css: `@media (min-width: 720px) { body { background:${fondoChiaro ? '#E8EBE6' : '#050605'} !important; } } ${css}`,
    body,
    image: avatar || cover || undefined,
    script:
      opts.trackUrl && !opts.anteprima
        ? `(function(){var u=${JSON.stringify(opts.trackUrl).replace(/</g, '\\u003c')};document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[data-blocco]');if(!a)return;try{navigator.sendBeacon(u,JSON.stringify({b:a.getAttribute('data-blocco')}))}catch(_){}},true)})();`
        : '',
  };
}

/** File vCard (3.0) con i contatti della pagina, per "Salva contatto". */
export function denqrPageVcard(d: DenqrPageData): string | null {
  if (!pageHaContatti(d)) return null;
  const nome = d.name?.trim() || d.business?.trim() || 'Contatto';
  const righe = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${escapeVcard(nome)}`, `N:${escapeVcard(nome)};;;;`];
  if (d.business?.trim()) righe.push(`ORG:${escapeVcard(d.business.trim())}`);
  if (d.role?.trim()) righe.push(`TITLE:${escapeVcard(d.role.trim())}`);
  if (d.phone?.trim()) righe.push(`TEL;TYPE=CELL:${d.phone.replace(/[^\d+]/g, '')}`);
  if (d.whatsapp?.trim() && d.whatsapp.trim() !== d.phone?.trim()) righe.push(`TEL;TYPE=CELL:${d.whatsapp.replace(/[^\d+]/g, '')}`);
  if (d.email?.trim()) righe.push(`EMAIL;TYPE=INTERNET:${escapeVcard(d.email.trim())}`);
  if (d.website?.trim()) righe.push(`URL:${escapeVcard(hrefSicuro(d.website))}`);
  if (d.address?.trim()) righe.push(`ADR;TYPE=WORK:;;${escapeVcard(d.address.trim())};;;;`);
  if (d.bio?.trim()) righe.push(`NOTE:${escapeVcard(d.bio.trim())}`);
  righe.push('END:VCARD');
  return righe.join('\r\n');
}

/* -------------------------------------------------------- link /p/nome -- */

/**
 * Nomi che non si possono prendere: parole del sito e del marchio, così
 * `denqr.com/p/admin` o `/p/denqr` non sembrano pagine ufficiali.
 */
const SLUG_RISERVATI = new Set([
  'admin', 'api', 'app', 'assistenza', 'blog', 'dashboard', 'denqr', 'denqr-page', 'help', 'info', 'login',
  'logout', 'p', 'pagina', 'pagine', 'prezzi', 'privacy', 'qr', 'registrati', 'root', 'shop', 'staff',
  'supporto', 'support', 'termini', 'test', 'www',
]);

export const PAGE_SLUG_MIN = 3;
export const PAGE_SLUG_MAX = 40;

/** Da un testo qualsiasi ("Studio Rossi!") a un nome valido ("studio-rossi"). */
export function normalizzaSlugPagina(valore: string): string {
  return valore
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, PAGE_SLUG_MAX)
    .replace(/-+$/g, '');
}

/** Messaggio d'errore per un nome non accettabile, `null` se va bene. */
export function erroreSlugPagina(slug: string): string | null {
  if (slug.length < PAGE_SLUG_MIN) return `Almeno ${PAGE_SLUG_MIN} caratteri.`;
  if (slug.length > PAGE_SLUG_MAX) return `Al massimo ${PAGE_SLUG_MAX} caratteri.`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return 'Solo lettere minuscole, numeri e trattini (non all’inizio o alla fine).';
  if (SLUG_RISERVATI.has(slug)) return 'Questo nome è riservato: scegline un altro.';
  return null;
}

/** Documento HTML completo della pagina: guscio, meta per le chat e corpo. */
export function denqrPageDocument(d: DenqrPageData, opts: PageRenderOptions & { url?: string }): string {
  const r = renderDenqrPage(d, opts);
  return `<!doctype html>
<html lang="${linguaPagina(opts.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(r.title)}</title>
${r.description ? `<meta name="description" content="${esc(r.description)}">` : ''}
<meta property="og:title" content="${esc(r.title)}">
<meta property="og:type" content="profile">
${r.description ? `<meta property="og:description" content="${esc(r.description)}">` : ''}
${r.image ? `<meta property="og:image" content="${esc(r.image)}">` : ''}
${opts.url ? `<meta property="og:url" content="${esc(opts.url)}"><link rel="canonical" href="${esc(opts.url)}">` : ''}
<meta name="theme-color" content="${esc(r.themeColor)}">
<style>
  *,*::before,*::after { box-sizing:border-box; }
  html,body { margin:0; min-height:100%; }
  body { background:${r.background}; -webkit-font-smoothing:antialiased; padding-bottom:env(safe-area-inset-bottom); }
  ${r.css}
</style>
</head>
<body>${r.body}${r.script ? `<script>${r.script}</script>` : ''}</body>
</html>`;
}
