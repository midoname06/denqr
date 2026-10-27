import type { MenuLayout, MenuStyle } from './registry/plugins-hosted.js';

/**
 * Menu digitale: lo stesso HTML per la pagina servita da `qr.denqr.com` e
 * per l'anteprima nel builder (iframe). Una sola implementazione, così
 * quello che il ristoratore vede mentre compila è esattamente quello che il
 * cliente apre inquadrando il codice.
 *
 * Nessuna dipendenza: stringhe, CSS inline, uno script minimo per i tab e
 * le copertine. Deve aprirsi in un istante anche su una rete mobile scarsa.
 */

export interface MenuItemData {
  id?: string;
  name: string;
  price?: string;
  description?: string;
  photo?: string;
  soldOut?: boolean;
  tags?: string[];
}

export interface MenuSectionData {
  id?: string;
  name: string;
  note?: string;
  photo?: string;
  items: MenuItemData[];
}

export interface MenuTranslation {
  description?: string;
  /** Titolo e riga della copertina (stili pro). */
  heroTitle?: string;
  heroSubtitle?: string;
  sections?: Record<string, { name?: string; note?: string }>;
  items?: Record<string, { name?: string; description?: string }>;
}

export interface MenuPageData {
  venue: string;
  description?: string;
  /** Lingua del menu (ISO 639-1) e traduzioni per id di sezione/piatto. */
  language?: string;
  translations?: Record<string, MenuTranslation>;
  logo?: string;
  showLogo?: boolean;
  banner?: string;
  currency?: string;
  currencyStyle?: 'symbol' | 'code';
  layout?: MenuLayout;
  showItemPhotos?: boolean;
  showSectionPhotos?: boolean;
  sections: MenuSectionData[];
  bgType?: 'color' | 'image';
  bgColor?: string;
  bgImage?: string;
  nameColor?: string;
  textColor?: string;
  accentColor?: string;
  pillColor?: string;
  font?: 'classico' | 'pulito' | 'morbido' | 'moderno' | 'amichevole';
  textSize?: 's' | 'm' | 'l';
  /** Stile "pro": se c'è, il menu usa copertina, tab a pillola e barra in basso. */
  style?: MenuStyle | '';
  /** Titolo grande sulla copertina (es. "Il nostro menù"). */
  heroTitle?: string;
  /** Riga piccola sotto il titolo della copertina (es. "Tradizione italiana"). */
  heroSubtitle?: string;
  logoShape?: 'cerchio' | 'arrotondato' | 'quadrato';
  photoShape?: 'cerchio' | 'arrotondato' | 'quadrato';
  phone?: string;
  whatsapp?: string;
  maps?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
}

export interface MenuRenderOptions {
  /** Trasforma `photo`/`logo`/`banner` (URL o id file) in un URL assoluto. */
  imageUrl: (value: string) => string;
  /** Firma "Creato con DenQr" in fondo (link al sito); vuoto = nessuna firma. */
  firmaHref?: string;
  /** Nell'anteprima del builder i link esterni non devono navigare. */
  anteprima?: boolean;
  /** Lingua del paese di chi apre la pagina (dall'IP): ha la precedenza su quella del browser. */
  linguaIp?: string;
}

export interface MenuRendered {
  title: string;
  description: string;
  /** CSS `background` dell'intera pagina. */
  background: string;
  themeColor: string;
  css: string;
  body: string;
  script: string;
  /** Immagine per l'anteprima nelle chat. */
  image?: string;
}

export const MENU_TAG_LABEL: Record<string, string> = {
  veg: 'veg',
  vegano: 'vegano',
  'senza-glutine': 'senza glutine',
  piccante: 'piccante',
  novita: 'novità',
  consigliato: 'consigliato',
};

/** Testi fissi della pagina del menu nella lingua del menu (`language`), non sempre in italiano. */
type TestiMenu = Record<'chiama' | 'arrivare' | 'sitoWeb' | 'contatti' | 'esaurito' | 'lingua' | 'tutte' | 'cambia' | 'torna' | 'menu' | 'nostro' | 'mappa' | 'sito' | 'leggi' | 'dettagli' | 'azioni', string> & { tag: Record<string, string> };
const TESTI_MENU: Record<'it' | 'en' | 'fr' | 'de' | 'es', TestiMenu> = {
  it: { chiama: 'Chiama', arrivare: 'Come arrivare', sitoWeb: 'Sito web', contatti: 'Contatti', esaurito: 'Esaurito', lingua: 'Lingua', tutte: 'Tutte le sezioni', cambia: 'Cambia lingua', torna: 'Torna al menu', menu: 'Menù', nostro: 'Il nostro menù', mappa: 'Mappa', sito: 'Sito', leggi: 'Leggi tutto', dettagli: 'apri i dettagli', azioni: 'Azioni', tag: { veg: 'veg', vegano: 'vegano', 'senza-glutine': 'senza glutine', piccante: 'piccante', novita: 'novità', consigliato: 'consigliato' } },
  en: { chiama: 'Call', arrivare: 'Directions', sitoWeb: 'Website', contatti: 'Contacts', esaurito: 'Sold out', lingua: 'Language', tutte: 'All sections', cambia: 'Change language', torna: 'Back to menu', menu: 'Menu', nostro: 'Our menu', mappa: 'Map', sito: 'Website', leggi: 'Read more', dettagli: 'open details', azioni: 'Actions', tag: { veg: 'veg', vegano: 'vegan', 'senza-glutine': 'gluten free', piccante: 'spicy', novita: 'new', consigliato: 'recommended' } },
  fr: { chiama: 'Appeler', arrivare: 'Itinéraire', sitoWeb: 'Site web', contatti: 'Contacts', esaurito: 'Épuisé', lingua: 'Langue', tutte: 'Toutes les sections', cambia: 'Changer de langue', torna: 'Retour au menu', menu: 'Menu', nostro: 'Notre menu', mappa: 'Plan', sito: 'Site', leggi: 'Lire la suite', dettagli: 'voir le détail', azioni: 'Actions', tag: { veg: 'végé', vegano: 'végan', 'senza-glutine': 'sans gluten', piccante: 'épicé', novita: 'nouveau', consigliato: 'recommandé' } },
  de: { chiama: 'Anrufen', arrivare: 'Anfahrt', sitoWeb: 'Website', contatti: 'Kontakt', esaurito: 'Ausverkauft', lingua: 'Sprache', tutte: 'Alle Bereiche', cambia: 'Sprache wechseln', torna: 'Zurück zur Karte', menu: 'Karte', nostro: 'Unsere Speisekarte', mappa: 'Karte', sito: 'Website', leggi: 'Weiterlesen', dettagli: 'Details öffnen', azioni: 'Aktionen', tag: { veg: 'veggie', vegano: 'vegan', 'senza-glutine': 'glutenfrei', piccante: 'scharf', novita: 'neu', consigliato: 'empfohlen' } },
  es: { chiama: 'Llamar', arrivare: 'Cómo llegar', sitoWeb: 'Sitio web', contatti: 'Contactos', esaurito: 'Agotado', lingua: 'Idioma', tutte: 'Todas las secciones', cambia: 'Cambiar idioma', torna: 'Volver a la carta', menu: 'Carta', nostro: 'Nuestra carta', mappa: 'Mapa', sito: 'Web', leggi: 'Leer más', dettagli: 'abrir detalles', azioni: 'Acciones', tag: { veg: 'veg', vegano: 'vegano', 'senza-glutine': 'sin gluten', piccante: 'picante', novita: 'novedad', consigliato: 'recomendado' } },
};
const testiMenu = (d: Pick<MenuPageData, 'language'>): TestiMenu =>
  (TESTI_MENU as Record<string, TestiMenu>)[d.language ?? 'it'] ?? TESTI_MENU.it;
const etichettaTag = (t: TestiMenu, x: string) => t.tag[x] ?? MENU_TAG_LABEL[x] ?? x;
/** Titolo della copertina quando il locale non ne ha scritto uno, nella lingua del menu. */
const titoloPredefinito = (P: { titoloDefault: string }, t: TestiMenu) => (P.titoloDefault === 'Il nostro menù' ? t.nostro : t.menu);

/** Nome di ogni lingua nella lingua stessa: è quello che si mostra nel selettore. */
export const MENU_LANGUAGE_LABEL: Record<string, string> = {
  it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português',
  nl: 'Nederlands', ru: 'Русский', ar: 'العربية', zh: '中文', ja: '日本語',
};

