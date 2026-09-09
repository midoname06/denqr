import { BRAND_LOGOS } from '@/mock/brandLogos';

/**
 * Le reti proponibili nella pagina-link.
 *
 * `logo` viene dai badge ufficiali già presenti nel progetto (Simple Icons).
 * LinkedIn non c'è: Simple Icons l'ha ritirata per ragioni di marchio, quindi
 * il suo badge si disegna a parte col glifo di lucide sul blu ufficiale.
 */
export interface Rete {
  id: string;
  label: string;
  /** Testo predefinito del pulsante. */
  etichetta: string;
  /** Colore del marchio, usato come colore iniziale del pulsante. */
  colore: string;
  placeholder: string;
  logo: string | null;
}

const logo = (id: string) => BRAND_LOGOS.find((b) => b.id === id)?.src ?? null;
const colore = (id: string, fallback: string) =>
  BRAND_LOGOS.find((b) => b.id === id)?.hex ?? fallback;

export const RETI: Rete[] = [
  { id: 'facebook', label: 'Facebook', etichetta: 'Seguici su Facebook', colore: colore('facebook', '#0866FF'), placeholder: 'https://facebook.com/…', logo: logo('facebook') },
  { id: 'instagram', label: 'Instagram', etichetta: 'Seguici su Instagram', colore: colore('instagram', '#FF0069'), placeholder: 'https://instagram.com/…', logo: logo('instagram') },
  { id: 'x', label: 'X', etichetta: 'Seguici su X', colore: colore('x', '#000000'), placeholder: 'https://x.com/…', logo: logo('x') },
  { id: 'linkedin', label: 'LinkedIn', etichetta: 'Connettiti su LinkedIn', colore: '#0A66C2', placeholder: 'https://linkedin.com/in/…', logo: null },
  { id: 'youtube', label: 'YouTube', etichetta: 'Guarda su YouTube', colore: colore('youtube', '#FF0000'), placeholder: 'https://youtube.com/@…', logo: logo('youtube') },
  { id: 'tiktok', label: 'TikTok', etichetta: 'Seguici su TikTok', colore: colore('tiktok', '#000000'), placeholder: 'https://tiktok.com/@…', logo: logo('tiktok') },
  { id: 'whatsapp', label: 'WhatsApp', etichetta: 'Scrivici su WhatsApp', colore: colore('whatsapp', '#25D366'), placeholder: 'https://wa.me/39…', logo: logo('whatsapp') },
  { id: 'telegram', label: 'Telegram', etichetta: 'Unisciti su Telegram', colore: colore('telegram', '#26A5E4'), placeholder: 'https://t.me/…', logo: logo('telegram') },
  { id: 'pinterest', label: 'Pinterest', etichetta: 'Seguici su Pinterest', colore: colore('pinterest', '#BD081C'), placeholder: 'https://pinterest.com/…', logo: logo('pinterest') },
  { id: 'snapchat', label: 'Snapchat', etichetta: 'Aggiungici su Snapchat', colore: colore('snapchat', '#FFFC00'), placeholder: 'https://snapchat.com/add/…', logo: logo('snapchat') },
  { id: 'threads', label: 'Threads', etichetta: 'Seguici su Threads', colore: colore('threads', '#000000'), placeholder: 'https://threads.net/@…', logo: logo('threads') },
  { id: 'reddit', label: 'Reddit', etichetta: 'Seguici su Reddit', colore: colore('reddit', '#FF4500'), placeholder: 'https://reddit.com/r/…', logo: logo('reddit') },
  { id: 'twitch', label: 'Twitch', etichetta: 'Guardaci su Twitch', colore: colore('twitch', '#9146FF'), placeholder: 'https://twitch.tv/…', logo: logo('twitch') },
  { id: 'discord', label: 'Discord', etichetta: 'Entra nel Discord', colore: colore('discord', '#5865F2'), placeholder: 'https://discord.gg/…', logo: logo('discord') },
  { id: 'spotify', label: 'Spotify', etichetta: 'Ascolta su Spotify', colore: colore('spotify', '#1DB954'), placeholder: 'https://open.spotify.com/…', logo: logo('spotify') },
  { id: 'wechat', label: 'WeChat', etichetta: 'Trovaci su WeChat', colore: colore('wechat', '#07C160'), placeholder: 'https://…', logo: logo('wechat') },
  { id: 'yelp', label: 'Yelp', etichetta: 'Recensiscici su Yelp', colore: colore('yelp', '#FF1A1A'), placeholder: 'https://yelp.com/biz/…', logo: logo('yelp') },
  { id: 'googlemaps', label: 'Mappa', etichetta: 'Vieni a trovarci', colore: colore('googlemaps', '#1A73E8'), placeholder: 'https://maps.app.goo.gl/…', logo: logo('googlemaps') },
  { id: 'appstore', label: 'App Store', etichetta: 'Scarica su App Store', colore: colore('appstore', '#0D96F6'), placeholder: 'https://apps.apple.com/…', logo: logo('appstore') },
  { id: 'googleplay', label: 'Google Play', etichetta: 'Scarica su Google Play', colore: colore('googleplay', '#01875F'), placeholder: 'https://play.google.com/…', logo: logo('googleplay') },
  { id: 'gmail', label: 'Email', etichetta: 'Scrivici una email', colore: colore('gmail', '#EA4335'), placeholder: 'mailto:nome@esempio.it', logo: logo('gmail') },
  { id: 'link', label: 'Link libero', etichetta: 'Visita il sito', colore: '#0C1B29', placeholder: 'https://www.esempio.it', logo: null },
];

export const RETE_DI = new Map(RETI.map((r) => [r.id, r]));