/**
 * Lingua principale di un paese (ISO 3166 → ISO 639-1), tra quelle che il menu
 * sa mostrare. I paesi con più lingue ufficiali (Svizzera, Belgio, Canada…)
 * mancano apposta: lì decide la lingua del browser.
 */
const MENU_LINGUA_PER_PAESE: Record<string, string> = {
  IT: 'it', SM: 'it', VA: 'it',
  GB: 'en', US: 'en', IE: 'en', AU: 'en', NZ: 'en', ZA: 'en', IN: 'en', SG: 'en', MT: 'en',
  FR: 'fr', MC: 'fr', SN: 'fr', CI: 'fr',
  DE: 'de', AT: 'de', LI: 'de',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', UY: 'es', DO: 'es', CU: 'es',
  PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt',
  NL: 'nl', SR: 'nl',
  RU: 'ru', BY: 'ru', KZ: 'ru',
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', JO: 'ar', LB: 'ar', KW: 'ar', QA: 'ar', OM: 'ar', BH: 'ar', IQ: 'ar',
  CN: 'zh', TW: 'zh', HK: 'zh',
  JP: 'ja',
};

/** Lingua del menu per il paese `cc` (es. "FR" → "fr"), o `undefined` se non c'è una scelta netta. */
export function linguaDelPaese(cc: string | null | undefined): string | undefined {
  return cc ? MENU_LINGUA_PER_PAESE[cc.toUpperCase()] : undefined;
}

export const MENU_CURRENCIES: { code: string; symbol: string; label: string }[] = [
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'USD', symbol: '$', label: 'Dollaro USA ($)' },
  { code: 'GBP', symbol: '£', label: 'Sterlina (£)' },
  { code: 'CHF', symbol: 'CHF', label: 'Franco svizzero (CHF)' },
  { code: 'MAD', symbol: 'MAD', label: 'Dirham marocchino (MAD)' },
  { code: 'AED', symbol: 'AED', label: 'Dirham EAU (AED)' },
  { code: 'JPY', symbol: '¥', label: 'Yen (¥)' },
  { code: 'TRY', symbol: '₺', label: 'Lira turca (₺)' },
  { code: 'SEK', symbol: 'kr', label: 'Corona svedese (kr)' },
  { code: 'PLN', symbol: 'zł', label: 'Złoty (zł)' },
  { code: 'BRL', symbol: 'R$', label: 'Real (R$)' },
  { code: 'CAD', symbol: 'C$', label: 'Dollaro canadese (C$)' },
  { code: 'AUD', symbol: 'A$', label: 'Dollaro australiano (A$)' },
];

const FONT_STACK: Record<NonNullable<MenuPageData['font']>, { titolo: string; testo: string }> = {
  classico: { titolo: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif", testo: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" },
  pulito: { titolo: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif", testo: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif" },
  morbido: { titolo: "'Avenir Next', 'Nunito', 'Segoe UI', Roboto, sans-serif", testo: "'Avenir Next', 'Nunito', 'Segoe UI', Roboto, sans-serif" },
  moderno: { titolo: "'Helvetica Neue', 'Sora', Arial, sans-serif", testo: "'Helvetica Neue', Arial, sans-serif" },
  amichevole: { titolo: "'Trebuchet MS', 'Nunito', 'Segoe UI', sans-serif", testo: "'Trebuchet MS', 'Segoe UI', sans-serif" },
};

const RAGGIO: Record<NonNullable<MenuPageData['photoShape']>, string> = {
  cerchio: '999px',
  arrotondato: '14px',
  quadrato: '4px',
};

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

function chiaro(hex: string): boolean {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return true;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h!, 16) / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.55;
}

function hrefSicuro(v: string): string {
  const s = (v ?? '').trim();
  if (/^(https?:|mailto:|tel:|sms:|geo:)/i.test(s)) return s;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(s)) return `https://${s}`;
  return '#';
}

function telHref(v: string): string {
  return `tel:${v.replace(/[^\d+]/g, '')}`;
}

function waHref(v: string): string {
  const num = v.replace(/[^\d]/g, '');
  return `https://wa.me/${num}`;
}

function socialHref(v: string, base: string): string {
  const s = v.trim();
  if (/^https?:\/\//i.test(s)) return s;
  return `${base}${s.replace(/^@/, '')}`;
}

function idSicuro(v: string | undefined, i: number): string {
  const base = (v ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
  return base || `s${i}`;
}

export function formattaPrezzo(price: string | undefined, currency: string | undefined, style: 'symbol' | 'code' | undefined): string {
  const p = (price ?? '').trim();
  if (!p) return '';
  /* Se il prezzo contiene già una valuta o non è un numero ("da 12", "s.q.") lo si lascia com'è. */
  if (/[€$£¥₺]|[A-Za-z]{2,}/.test(p)) return p;
  const cur = (currency ?? 'EUR').toUpperCase();
  const info = MENU_CURRENCIES.find((c) => c.code === cur);
  const simbolo = info?.symbol ?? cur;
  const n = p.replace(',', '.');
  const num = Number(n);
  const testo = Number.isFinite(num) ? num.toFixed(2).replace('.', ',') : p;
  return style === 'code' ? `${cur} ${testo}` : `${simbolo} ${testo}`;
}

const ICONE = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8zm-3 4.3c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.5-.4-.5-.6-.5h-.5z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.4V14h2.8v8z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1C3.8 15 3.8 14.7 3.8 12s0-3 .1-4.1C4 5.2 5.3 3.9 8 3.8 9 3.7 9.3 3.7 12 3.7zm0 3.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-8.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3c.3 2.3 1.6 3.7 3.8 3.9v3.2c-1.4.1-2.6-.3-3.8-1.1v6.2c0 3.8-3.5 6.4-7 5.1-2.6-1-4-3.8-3.2-6.5.8-2.6 3.3-4.2 6-3.8v3.3c-1.4-.4-2.6.2-3 1.2-.5 1.3.4 2.7 1.8 2.8 1.3.1 2.3-.9 2.3-2.2V3h3.1z"/></svg>',
} as const;

/** Icone contatto in alto a destra: solo quelle compilate. */
function contatti(d: MenuPageData, anteprima: boolean): string {
  const t = testiMenu(d);
  const voci: { href: string; icona: string; label: string }[] = [];
  if (d.phone) voci.push({ href: telHref(d.phone), icona: ICONE.phone, label: t.chiama });
  if (d.whatsapp) voci.push({ href: waHref(d.whatsapp), icona: ICONE.whatsapp, label: 'WhatsApp' });
  if (d.maps) voci.push({ href: hrefSicuro(d.maps), icona: ICONE.pin, label: t.arrivare });
  if (d.website) voci.push({ href: hrefSicuro(d.website), icona: ICONE.globe, label: t.sitoWeb });
  if (d.facebook) voci.push({ href: socialHref(d.facebook, 'https://facebook.com/'), icona: ICONE.facebook, label: 'Facebook' });
  if (d.instagram) voci.push({ href: socialHref(d.instagram, 'https://instagram.com/'), icona: ICONE.instagram, label: 'Instagram' });
  if (d.tiktok) voci.push({ href: socialHref(d.tiktok, 'https://tiktok.com/@'), icona: ICONE.tiktok, label: 'TikTok' });
  if (voci.length === 0) return '';
  return `<nav class="m-social" aria-label="${esc(t.contatti)}">${voci
    .map((v) => `<a href="${esc(v.href)}" ${anteprima ? 'tabindex="-1" onclick="return false"' : 'target="_blank" rel="noopener"'} aria-label="${esc(v.label)}" title="${esc(v.label)}">${v.icona}</a>`)
    .join('')}</nav>`;
}

export function renderMenuPage(d: MenuPageData, opts: MenuRenderOptions): MenuRendered {
  if (d.style && d.style in MENU_STYLE_INFO) return renderMenuStile(d, d.style as MenuStyle, opts);
  const t = testiMenu(d);
  const layout: MenuLayout = d.layout ?? 'tab-foto-sinistra';
  const bgColor = colore(d.bgColor, '#FFFFFF');
  const sfondoImg = d.bgType === 'image' && d.bgImage ? opts.imageUrl(d.bgImage) : '';
  const fondoChiaro = sfondoImg ? true : chiaro(bgColor);
  const inkDefault = fondoChiaro ? '#1C1917' : '#F5F1EA';
  const ink = colore(d.textColor, inkDefault);
  const nameColor = colore(d.nameColor, ink);
  const accent = colore(d.accentColor, '#D62828');
  const pill = colore(d.pillColor, accent);
  const pillInk = chiaro(pill) ? '#1C1917' : '#FFFFFF';
  const font = FONT_STACK[d.font ?? 'morbido'];
  const size = d.textSize === 's' ? 0.92 : d.textSize === 'l' ? 1.1 : 1;
  const rFoto = RAGGIO[d.photoShape ?? 'arrotondato'];
  const rLogo = RAGGIO[d.logoShape ?? 'cerchio'];
  const cardBg = fondoChiaro ? '#FFFFFF' : 'rgba(255,255,255,.07)';
  const mutedMix = fondoChiaro ? 'rgba(28,25,23,.62)' : 'rgba(245,241,234,.62)';
  const lineMix = fondoChiaro ? 'rgba(28,25,23,.12)' : 'rgba(245,241,234,.16)';
  const fotoItem = d.showItemPhotos !== false;
  const fotoSezione = d.showSectionPhotos !== false;
  const logo = d.showLogo !== false && d.logo ? opts.imageUrl(d.logo) : '';
  const banner = d.banner ? opts.imageUrl(d.banner) : '';
  const conTab = layout === 'testo-tab' || layout === 'tab-foto-sinistra' || layout === 'griglia';
  const copertine = layout === 'copertine';
  const sezioni = (d.sections ?? []).filter((s) => s && s.name);

  const prezzo = (p?: string) => formattaPrezzo(p, d.currency, d.currencyStyle);
  const tags = (tg?: string[]) =>
    (tg ?? []).map((x) => `<span class="tag">${esc(etichettaTag(t, x))}</span>`).join('');
  /* Chiavi di traduzione: id di sezione/piatto, o la posizione se manca. */
  const kSez = (s: MenuSectionData, i: number) => s.id || `s${i}`;
  const kPiatto = (it: MenuItemData, sk: string, j: number) => it.id || `${sk}-${j}`;
  const nome = (it: MenuItemData, k: string) =>
    `${it.soldOut ? `<span class="sold">${esc(t.esaurito)}</span>` : ''}<span class="nm" data-t="i:${esc(k)}:name">${esc(it.name)}</span>${tags(it.tags)}`;
  const descr = (it: MenuItemData, k: string) =>
    it.description ? `<div class="ds" data-t="i:${esc(k)}:description">${esc(it.description)}</div>` : '';
  const fotoTag = (src: string | undefined, cls: string, alt = '') =>
    src ? `<img class="${cls}" src="${esc(opts.imageUrl(src))}" alt="${esc(alt)}" loading="lazy">` : `<span class="${cls} ph" aria-hidden="true"></span>`;

  /* ---- intestazione ---- */
  const lingue = Object.keys(d.translations ?? {}).filter((l) => l !== (d.language ?? 'it'));
  const selettoreLingua =
    lingue.length > 0
      ? `<div class="m-lang" role="group" aria-label="${esc(t.lingua)}">${[d.language ?? 'it', ...lingue]
          .map((l, i) => `<button type="button" data-lang="${esc(l)}" aria-pressed="${i === 0}">${esc(MENU_LANGUAGE_LABEL[l] ?? l.toUpperCase())}</button>`)
          .join('')}</div>`
      : '';
  const descrizioneLocale = d.description ? `<p class="m-desc" data-t="description">${esc(d.description)}</p>` : '';
  const testata = banner
    ? `<header class="m-head banner"><div class="m-banner" style="background-image:url('${esc(banner)}')"></div>${contatti(d, !!opts.anteprima)}<div class="m-brand">${logo ? `<img class="m-logo" src="${esc(logo)}" alt="">` : ''}<h1 class="m-name">${esc(d.venue)}</h1></div>${descrizioneLocale}${selettoreLingua}</header>`
    : `<header class="m-head">${contatti(d, !!opts.anteprima)}${logo ? `<img class="m-logo" src="${esc(logo)}" alt="">` : ''}<h1 class="m-name">${esc(d.venue)}</h1>${descrizioneLocale}${selettoreLingua}</header>`;

  /* ---- piatti, per layout ---- */
  const righeTesto = (s: MenuSectionData, sk: string) =>
    `<div class="rows">${s.items
      .map((it, j) => { const k = kPiatto(it, sk, j); return `<div class="row${it.soldOut ? ' is-sold' : ''}"><div>${nome(it, k)}${descr(it, k)}</div><span class="price">${esc(prezzo(it.price))}</span></div>`; })
      .join('')}</div>`;

  const listaSplit = (s: MenuSectionData, sk: string) =>
    `<div class="split">${s.items
      .map((it, j) => { const k = kPiatto(it, sk, j); return `<div class="sp${it.soldOut ? ' is-sold' : ''}">${fotoItem ? fotoTag(it.photo, 'foto') : ''}<div>${nome(it, k)}${descr(it, k)}<span class="price">${esc(prezzo(it.price))}</span></div></div>`; })
      .join('')}</div>`;

  const griglia = (s: MenuSectionData, sk: string) =>
    `<div class="g2">${s.items
      .map((it, j) => { const k = kPiatto(it, sk, j); return `<div class="gi${it.soldOut ? ' is-sold' : ''}">${fotoItem ? fotoTag(it.photo, 'foto') : ''}<div>${nome(it, k)}</div>${descr(it, k)}<span class="price">${esc(prezzo(it.price))}</span></div>`; })
      .join('')}</div>`;

  const cards = (s: MenuSectionData, sk: string) =>
    `<div class="cards">${s.items
      .map((it, j) => { const k = kPiatto(it, sk, j); return `<div class="card${it.soldOut ? ' is-sold' : ''}">${fotoItem ? fotoTag(it.photo, 'foto') : ''}<div class="cb"><div>${nome(it, k)}</div>${descr(it, k)}<span class="price">${esc(prezzo(it.price))}</span></div></div>`; })
      .join('')}</div>`;

  const titoloSezione = (s: MenuSectionData, sk: string) =>
    `<div class="sec"><h2 class="sec-t" data-t="s:${esc(sk)}:name">${esc(s.name)}</h2>${s.note ? `<p class="sec-n" data-t="s:${esc(sk)}:note">${esc(s.note)}</p>` : ''}</div>`;

  const corpoSezione = (s: MenuSectionData, i: number): string => {
    const sk = kSez(s, i);
    switch (layout) {
      case 'testo-tab':
        return titoloSezione(s, sk) + righeTesto(s, sk);
      case 'lista-foto-sezione':
        return `<div class="side"><div class="side-main">${titoloSezione(s, sk)}${righeTesto(s, sk)}</div>${fotoSezione && s.photo ? fotoTag(s.photo, 'foto-sec') : ''}</div>`;
      case 'card-scorrimento':
        return titoloSezione(s, sk) + cards(s, sk);
      case 'griglia':
        return titoloSezione(s, sk) + griglia(s, sk);
      case 'copertine':
      case 'tab-foto-sinistra':
      default:
        return titoloSezione(s, sk) + listaSplit(s, sk);
    }
  };

  let contenuto = '';
  if (conTab) {
    const chips = sezioni
      .map((s, i) => `<button type="button" class="chip" role="tab" aria-selected="${i === 0}" data-tab="${idSicuro(s.id, i)}" data-t="s:${esc(kSez(s, i))}:name">${esc(s.name)}</button>`)
      .join('');
    const pannelli = sezioni
      .map((s, i) => `<section class="panel${i === 0 ? ' on' : ''}" data-panel="${idSicuro(s.id, i)}">${corpoSezione(s, i)}</section>`)
      .join('');
    contenuto = `<div class="chips" role="tablist">${chips}</div>${pannelli}`;
  } else if (copertine) {
    const cover = sezioni
      .map((s, i) => `<button type="button" class="cover" data-open="${idSicuro(s.id, i)}">${fotoSezione && s.photo ? `<img src="${esc(opts.imageUrl(s.photo))}" alt="" loading="lazy">` : '<span class="ph"></span>'}<b data-t="s:${esc(kSez(s, i))}:name">${esc(s.name)}</b></button>`)
      .join('');
    const pannelli = sezioni
      .map((s, i) => `<section class="panel" data-panel="${idSicuro(s.id, i)}"><button type="button" class="back" data-open="__home">‹ ${esc(t.tutte)}</button>${corpoSezione(s, i)}</section>`)
      .join('');
    contenuto = `<section class="panel on" data-panel="__home"><div class="covers">${cover}</div></section>${pannelli}`;
  } else {
    contenuto = sezioni.map((s, i) => `<section class="blocco">${corpoSezione(s, i)}</section>`).join('');
  }

  const firma = opts.firmaHref
    ? `<a class="firma" href="${esc(opts.firmaHref)}" rel="noopener" ${opts.anteprima ? 'tabindex="-1" onclick="return false"' : ''}><span class="tessera" aria-hidden="true"><svg class="marchio" viewBox="0 0 100 100"><path d="M15 32V15h17M68 15h17v17M32 85H15V68M85 68v17H68" fill="none" stroke="#163300" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="33" y="33" width="34" height="34" rx="9" fill="none" stroke="#163300" stroke-width="8"/><rect x="47" y="47" width="6" height="6" rx="1.3" fill="#163300"/></svg></span><span>Den<b>Qr</b></span></a>`
    : '';

  /* Testi originali + traduzioni, per chiave `data-t`: lo script li scambia
     senza ricaricare. `<` viene scritto come \u003c così il JSON non può
     chiudere lo <script>. */
  const originale: Record<string, string> = { description: d.description ?? '' };
  sezioni.forEach((sz, i) => {
    const sk = kSez(sz, i);
    originale[`s:${sk}:name`] = sz.name;
    originale[`s:${sk}:note`] = sz.note ?? '';
    sz.items.forEach((it, j) => {
      const k = kPiatto(it, sk, j);
      originale[`i:${k}:name`] = it.name;
      originale[`i:${k}:description`] = it.description ?? '';
    });
  });
  const i18n: Record<string, Record<string, string>> = { [d.language ?? 'it']: originale };
  for (const l of lingue) {
    const t = d.translations![l]!;
    const mappa: Record<string, string> = {};
    if (t.description) mappa.description = t.description;
    for (const [sk, v] of Object.entries(t.sections ?? {})) {
      if (v.name) mappa[`s:${sk}:name`] = v.name;
      if (v.note) mappa[`s:${sk}:note`] = v.note;
    }
    for (const [k, v] of Object.entries(t.items ?? {})) {
      if (v.name) mappa[`i:${k}:name`] = v.name;
      if (v.description) mappa[`i:${k}:description`] = v.description;
    }
    i18n[l] = mappa;
  }
  const datiLingue = lingue.length > 0 ? `<script type="application/json" id="m-i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>` : '';

  const body = `<div class="menu">${testata}${contenuto}${firma}</div>${datiLingue}`;

  const css = `
    .menu { --acc:${accent}; --ink:${ink}; --muted:${mutedMix}; --line:${lineMix}; --pill:${pill}; --pill-ink:${pillInk}; --card:${cardBg}; --r-foto:${rFoto}; --r-logo:${rLogo};
      color:var(--ink); font-family:${font.testo}; font-size:${(15 * size).toFixed(2)}px; line-height:1.4; width:100%; max-width:560px; margin:0 auto; padding-bottom:32px; }
    .menu img { display:block; }
    .ph { background:var(--line); }
    .m-head { padding:34px 18px 10px; text-align:center; position:relative; }
    .m-head.banner { padding:0 0 10px; text-align:left; }
    .m-banner { height:150px; background:var(--line) center/cover no-repeat; }
    .m-head.banner .m-brand { display:flex; align-items:center; gap:12px; padding:10px 18px 0; }
    .m-head.banner .m-logo { margin:-34px 0 0; width:64px; height:64px; border:3px solid ${sfondoImg ? '#fff' : bgColor}; }
    .m-logo { width:76px; height:76px; border-radius:var(--r-logo); object-fit:cover; margin:0 auto; background:#fff; }
    .m-name { font-family:${font.titolo}; color:${nameColor}; font-weight:700; font-size:${(24 * size).toFixed(1)}px; margin:10px 0 0; letter-spacing:-.01em; line-height:1.15; text-wrap:balance; }
    .m-head.banner .m-name { margin:0; }
    .m-desc { margin:6px 18px 0; color:var(--muted); font-size:${(13 * size).toFixed(1)}px; }
    .m-head.banner .m-desc { margin:6px 18px 0; }
    .m-lang { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; padding:12px 18px 0; }
    .m-head.banner .m-lang { justify-content:flex-start; }
    .m-lang button { border:1px solid var(--line); background:transparent; color:var(--muted); font:inherit; font-size:${(11.5 * size).toFixed(1)}px; font-weight:700; padding:4px 10px; border-radius:999px; cursor:pointer; }
    .m-lang button[aria-pressed="true"] { border-color:var(--acc); color:var(--acc); }
    .m-social { position:absolute; top:12px; right:12px; display:flex; gap:6px; z-index:3; }
    .m-head.banner .m-social a { background:rgba(255,255,255,.92); color:#1C1917; }
    .m-social a { width:34px; height:34px; border-radius:999px; background:${fondoChiaro ? 'rgba(28,25,23,.07)' : 'rgba(255,255,255,.12)'}; color:var(--ink); display:grid; place-items:center; text-decoration:none; }
    .m-social svg { width:17px; height:17px; }
    .chips { display:flex; gap:8px; padding:10px 16px; overflow-x:auto; scrollbar-width:none; position:sticky; top:0; z-index:2; background:${sfondoImg ? 'rgba(255,255,255,.85)' : bgColor}; backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
    .chips::-webkit-scrollbar { display:none; }
    .chip { flex:none; border:1px solid var(--line); background:transparent; color:var(--ink); font:inherit; font-weight:600; font-size:${(13 * size).toFixed(1)}px; padding:7px 14px; border-radius:999px; cursor:pointer; }
    .chip[aria-selected="true"] { background:var(--pill); border-color:var(--pill); color:var(--pill-ink); }
    .panel { display:none; } .panel.on { display:block; }
    .sec { padding:14px 18px 4px; }
    .sec-t { font-family:${font.titolo}; color:var(--acc); font-weight:700; font-size:${(15 * size).toFixed(1)}px; letter-spacing:.05em; text-transform:uppercase; margin:0; }
    .sec-n { color:var(--muted); font-size:${(12.5 * size).toFixed(1)}px; margin:3px 0 0; }
    .nm { font-weight:700; }
    .ds { color:var(--muted); font-size:${(12.5 * size).toFixed(1)}px; margin-top:2px; }
    .price { color:var(--acc); font-weight:700; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .sold { display:inline-block; font-size:${(10 * size).toFixed(1)}px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; padding:2px 7px; border-radius:4px; background:var(--acc); color:#fff; vertical-align:middle; margin-right:6px; }
    .is-sold .nm, .is-sold .ds { opacity:.55; }
    .tag { display:inline-block; font-size:${(10 * size).toFixed(1)}px; font-weight:700; padding:1px 7px; border-radius:999px; border:1px solid var(--line); color:var(--muted); margin-left:6px; vertical-align:middle; }
    .foto { flex:none; object-fit:cover; border-radius:var(--r-foto); background:var(--line); }
    .rows { padding:4px 18px; }
    .row { display:flex; justify-content:space-between; gap:14px; padding:10px 0; border-bottom:1px dashed var(--line); }
    .row:last-child { border-bottom:0; }
    .side { display:flex; gap:14px; padding:6px 18px 6px 0; align-items:flex-start; }
    .side-main { flex:1; min-width:0; }
    .side .sec { padding-top:14px; }
    .foto-sec { width:96px; height:96px; object-fit:cover; border-radius:var(--r-foto); margin-top:18px; margin-right:18px; flex:none; background:var(--line); }
    .cards { display:flex; gap:12px; padding:8px 18px 14px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; }
    .cards::-webkit-scrollbar { display:none; }
    .card { flex:0 0 168px; scroll-snap-align:start; background:var(--card); border-radius:16px; overflow:hidden; box-shadow:0 8px 20px -10px rgba(0,0,0,.35); }
    .card .foto { width:100%; height:116px; border-radius:0; }
    .card .cb { padding:10px 12px 12px; }
    .card .ds { margin:2px 0 6px; }
    .covers { display:grid; gap:12px; padding:10px 18px; }
    .cover { position:relative; height:112px; border-radius:16px; overflow:hidden; cursor:pointer; border:0; padding:0; text-align:left; font:inherit; background:var(--line); }
    .cover img, .cover .ph { width:100%; height:100%; object-fit:cover; display:block; }
    .cover::after { content:""; position:absolute; inset:0; background:linear-gradient(to top, rgba(0,0,0,.6), transparent 60%); }
    .cover b { position:absolute; left:14px; bottom:12px; z-index:1; color:#fff; font-family:${font.titolo}; font-weight:700; font-size:${(17 * size).toFixed(1)}px; letter-spacing:.04em; text-transform:uppercase; text-shadow:0 2px 8px rgba(0,0,0,.6); }
    .back { display:flex; align-items:center; gap:6px; background:none; border:0; color:var(--acc); font:inherit; font-weight:700; font-size:${(13.5 * size).toFixed(1)}px; padding:12px 18px 0; cursor:pointer; }
    .split { display:grid; gap:12px; padding:6px 18px; }
    .sp { display:flex; gap:12px; align-items:center; }
    .sp .foto { width:74px; height:74px; }
    .sp .ds { margin:2px 0 4px; }
    .g2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; padding:6px 18px; }
    .gi .foto { width:100%; aspect-ratio:1; }
    .gi > div { margin-top:8px; }
    .gi .ds { margin:2px 0 4px; }
    .blocco + .blocco { margin-top:6px; }
    .firma { display:flex; align-items:center; justify-content:center; gap:6px; margin:30px 0 0; font-size:13px; font-weight:800; letter-spacing:-.01em; color:var(--muted); text-decoration:none; }
    .firma > span:last-child { color:${fondoChiaro ? '#0E0F0C' : '#FFFFFF'}; }
    .firma .tessera { display:inline-flex; align-items:center; justify-content:center; width:22px; height:22px; border-radius:6px; background:#9FE870; flex:none; }
    .firma .marchio { width:17px; height:17px; }
    .firma b { color:${fondoChiaro ? '#163300' : '#9FE870'}; font-weight:800; }
  `;

  const script = `(function(){var root=document.querySelector('.menu');if(!root)return;function mostra(id){root.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.getAttribute('data-panel')===id)});window.scrollTo({top:0});}
root.addEventListener('click',function(e){var chip=e.target.closest('.chip[data-tab]');if(chip){root.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-selected',c===chip?'true':'false')});mostra(chip.getAttribute('data-tab'));return;}
var open=e.target.closest('[data-open]');if(open){mostra(open.getAttribute('data-open'));}
var lb=e.target.closest('.m-lang button');if(lb){lingua(lb.getAttribute('data-lang'));}});
var src=document.getElementById('m-i18n');var I18N=null;try{I18N=src?JSON.parse(src.textContent):null;}catch(err){}
function lingua(l){if(!I18N||!I18N[l])return;var base=I18N[Object.keys(I18N)[0]];var t=I18N[l];root.querySelectorAll('[data-t]').forEach(function(el){var k=el.getAttribute('data-t');el.textContent=t[k]||base[k]||'';});root.querySelectorAll('.m-lang button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lang')===l?'true':'false');});try{localStorage.setItem('denqr-menu-lang',l);}catch(err){}
root.setAttribute('dir',l==='ar'?'rtl':'ltr');}
if(I18N&&!${opts.anteprima ? 'true' : 'false'}){var pref=null;try{pref=localStorage.getItem('denqr-menu-lang');}catch(err){}var nav=(navigator.language||'').slice(0,2).toLowerCase();var ip=${JSON.stringify(/^[a-z]{2}$/.test(opts.linguaIp ?? '') ? opts.linguaIp : '')};var scelta=(pref&&I18N[pref])?pref:(ip&&I18N[ip])?ip:(I18N[nav]?nav:null);if(scelta&&scelta!==Object.keys(I18N)[0])lingua(scelta);}})();`;

  const background = sfondoImg
    ? `${bgColor} url("${esc(sfondoImg)}") center / cover no-repeat fixed`
    : bgColor;

  return {
    title: d.venue,
    description: d.description || `Menu di ${d.venue}`,
    background,
    themeColor: bgColor,
    css,
    body,
    script,
    image: logo || banner || undefined,
  };
}

/* ------------------------------------------------------------ stili pro -- */

interface PaletteStile {
  nome: string;
  /** Colori mostrati come pallini nella galleria dei modelli. */
  pallini: [string, string, string];
  bg: string;
  top: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  /** Sfondo della barra in basso. */
  bar: string;
  /** Copertina con testo scuro (foto chiare: minimal, rustico). */
  copertinaChiara: boolean;
  titoloDefault: string;
}

export const MENU_STYLE_INFO: Record<MenuStyle, PaletteStile> = {
  classico: { nome: 'Classico elegante', pallini: ['#D9C29A', '#FFFFFF', '#5B6B3A'], bg: '#F8F4EC', top: '#FFFFFF', ink: '#2A241F', muted: '#7A6F64', line: 'rgba(42,36,31,.10)', accent: '#B08D57', bar: '#FFFFFF', copertinaChiara: false, titoloDefault: 'Il nostro menù' },
  scuro: { nome: 'Moderno scuro', pallini: ['#0F0F0F', '#C9A45C', '#7A1420'], bg: '#121212', top: '#121212', ink: '#F3EEE6', muted: '#A39E95', line: 'rgba(243,238,230,.10)', accent: '#C9A45C', bar: '#171717', copertinaChiara: false, titoloDefault: 'Menù' },
  minimal: { nome: 'Minimal', pallini: ['#FFFFFF', '#55703A', '#D9C7A7'], bg: '#FFFFFF', top: '#FFFFFF', ink: '#1E2A1E', muted: '#6B746B', line: 'rgba(30,42,30,.09)', accent: '#55703A', bar: '#FFFFFF', copertinaChiara: true, titoloDefault: 'Il nostro menù' },
  rustico: { nome: 'Rustico', pallini: ['#E3CFA8', '#6B4226', '#B5512E'], bg: '#F1E6D0', top: '#EADCC0', ink: '#3B2A1E', muted: '#7A6450', line: 'rgba(59,42,30,.14)', accent: '#A0522D', bar: '#E6D5B5', copertinaChiara: true, titoloDefault: 'Menù' },
  premium: { nome: 'Premium', pallini: ['#0D1015', '#CBA35C', '#1C2A44'], bg: '#0D1015', top: '#0D1015', ink: '#F2EDE3', muted: '#9AA0AA', line: 'rgba(242,237,227,.09)', accent: '#CBA35C', bar: '#11151C', copertinaChiara: false, titoloDefault: 'Menù' },
};

const EMBLEMA: Record<MenuStyle, string> = {
  // Disegni al tratto, niente testo: stanno al posto del logo quando manca.
  classico: '<path d="M12 21V9M12 9c-3-1-5-3.5-5-6 2.5 0 4.5 2 5 4.5C12.5 5 14.5 3 17 3c0 2.5-2 5-5 6Zm-4 6c1.5-.2 3 .3 4 1.5 1-1.2 2.5-1.7 4-1.5-.2 1.8-1.8 3-4 3s-3.8-1.2-4-3Z"/>',
  scuro: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/>',
  minimal: '<path d="M12 21c0-6 0-9 3-13M12 21c-1-4-3.5-6-6-6.5M15 8c2-.3 3.5-1.5 4-3.5-2 0-3.6 1-4 3.5ZM15 8c-.3-2 .4-3.8 2-5"/><ellipse cx="9.5" cy="9" rx="2.2" ry="3.2" transform="rotate(-25 9.5 9)"/>',
  rustico: '<path d="M3 20h18M5 20V11l4-3 3 2 3-4 4 4v10M9 20v-4h3v4M15 13h2"/>',
  premium: '<path d="M12 3 9 9l3 12 3-12-3-6ZM9 9h6M6 21h12"/>',
};

const BARRA = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  lingua: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
} as const;

/** "€ 7,00" → "€ 7": nei menu eleganti i centesimi a zero si omettono. */
const prezzoBreve = (p: string) => p.replace(/,00$/, '');

function datiTraduzioni(d: MenuPageData, sezioni: MenuSectionData[], kSez: (s: MenuSectionData, i: number) => string, kPiatto: (it: MenuItemData, sk: string, j: number) => string, hero: { titolo: string; sottotitolo: string }) {
  const lingue = Object.keys(d.translations ?? {}).filter((l) => l !== (d.language ?? 'it'));
  const originale: Record<string, string> = { description: d.description ?? '', heroTitle: hero.titolo, heroSubtitle: hero.sottotitolo };
  sezioni.forEach((sz, i) => {
    const sk = kSez(sz, i);
    originale[`s:${sk}:name`] = sz.name;
    originale[`s:${sk}:note`] = sz.note ?? '';
    sz.items.forEach((it, j) => {
      const k = kPiatto(it, sk, j);
      originale[`i:${k}:name`] = it.name;
      originale[`i:${k}:description`] = it.description ?? '';
    });
  });
  const i18n: Record<string, Record<string, string>> = { [d.language ?? 'it']: originale };
  for (const l of lingue) {
    const t = d.translations![l]!;
    const mappa: Record<string, string> = {};
    if (t.description) mappa.description = t.description;
    if (t.heroTitle) mappa.heroTitle = t.heroTitle;
    if (t.heroSubtitle) mappa.heroSubtitle = t.heroSubtitle;
    for (const [sk, v] of Object.entries(t.sections ?? {})) {
      if (v.name) mappa[`s:${sk}:name`] = v.name;
      if (v.note) mappa[`s:${sk}:note`] = v.note;
    }
    for (const [k, v] of Object.entries(t.items ?? {})) {
      if (v.name) mappa[`i:${k}:name`] = v.name;
      if (v.description) mappa[`i:${k}:description`] = v.description;
    }
    i18n[l] = mappa;
  }
  const json = lingue.length > 0 ? `<script type="application/json" id="m-i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>` : '';
  return { lingue, json };
}

/**
 * Menu negli stili "pro": barra con logo e nome, copertina con foto e titolo
 * serif, tab a pillola che restano in alto, piatti con foto tonda a sinistra
 * e prezzo a destra, barra di azioni in basso (menu, chiama, mappa, lingua).
 * Stessi dati e stesse traduzioni dei layout classici.
 */
function renderMenuStile(d: MenuPageData, stile: MenuStyle, opts: MenuRenderOptions): MenuRendered {
  const P = MENU_STYLE_INFO[stile];
  const t = testiMenu(d);
  const accent = colore(d.accentColor, P.accent);
  const pillInk = chiaro(accent) ? '#1C1917' : '#FFFFFF';
  const size = d.textSize === 's' ? 0.94 : d.textSize === 'l' ? 1.08 : 1;
  const fotoItem = d.showItemPhotos !== false;
  const logo = d.showLogo !== false && d.logo ? opts.imageUrl(d.logo) : '';
  const banner = d.banner ? opts.imageUrl(d.banner) : '';
  const sezioni = (d.sections ?? []).filter((s) => s && s.name);
  const kSez = (s: MenuSectionData, i: number) => s.id || `s${i}`;
  const kPiatto = (it: MenuItemData, sk: string, j: number) => it.id || `${sk}-${j}`;
  const prezzo = (p?: string) => prezzoBreve(formattaPrezzo(p, d.currency, d.currencyStyle));
  const titolo = d.heroTitle?.trim() || titoloPredefinito(P, t);
  const sottotitolo = d.heroSubtitle?.trim() ?? '';
  const { lingue, json } = datiTraduzioni(d, sezioni, kSez, kPiatto, { titolo, sottotitolo });
  const linguaBase = d.language ?? 'it';
  const nofollow = opts.anteprima ? 'tabindex="-1" onclick="return false"' : 'target="_blank" rel="noopener"';

  const marchio = logo
    ? `<img class="pm-logo" src="${esc(logo)}" alt="">`
    : `<svg class="pm-emb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EMBLEMA[stile]}</svg>`;
  const linguaBtn = lingue.length > 0
    ? `<button type="button" class="pm-lang" data-lang-next aria-label="${esc(t.cambia)}">${BARRA.lingua}<span>${esc(linguaBase.toUpperCase())}</span></button>`
    : '';
  const top = `<header class="pm-top">${marchio}<div class="pm-id"><b>${esc(d.venue)}</b>${d.description ? `<small data-t="description">${esc(d.description)}</small>` : ''}</div>${linguaBtn}</header>`;

  const copertina = `<section class="pm-hero${banner ? '' : ' vuota'}"${banner ? ` style="background-image:url('${esc(banner)}')"` : ''}><div class="pm-hero-t"><h1 data-t="heroTitle">${esc(titolo)}</h1>${sottotitolo ? `<p data-t="heroSubtitle">${esc(sottotitolo)}</p>` : ''}</div></section>`;

  const chips = sezioni
    .map((s, i) => `<button type="button" class="chip" role="tab" aria-selected="${i === 0}" data-tab="${idSicuro(s.id, i)}" data-t="s:${esc(kSez(s, i))}:name">${esc(s.name)}</button>`)
    .join('');

  /* Schede di dettaglio: una per piatto, aperta toccando la riga. Ogni testo ha
     data-t, così segue la lingua scelta come il resto del menu. */
  const dettagli: string[] = [];
  const dettaglio = (it: MenuItemData, k: string, sezione: string, sk: string) => {
    const fotoGrande = it.photo ? `<img class="dt-f" src="${esc(opts.imageUrl(it.photo))}" alt="" loading="lazy">` : '';
    const etichette = (it.tags ?? []).map((x) => `<span class="tag">${esc(etichettaTag(t, x))}</span>`).join('');
    dettagli.push(`<section class="det" id="d-${esc(k)}" hidden aria-label="${esc(it.name)}"><div class="dt-top${it.photo ? ' con-foto' : ''}"><button type="button" class="dt-back" data-back aria-label="${esc(t.torna)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg><span>${esc(t.menu)}</span></button>${fotoGrande}</div><div class="dt-body"><p class="dt-sez" data-t="s:${esc(sk)}:name">${esc(sezione)}</p><div class="dt-h"><h2 class="dt-nm" data-t="i:${esc(k)}:name">${esc(it.name)}</h2><span class="price">${esc(prezzo(it.price))}</span></div>${it.soldOut || etichette ? `<div class="it-t">${it.soldOut ? `<span class="sold">${esc(t.esaurito)}</span>` : ''}${etichette}</div>` : ''}${it.description ? `<p class="dt-ds" data-t="i:${esc(k)}:description">${esc(it.description)}</p>` : ''}<button type="button" class="dt-chiudi" data-back>${esc(t.torna)}</button></div></section>`);
  };
  const piatto = (it: MenuItemData, k: string, sezione: string, sk: string) => {
    dettaglio(it, k, sezione, sk);
    const lungo = (it.description ?? '').length > 75;
    const foto = fotoItem
      ? it.photo
        ? `<img class="it-f" src="${esc(opts.imageUrl(it.photo))}" alt="" loading="lazy">`
        : '<span class="it-f ph" aria-hidden="true"></span>'
      : '';
    const etichette = (it.tags ?? []).map((x) => `<span class="tag">${esc(etichettaTag(t, x))}</span>`).join('');
    return `<article class="it${it.soldOut ? ' is-sold' : ''}" role="button" tabindex="0" data-det="d-${esc(k)}" aria-label="${esc(it.name)}: ${esc(t.dettagli)}">${foto}<div class="it-b"><div class="it-h"><h3 class="nm" data-t="i:${esc(k)}:name">${esc(it.name)}</h3><span class="price">${esc(prezzo(it.price))}</span></div>${it.description ? `<p class="ds" data-t="i:${esc(k)}:description">${esc(it.description)}</p>` : ''}${lungo ? `<span class="more">${esc(t.leggi)} ›</span>` : ''}${it.soldOut || etichette ? `<div class="it-t">${it.soldOut ? `<span class="sold">${esc(t.esaurito)}</span>` : ''}${etichette}</div>` : ''}</div></article>`;
  };

  const pannelli = sezioni
    .map((s, i) => {
      const sk = kSez(s, i);
      return `<section class="panel${i === 0 ? ' on' : ''}" data-panel="${idSicuro(s.id, i)}">${s.note ? `<p class="pm-note" data-t="s:${esc(sk)}:note">${esc(s.note)}</p>` : ''}<div class="pm-list">${s.items.map((it, j) => piatto(it, kPiatto(it, sk, j), s.name, sk)).join('')}</div></section>`;
    })
    .join('');

  /* Barra in basso: solo le azioni che il locale ha compilato. */
  const azioni: string[] = [`<button type="button" class="on" data-top>${BARRA.menu}<span>${esc(t.menu)}</span></button>`];
  if (d.phone) azioni.push(`<a href="${esc(telHref(d.phone))}" ${opts.anteprima ? 'tabindex="-1" onclick="return false"' : ''}>${ICONE.phone}<span>${esc(t.chiama)}</span></a>`);
  if (d.maps) azioni.push(`<a href="${esc(hrefSicuro(d.maps))}" ${nofollow}>${ICONE.pin}<span>${esc(t.mappa)}</span></a>`);
  if (d.whatsapp && azioni.length < 4) azioni.push(`<a href="${esc(waHref(d.whatsapp))}" ${nofollow}>${ICONE.whatsapp}<span>WhatsApp</span></a>`);
  if (d.instagram && azioni.length < 4) azioni.push(`<a href="${esc(socialHref(d.instagram, 'https://instagram.com/'))}" ${nofollow}>${ICONE.instagram}<span>Instagram</span></a>`);
  if (d.website && azioni.length < 4) azioni.push(`<a href="${esc(hrefSicuro(d.website))}" ${nofollow}>${ICONE.globe}<span>${esc(t.sito)}</span></a>`);
  if (lingue.length > 0) azioni.splice(Math.min(azioni.length, 3), 0, `<button type="button" data-lang-next>${BARRA.lingua}<span>${esc(t.lingua)}</span></button>`);
  const barra = azioni.length > 1 ? `<nav class="pm-bar" aria-label="${esc(t.azioni)}">${azioni.slice(0, 5).join('')}</nav>` : '';

  const firma = opts.firmaHref
    ? `<a class="firma" href="${esc(opts.firmaHref)}" rel="noopener" ${opts.anteprima ? 'tabindex="-1" onclick="return false"' : ''}><span class="tessera" aria-hidden="true"><svg class="marchio" viewBox="0 0 100 100"><path d="M15 32V15h17M68 15h17v17M32 85H15V68M85 68v17H68" fill="none" stroke="#163300" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="33" y="33" width="34" height="34" rx="9" fill="none" stroke="#163300" stroke-width="8"/><rect x="47" y="47" width="6" height="6" rx="1.3" fill="#163300"/></svg></span><span>Den<b>Qr</b></span></a>`
    : '';

  const fonti = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap">';
  const scuroFondo = !chiaro(P.bg);
  const body = `${fonti}<div class="menu pm${barra ? ' con-barra' : ''}${opts.anteprima ? ' anteprima' : ''}" data-lingue="${esc([linguaBase, ...lingue].join(','))}"><div class="pm-main">${top}${copertina}<div class="chips" role="tablist">${chips}</div>${pannelli}${firma}</div>${dettagli.join('')}${barra}</div>${json}`;

  const serif = "'Cormorant Garamond', 'Iowan Old Style', Georgia, serif";
  const css = `
    .pm { --acc:${accent}; --ink:${P.ink}; --muted:${P.muted}; --line:${P.line}; --pill-ink:${pillInk};
      color:var(--ink); background:${P.bg}; font-family:Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size:${(14.5 * size).toFixed(2)}px; line-height:1.45;
      width:100%; max-width:560px; margin:0 auto; min-height:100vh; padding-bottom:28px; }
    .pm.con-barra { padding-bottom:96px; }
    .pm.in-dettaglio .pm-main { display:none; }
    .pm img { display:block; }
    .pm .ph { background:var(--line); }
    .pm-top { display:flex; align-items:center; gap:12px; padding:16px 18px 14px; background:${P.top}; border-bottom:1px solid var(--line); }
    .pm.anteprima .pm-top { padding-top:40px; }
    .pm-logo { width:38px; height:38px; border-radius:10px; object-fit:cover; flex:none; }
    .pm-emb { width:30px; height:30px; flex:none; color:var(--acc); }
    .pm-id { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
    .pm-id b { font-family:${serif}; font-weight:600; font-size:${(19 * size).toFixed(1)}px; letter-spacing:.16em; text-transform:uppercase; line-height:1.05; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pm-id small { font-size:${(9.5 * size).toFixed(1)}px; letter-spacing:.24em; text-transform:uppercase; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pm-lang { display:flex; align-items:center; gap:5px; border:1px solid var(--line); background:transparent; color:var(--ink); font:inherit; font-size:12px; font-weight:600; padding:6px 10px; border-radius:999px; cursor:pointer; }
    .pm-lang svg { width:15px; height:15px; }
    .pm-hero { position:relative; height:228px; background:${scuroFondo ? '#1a1a1a' : '#e9e2d6'} center/cover no-repeat; display:flex; align-items:flex-end; }
    .pm-hero::after { content:""; position:absolute; inset:0; background:${P.copertinaChiara ? `linear-gradient(to top, ${P.bg} 0%, ${P.bg}d9 28%, transparent 70%)` : 'linear-gradient(to top, rgba(0,0,0,.78) 0%, rgba(0,0,0,.35) 45%, rgba(0,0,0,0) 75%)'}; }
    .pm-hero.vuota { height:auto; padding-top:26px; background:${P.bg}; }
    .pm-hero.vuota::after { display:none; }
    .pm-hero-t { position:relative; z-index:1; padding:0 22px 20px; color:${P.copertinaChiara ? P.ink : '#FFFFFF'}; }
    .pm-hero.vuota .pm-hero-t { color:var(--ink); }
    .pm-hero h1 { margin:0; font-family:${serif}; font-weight:500; font-size:${(40 * size).toFixed(1)}px; line-height:1; letter-spacing:-.005em; ${P.copertinaChiara ? '' : 'text-shadow:0 2px 18px rgba(0,0,0,.35);'} }
    .pm-hero p { margin:8px 0 0; font-size:${(10.5 * size).toFixed(1)}px; letter-spacing:.28em; text-transform:uppercase; opacity:.92; }
    .pm .chips { display:flex; gap:6px; padding:14px 16px; overflow-x:auto; scrollbar-width:none; position:sticky; top:0; z-index:3; background:${P.bg}; border-bottom:1px solid var(--line); }
    .pm .chips::-webkit-scrollbar { display:none; }
    .pm .chip { flex:none; border:0; background:transparent; color:var(--ink); font:inherit; font-weight:500; font-size:${(13.5 * size).toFixed(1)}px; padding:8px 15px; border-radius:999px; cursor:pointer; transition:background-color .2s, color .2s; }
    .pm .chip[aria-selected="true"] { background:var(--acc); color:var(--pill-ink); font-weight:600; }
    .pm .panel { display:none; } .pm .panel.on { display:block; animation:pm-in .25s ease-out; }
    @keyframes pm-in { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
    .pm-note { margin:14px 18px 0; color:var(--muted); font-size:${(12.5 * size).toFixed(1)}px; font-style:italic; }
    .pm-list { padding:4px 0; }
    .it { display:flex; gap:14px; align-items:flex-start; padding:14px 18px; border-bottom:1px solid var(--line); }
    .it:last-child { border-bottom:0; }
    .it-f { width:66px; height:66px; border-radius:${stile === 'rustico' ? '10px' : '999px'}; object-fit:cover; flex:none; box-shadow:0 6px 16px -8px rgba(0,0,0,.45); }
    .it-b { flex:1; min-width:0; padding-top:2px; }
    .it-h { display:flex; align-items:baseline; justify-content:space-between; gap:12px; }
    .it .nm { margin:0; font-family:${serif}; font-weight:600; font-size:${(18 * size).toFixed(1)}px; line-height:1.2; letter-spacing:.005em; }
    .it .price { flex:none; font-family:${serif}; font-weight:600; font-size:${(17 * size).toFixed(1)}px; color:var(--acc); font-variant-numeric:lining-nums tabular-nums; white-space:nowrap; }
    .it .ds { margin:3px 0 0; color:var(--muted); font-size:${(12.5 * size).toFixed(1)}px; line-height:1.45; }
    .it { cursor:pointer; transition:background-color .2s; } .it:active { background:${P.line}; }
    .it:focus-visible { outline:2px solid var(--acc); outline-offset:-2px; }
    .it .ds { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .it .more { display:inline-block; margin-top:4px; font-size:${(11.5 * size).toFixed(1)}px; font-weight:600; color:var(--acc); }
    .det[hidden] { display:none; } .det { animation:pm-in .25s ease-out; }
    .dt-top { position:relative; padding:14px 14px 0; }
    .dt-top.con-foto { padding:0; }
    .pm.anteprima .dt-top { padding-top:44px; } .pm.anteprima .dt-top.con-foto { padding-top:0; }
    .dt-f { width:100%; aspect-ratio:1/1; object-fit:cover; }
    .dt-back { display:inline-flex; align-items:center; gap:2px; border:0; font:inherit; font-size:13.5px; font-weight:600; cursor:pointer; padding:8px 14px 8px 8px; border-radius:999px; color:var(--ink); background:${P.line}; }
    .dt-top.con-foto .dt-back { position:absolute; left:14px; top:14px; z-index:2; background:rgba(0,0,0,.55); color:#fff; -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); }
    .pm.anteprima .dt-top.con-foto .dt-back { top:44px; }
    .dt-back svg { width:18px; height:18px; }
    .dt-body { padding:20px 22px 28px; }
    .dt-sez { margin:0 0 6px; font-size:${(10.5 * size).toFixed(1)}px; letter-spacing:.24em; text-transform:uppercase; color:var(--muted); }
    .dt-h { display:flex; align-items:baseline; justify-content:space-between; gap:14px; }
    .dt-nm { margin:0; font-family:${serif}; font-weight:600; font-size:${(30 * size).toFixed(1)}px; line-height:1.1; text-wrap:balance; }
    .dt-h .price { font-family:${serif}; font-weight:600; font-size:${(24 * size).toFixed(1)}px; color:var(--acc); white-space:nowrap; font-variant-numeric:lining-nums tabular-nums; }
    .dt-body .it-t { margin-top:12px; }
    .dt-ds { margin:16px 0 0; font-size:${(15.5 * size).toFixed(1)}px; line-height:1.65; color:var(--ink); opacity:.88; white-space:pre-line; }
    .dt-chiudi { display:block; width:100%; margin-top:26px; padding:13px; border:1px solid var(--line); border-radius:999px; background:transparent; color:var(--ink); font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
    .it-t { display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; }
    .it .tag { font-size:${(10 * size).toFixed(1)}px; font-weight:600; letter-spacing:.04em; padding:2px 8px; border-radius:999px; border:1px solid var(--line); color:var(--muted); }
    .it .sold { font-size:${(10 * size).toFixed(1)}px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; padding:2px 8px; border-radius:999px; background:var(--acc); color:var(--pill-ink); }
    .it.is-sold .nm, .it.is-sold .ds, .it.is-sold .it-f { opacity:.5; }
    .pm-bar { position:fixed; left:50%; bottom:0; transform:translateX(-50%); z-index:5; width:100%; max-width:560px; display:flex; justify-content:space-around; gap:4px; padding:9px 10px max(10px, env(safe-area-inset-bottom)); background:${P.bar}; border-top:1px solid var(--line); box-shadow:0 -10px 30px -18px rgba(0,0,0,.35); }
    .pm-bar a, .pm-bar button { flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; border:0; background:none; color:var(--muted); font:inherit; font-size:10.5px; font-weight:500; text-decoration:none; cursor:pointer; padding:2px 0; }
    .pm-bar svg { width:21px; height:21px; }
    .pm-bar .on { color:var(--acc); }
    .pm .firma { display:flex; align-items:center; justify-content:center; gap:6px; margin:28px 0 0; font-size:13px; font-weight:800; letter-spacing:-.01em; color:var(--muted); text-decoration:none; }
    .pm .firma > span:last-child { color:${scuroFondo ? '#FFFFFF' : '#0E0F0C'}; }
    .pm .firma .tessera { display:inline-flex; align-items:center; justify-content:center; width:22px; height:22px; border-radius:6px; background:#9FE870; flex:none; }
    .pm .firma .marchio { width:17px; height:17px; }
    .pm .firma b { color:${scuroFondo ? '#9FE870' : '#163300'}; font-weight:800; }
    @media (prefers-reduced-motion: reduce) { .pm .panel.on { animation:none; } }
  `;

  const script = `(function(){var root=document.querySelector('.menu.pm');if(!root)return;var tabs=root.querySelector('.chips');
function mostra(id){root.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.getAttribute('data-panel')===id)});if(tabs&&window.scrollY>tabs.offsetTop)window.scrollTo({top:tabs.offsetTop});}
var lingueOrd=(root.getAttribute('data-lingue')||'').split(',').filter(Boolean);var attuale=lingueOrd[0];
var aperto=null,pushed=false,scrollY0=0;
function apri(id){var el=document.getElementById(id);if(!el)return;scrollY0=window.scrollY;aperto=id;root.classList.add('in-dettaglio');root.querySelectorAll('.det').forEach(function(d){d.hidden=d!==el;});window.scrollTo(0,0);try{history.pushState({det:id},'');pushed=true;}catch(err){pushed=false;}}
function chiudi(){if(!aperto)return;aperto=null;root.classList.remove('in-dettaglio');root.querySelectorAll('.det').forEach(function(d){d.hidden=true;});window.scrollTo(0,scrollY0);}
function indietro(){if(pushed){pushed=false;try{history.back();return;}catch(err){}}chiudi();}
window.addEventListener('popstate',function(){pushed=false;chiudi();});
root.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('it')){e.preventDefault();apri(e.target.getAttribute('data-det'));}if(e.key==='Escape'&&aperto)indietro();});
root.addEventListener('click',function(e){var chip=e.target.closest('.chip[data-tab]');if(chip){root.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-selected',c===chip?'true':'false')});chip.scrollIntoView({block:'nearest',inline:'center'});mostra(chip.getAttribute('data-tab'));return;}
var riga=e.target.closest('.it[data-det]');if(riga){apri(riga.getAttribute('data-det'));return;}
if(e.target.closest('[data-back]')){indietro();return;}
if(e.target.closest('[data-top]')){if(aperto){indietro();}else window.scrollTo({top:0,behavior:'smooth'});return;}
if(e.target.closest('[data-lang-next]')&&lingueOrd.length>1){var i=lingueOrd.indexOf(attuale);lingua(lingueOrd[(i+1)%lingueOrd.length]);}});
var src=document.getElementById('m-i18n');var I18N=null;try{I18N=src?JSON.parse(src.textContent):null;}catch(err){}
function lingua(l){if(!I18N||!I18N[l])return;attuale=l;var base=I18N[Object.keys(I18N)[0]];var t=I18N[l];root.querySelectorAll('[data-t]').forEach(function(el){var k=el.getAttribute('data-t');el.textContent=t[k]||base[k]||'';});root.querySelectorAll('.pm-lang span').forEach(function(s){s.textContent=l.toUpperCase();});try{localStorage.setItem('denqr-menu-lang',l);}catch(err){}root.setAttribute('dir',l==='ar'?'rtl':'ltr');}
if(I18N&&!${opts.anteprima ? 'true' : 'false'}){var pref=null;try{pref=localStorage.getItem('denqr-menu-lang');}catch(err){}var nav=(navigator.language||'').slice(0,2).toLowerCase();var ip=${JSON.stringify(/^[a-z]{2}$/.test(opts.linguaIp ?? '') ? opts.linguaIp : '')};var scelta=(pref&&I18N[pref])?pref:(ip&&I18N[ip])?ip:(I18N[nav]?nav:null);if(scelta&&scelta!==Object.keys(I18N)[0])lingua(scelta);}})();`;

  return {
    title: d.venue,
    description: d.description || `Menu di ${d.venue}`,
    background: P.bg,
    themeColor: P.top,
    css,
    body,
    script,
    image: banner || logo || undefined,
  };
}

/**
 * Il menu come lo vede chi sceglie la lingua `lingua`: i testi (descrizione,
 * sezioni, piatti) sono sostituiti dalla traduzione e l'originale diventa a
 * sua volta una lingua scelta, così il selettore del menu resta coerente.
 * Serve all'anteprima del builder; la pagina pubblica cambia lingua da sola.
 * Senza traduzione per quella lingua, o se è la lingua del menu, torna `d`.
 */
export function menuInLingua(d: MenuPageData, lingua: string | undefined): MenuPageData {
  const base = d.language ?? 'it';
  const t = lingua && lingua !== base ? d.translations?.[lingua] : undefined;
  if (!lingua || !t) return d;

  const sk = (s: MenuSectionData, i: number) => s.id || `s${i}`;
  const ik = (it: MenuItemData, s: string, j: number) => it.id || `${s}-${j}`;

  const stileInfo = d.style ? MENU_STYLE_INFO[d.style as MenuStyle] : undefined;
  const titoloBase = d.heroTitle?.trim() || (stileInfo ? titoloPredefinito(stileInfo, testiMenu(d)) : '') || '';
  const originale: MenuTranslation = { description: d.description ?? '', heroTitle: titoloBase, heroSubtitle: d.heroSubtitle ?? '', sections: {}, items: {} };
  const sezioni = d.sections.map((s, i) => {
    const k = sk(s, i);
    originale.sections![k] = { name: s.name, note: s.note ?? '' };
    return {
      ...s,
      name: t.sections?.[k]?.name || s.name,
      note: t.sections?.[k]?.note || s.note,
      items: s.items.map((it, j) => {
        const ki = ik(it, k, j);
        originale.items![ki] = { name: it.name, description: it.description ?? '' };
        return { ...it, name: t.items?.[ki]?.name || it.name, description: t.items?.[ki]?.description || it.description };
      }),
    };
  });

  const { [lingua]: _scelta, ...altre } = d.translations ?? {};
  return {
    ...d,
    language: lingua,
    description: t.description || d.description,
    heroTitle: t.heroTitle || d.heroTitle,
    heroSubtitle: t.heroSubtitle || d.heroSubtitle,
    sections: sezioni,
    translations: { ...altre, [base]: originale },
  };
}
