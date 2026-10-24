'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Check,
  ChevronRight,
  Frame,
  Grid2x2,
  Image as ImageIcon,
  LayoutGrid,
  Palette,
  ScanEye,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { EyeStyle, FrameStyle, PatternStyle, QrDesign } from '@/types/qr';
import { Input, Select } from '@/components/ui/Field';
import { FileDrop } from '@/components/ui/FileDrop';
import { Checkbox } from '@/components/ui/RadioCard';
import { BRAND_LOGOS } from '@/mock/brandLogos';
import { QrPreview } from './QrPreview';
import { cn } from '@/utils/cn';
import { frameBox, renderEyeSvg } from '@qrv/core';
import { TabsPersonalizza } from './TabsPersonalizza';
import { buildMatrix } from '@/services/qrService';
import { useT } from '@/i18n/Traduzioni';

/** Payload fisso per le anteprime delle opzioni: conta solo la forma, non il contenuto. */
const SAMPLE_PAYLOAD = 'denqr';

/* -------------------------------------------------------------------------
   Pannello "PERSONALIZZA IL TUO QR CODE".
   Nei mockup è una lista di righe con icona colorata, etichetta e chevron:
   Colori · Logo · Forma · Occhi · Cornice · Aggiungi CTA.
   Ogni riga apre il proprio pannello di controlli.
   ------------------------------------------------------------------------- */

type PanelId = 'colors' | 'logo' | 'pattern' | 'eyes' | 'frame' | 'templates';

/**
 * Legge il file del logo e lo riduce a 320 px su canvas: un data-URI piccolo
 * che sta comodo nel design salvato e nell'SVG esportato.
 */
function logoInDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 320;
      const scala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scala));
      canvas.height = Math.max(1, Math.round(img.height * scala));
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Immagine non leggibile'));
    };
    img.src = url;
  });
}

/** Logo ufficiale di un marchio, per i modelli pronti. */
function logoDi(id: string): string | null {
  return BRAND_LOGOS.find((b) => b.id === id)?.src ?? null;
}

/**
 * Combinazioni pronte: applicano in un colpo forma, occhi, colori, logo e
 * cornice. Sono nostre, costruite sul renderer reale come tutto il resto —
 * non sono immagini: la miniatura è già il codice che otterrai.
 *
 * Sono quasi tutte a cornice piena e colorata perché è quello che le rende
 * leggibili in griglia: una miniatura di soli moduli neri, a 90px, diventa
 * una macchia grigia indistinguibile dalle altre.
 */
const TEMPLATES: { id: string; label: string; design: Partial<QrDesign> }[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#C13584', gradient: '#F77737', gradientDirection: 'linear', eyeColor: '#833AB4', logo: logoDi('instagram'), frame: 'card', frameColor: '#C13584', frameGradient: null, frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    design: { pattern: 'square', eyeStyle: 'rounded-lg-square', foreground: '#111111', gradient: null, eyeColor: '#25F4EE', logo: logoDi('tiktok'), frame: 'top', frameColor: '#111111', frameGradient: null, frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'facebook',
    label: 'Facebook',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#0866FF', gradient: null, eyeColor: null, logo: logoDi('facebook'), frame: 'card', frameColor: '#0866FF', frameGradient: null, frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'youtube',
    label: 'YouTube',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#FF0000', gradient: null, eyeColor: '#111111', logo: logoDi('youtube'), frame: 'card', frameColor: '#FF0000', frameGradient: null, frameText: 'GUARDA', frameSecondary: null },
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#128C7E', gradient: '#25D366', gradientDirection: 'linear', eyeColor: null, logo: logoDi('whatsapp'), frame: 'card', frameColor: '#25D366', frameGradient: null, frameText: 'SCRIVICI', frameSecondary: null },
  },
  {
    id: 'spotify',
    label: 'Spotify',
    design: { pattern: 'pixel', eyeStyle: 'rounded', foreground: '#191414', gradient: null, eyeColor: '#1DB954', logo: logoDi('spotify'), frame: 'card', frameColor: '#191414', frameGradient: null, frameText: 'PLAYLIST', frameSecondary: null },
  },
  {
    id: 'telegram',
    label: 'Telegram',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg-dot', foreground: '#26A5E4', gradient: null, eyeColor: null, logo: logoDi('telegram'), frame: 'card', frameColor: '#26A5E4', frameGradient: null, frameText: 'UNISCITI', frameSecondary: null },
  },
  {
    id: 'x',
    label: 'X',
    design: { pattern: 'square', eyeStyle: 'square-dot', foreground: '#000000', gradient: null, eyeColor: null, logo: logoDi('x'), frame: 'card', frameColor: '#000000', frameGradient: null, frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    design: { pattern: 'dots', eyeStyle: 'circle-square', foreground: '#BD081C', gradient: null, eyeColor: null, logo: logoDi('pinterest'), frame: 'card', frameColor: '#BD081C', frameGradient: null, frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'discord',
    label: 'Discord',
    design: { pattern: 'floral', eyeStyle: 'leaf', foreground: '#5865F2', gradient: null, eyeColor: null, logo: logoDi('discord'), frame: 'card', frameColor: '#5865F2', frameGradient: null, frameText: 'ENTRA', frameSecondary: null },
  },
  {
    id: 'twitch',
    label: 'Twitch',
    design: { pattern: 'bars', eyeStyle: 'rounded-lg', foreground: '#9146FF', gradient: null, eyeColor: null, logo: logoDi('twitch'), frame: 'card', frameColor: '#9146FF', frameGradient: null, frameText: 'LIVE', frameSecondary: null },
  },
  {
    id: 'reddit',
    label: 'Reddit',
    design: { pattern: 'diamond', eyeStyle: 'star', foreground: '#FF4500', gradient: null, eyeColor: '#111111', logo: logoDi('reddit'), frame: 'card', frameColor: '#FF4500', frameGradient: null, frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'email',
    label: 'Email',
    design: { pattern: 'square', eyeStyle: 'rounded', foreground: '#EA4335', gradient: null, eyeColor: null, logo: logoDi('gmail'), frame: 'card', frameColor: '#EA4335', frameGradient: null, frameText: 'SCRIVICI', frameSecondary: null },
  },
  {
    id: 'mappa',
    label: 'Mappa',
    design: { pattern: 'classy', eyeStyle: 'drop', foreground: '#1A73E8', gradient: null, eyeColor: '#EA4335', logo: logoDi('googlemaps'), frame: 'card', frameColor: '#1A73E8', frameGradient: null, frameText: 'TROVACI', frameSecondary: null },
  },
  {
    id: 'app-store',
    label: 'App Store',
    design: { pattern: 'maze', eyeStyle: 'rounded', foreground: '#0D96F6', gradient: null, eyeColor: null, logo: logoDi('appstore'), frame: 'card', frameColor: '#0D96F6', frameGradient: null, frameText: 'SCARICA', frameSecondary: null },
  },
  {
    id: 'google-play',
    label: 'Google Play',
    design: { pattern: 'pixel', eyeStyle: 'rounded-lg', foreground: '#01875F', gradient: null, eyeColor: null, logo: logoDi('googleplay'), frame: 'card', frameColor: '#01875F', frameGradient: null, frameText: 'SCARICA', frameSecondary: null },
  },
  {
    id: 'paypal',
    label: 'PayPal',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#003087', gradient: '#009CDE', gradientDirection: 'linear', eyeColor: null, logo: logoDi('paypal'), frame: 'card', frameColor: '#003087', frameGradient: null, frameText: 'PAGA', frameSecondary: null },
  },
  {
    id: 'yelp',
    label: 'Recensioni',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#FF1A1A', gradient: null, eyeColor: null, logo: logoDi('yelp'), frame: 'card', frameColor: '#FF1A1A', frameGradient: null, frameText: 'RECENSISCI', frameSecondary: null },
  },
  {
    id: 'notte',
    label: 'Notte',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#0C1B29', gradient: null, eyeColor: '#3D5DF9', logo: null, frame: 'card', frameColor: '#3D5DF9', frameGradient: null, frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'tramonto',
    label: 'Tramonto',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#FD292C', gradient: '#FDB312', gradientDirection: 'linear', eyeColor: null, logo: null, frame: 'card', frameColor: '#FD292C', frameGradient: null, frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'foresta',
    label: 'Foresta',
    design: { pattern: 'floral', eyeStyle: 'leaf', foreground: '#15803D', gradient: null, eyeColor: null, logo: null, frame: 'outline-bottom', frameColor: '#15803D', frameGradient: null, frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'solare',
    label: 'Solare',
    design: { pattern: 'bars', eyeStyle: 'rounded-lg', foreground: '#0C1B29', gradient: null, eyeColor: '#FDB312', logo: null, frame: 'card', frameColor: '#FDB312', frameGradient: null, frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'neon',
    label: 'Neon',
    design: { pattern: 'stars', eyeStyle: 'dotted', foreground: '#7C3AED', gradient: '#E1306C', gradientDirection: 'radial', eyeColor: null, logo: null, frame: 'card', frameColor: '#7C3AED', frameGradient: null, frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'stile-aurora',
    label: 'Aurora',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#3439CE', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#3121DB', frameGradient: '#2368FF', frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'stile-noir-gold',
    label: 'Noir Gold',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#151515', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#111111', frameGradient: '#C99B35', frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'stile-insta-pop',
    label: 'Insta Pop',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#BB18BD', gradient: null, eyeColor: null, logo: logoDi('instagram'), frame: 'card', frameColor: '#E62D9B', frameGradient: '#FF9C37', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'stile-linkedin-clean',
    label: 'LinkedIn Clean',
    design: { pattern: 'square', eyeStyle: 'rounded', foreground: '#0864C0', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#E9F3FF', frameGradient: '#0968C9', frameText: 'CONNETTITI', frameSecondary: null },
  },
  {
    id: 'stile-whatsapp-wave',
    label: 'WhatsApp Wave',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#078B4B', gradient: null, eyeColor: null, logo: logoDi('whatsapp'), frame: 'card', frameColor: '#15C968', frameGradient: '#006D49', frameText: 'SCRIVICI', frameSecondary: null },
  },
  {
    id: 'stile-youtube-red',
    label: 'YouTube Red',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#E00019', gradient: null, eyeColor: null, logo: logoDi('youtube'), frame: 'card', frameColor: '#EE101E', frameGradient: '#AD0017', frameText: 'GUARDA', frameSecondary: null },
  },
  {
    id: 'stile-instagram-sunset',
    label: 'Sunset',
    design: { pattern: 'dots', eyeStyle: 'circle-square', foreground: '#CE27AE', gradient: null, eyeColor: null, logo: logoDi('instagram'), frame: 'card', frameColor: '#FF793C', frameGradient: '#A300EB', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'stile-emerald-chat',
    label: 'Emerald',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#008849', gradient: null, eyeColor: null, logo: logoDi('whatsapp'), frame: 'card', frameColor: '#09BA66', frameGradient: '#004B38', frameText: 'SCRIVICI', frameSecondary: null },
  },
  {
    id: 'stile-tiktok-neon',
    label: 'Neon Night',
    design: { pattern: 'square', eyeStyle: 'rounded-lg-square', foreground: '#141414', gradient: null, eyeColor: null, logo: logoDi('tiktok'), frame: 'card', frameColor: '#10121E', frameGradient: '#F72275', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'stile-ocean-web',
    label: 'Ocean',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#005DC3', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#003EAE', frameGradient: '#19B4FA', frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'stile-red-play',
    label: 'Red Play',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#DF0711', gradient: null, eyeColor: null, logo: logoDi('youtube'), frame: 'card', frameColor: '#DC0012', frameGradient: '#FF4935', frameText: 'GUARDA', frameSecondary: null },
  },
  {
    id: 'stile-violet-map',
    label: 'Violet Maps',
    design: { pattern: 'rounded', eyeStyle: 'drop', foreground: '#6520CB', gradient: null, eyeColor: null, logo: logoDi('googlemaps'), frame: 'card', frameColor: '#5420BF', frameGradient: '#C84DFF', frameText: 'TROVACI', frameSecondary: null },
  },
  {
    id: 'stile-luxury',
    label: 'Luxury',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#161616', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#151515', frameGradient: '#C5A15A', frameText: 'SCANSIONA', frameSecondary: null },
  },
  {
    id: 'stile-pastel-social',
    label: 'Pastel Social',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#6331DD', gradient: null, eyeColor: null, logo: logoDi('instagram'), frame: 'card', frameColor: '#F0EDFF', frameGradient: '#FF87B3', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'stile-eco-green',
    label: 'Eco Green',
    design: { pattern: 'floral', eyeStyle: 'leaf', foreground: '#118447', gradient: null, eyeColor: null, logo: logoDi('whatsapp'), frame: 'card', frameColor: '#EAFFED', frameGradient: '#57D45D', frameText: 'SCRIVICI', frameSecondary: null },
  },
  {
    id: 'stile-cyber',
    label: 'Cyber',
    design: { pattern: 'square', eyeStyle: 'rounded-lg-square', foreground: '#111820', gradient: null, eyeColor: null, logo: logoDi('tiktok'), frame: 'card', frameColor: '#071427', frameGradient: '#04D9EE', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'stile-corporate',
    label: 'Corporate',
    design: { pattern: 'square', eyeStyle: 'rounded', foreground: '#075D9F', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#EAF5FF', frameGradient: '#1688DD', frameText: 'CONNETTITI', frameSecondary: null },
  },
  {
    id: 'stile-orange-video',
    label: 'Orange Video',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#F01C25', gradient: null, eyeColor: null, logo: logoDi('youtube'), frame: 'card', frameColor: '#FF7D23', frameGradient: '#E9002D', frameText: 'GUARDA', frameSecondary: null },
  },
  {
    id: 'cornice-bistro-bordeaux',
    label: 'Bistro Bordeaux',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#790B20', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#790B20', frameGradient: null, frameText: 'MENU', frameSecondary: null },
  },
  {
    id: 'cornice-botanical-menu',
    label: 'Botanical Menu',
    design: { pattern: 'floral', eyeStyle: 'leaf', foreground: '#12462E', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#103D2C', frameGradient: null, frameText: 'IL NOSTRO MENU', frameSecondary: null },
  },
  {
    id: 'cornice-coffee-cream',
    label: 'Coffee Cream',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#5B321F', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#E8C7A4', frameGradient: null, frameText: 'SCOPRI IL MENU', frameSecondary: null },
  },
  {
    id: 'cornice-luxury-dining',
    label: 'Luxury Dining',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#111111', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#101011', frameGradient: '#D8AD59', frameText: 'RISTORANTE', frameSecondary: null },
  },
  {
    id: 'cornice-organic-table',
    label: 'Organic Table',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#164C37', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#F3F1E8', frameGradient: null, frameText: 'MENU', frameSecondary: null },
  },
  {
    id: 'cornice-pizza-night',
    label: 'Pizza Night',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#933C15', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#EF792A', frameGradient: '#FFB454', frameText: 'ORDINA QUI', frameSecondary: null },
  },
  {
    id: 'cornice-business-navy',
    label: 'Business Navy',
    design: { pattern: 'square', eyeStyle: 'rounded', foreground: '#112A46', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#0C2038', frameGradient: '#2EB4FA', frameText: 'BUSINESS', frameSecondary: null },
  },
  {
    id: 'cornice-contact-blue',
    label: 'Contact Blue',
    design: { pattern: 'square', eyeStyle: 'rounded-lg', foreground: '#1253A3', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#EAF3FF', frameGradient: null, frameText: 'CONTATTACI', frameSecondary: null },
  },
  {
    id: 'cornice-instagram-pop',
    label: 'Instagram Pop',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#7528D4', gradient: null, eyeColor: null, logo: logoDi('instagram'), frame: 'card', frameColor: '#7629DF', frameGradient: '#FF5B9E', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'cornice-facebook-flow',
    label: 'Facebook Flow',
    design: { pattern: 'rounded', eyeStyle: 'rounded-lg', foreground: '#0B58B4', gradient: null, eyeColor: null, logo: logoDi('facebook'), frame: 'card', frameColor: '#0865D8', frameGradient: '#69C7FF', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'cornice-tiktok-neon',
    label: 'TikTok Neon',
    design: { pattern: 'square', eyeStyle: 'rounded-lg-square', foreground: '#15151A', gradient: null, eyeColor: null, logo: logoDi('tiktok'), frame: 'card', frameColor: '#101018', frameGradient: '#00E6E7', frameText: 'SEGUICI', frameSecondary: null },
  },
  {
    id: 'cornice-whatsapp-green',
    label: 'WhatsApp Green',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#066A45', gradient: null, eyeColor: null, logo: logoDi('whatsapp'), frame: 'card', frameColor: '#087E51', frameGradient: '#27E69C', frameText: 'SCRIVICI', frameSecondary: null },
  },
  {
    id: 'cornice-wifi-blue',
    label: 'Wi-Fi Blue',
    design: { pattern: 'rounded', eyeStyle: 'rounded', foreground: '#064A9B', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#0752A6', frameGradient: '#2BC6F9', frameText: 'WI-FI GRATIS', frameSecondary: null },
  },
  {
    id: 'cornice-review-stars',
    label: 'Review Stars',
    design: { pattern: 'dots', eyeStyle: 'circle', foreground: '#2158B5', gradient: null, eyeColor: null, logo: null, frame: 'outline-bottom', frameColor: '#2158B5', frameGradient: null, frameText: 'RECENSISCI', frameSecondary: '#FFAD21' },
  },
  {
    id: 'cornice-table-reservation',
    label: 'Prenota un tavolo',
    design: { pattern: 'classy', eyeStyle: 'rounded-dot', foreground: '#153B32', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#0C2D26', frameGradient: null, frameText: 'PRENOTA', frameSecondary: null },
  },
  {
    id: 'cornice-find-us',
    label: 'Find Us',
    design: { pattern: 'rounded', eyeStyle: 'drop', foreground: '#BC1B2A', gradient: null, eyeColor: null, logo: logoDi('googlemaps'), frame: 'card', frameColor: '#C8192A', frameGradient: null, frameText: 'DOVE SIAMO', frameSecondary: null },
  },
  {
    id: 'cornice-website-premium',
    label: 'Website Premium',
    design: { pattern: 'square', eyeStyle: 'rounded', foreground: '#182855', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#1C2854', frameGradient: null, frameText: 'VISITA IL SITO', frameSecondary: null },
  },
  {
    id: 'cornice-special-offers',
    label: 'Special Offers',
    design: { pattern: 'square', eyeStyle: 'rounded-lg', foreground: '#151515', gradient: null, eyeColor: null, logo: null, frame: 'card', frameColor: '#171717', frameGradient: '#FFC344', frameText: 'OFFERTE', frameSecondary: null },
  },
];

/** Design neutro applicato dalla casella "×" della griglia modelli. */
const NESSUN_MODELLO: Partial<QrDesign> = {
  pattern: 'square',
  eyeStyle: 'square',
  foreground: '#0C1B29',
  gradient: null,
  eyeColor: null,
  logo: null,
  frame: 'none',
  frameGradient: null,
  frameSecondary: null,
};

/** Ordine ed etichette dei tab come nel mockup "Personalizza". */
/** Sezione "Testo della cornice" nella scheda Colori. */
const ID_TESTO_CORNICE = 'personalizza-testo-cornice';

/**
 * Apre una scheda del personalizzatore da fuori (es. "Modifica testo" sotto
 * l'anteprima): `window.dispatchEvent(new CustomEvent(APRI_PERSONALIZZA, { detail: 'colors' }))`.
 */
export const APRI_PERSONALIZZA = 'denqr:apri-personalizza';

const ROWS: {
  id: PanelId;
  label: string;
  icon: LucideIcon;
  color: string;
  /** Riga informativa mostrata sotto i tab. */
  hint: string;
}[] = [
  {
    id: 'pattern',
    label: 'Modello',
    icon: Grid2x2,
    color: '#7C3AED',
    hint: 'Scegli la forma dei moduli. Il resto del disegno (occhi, colori, logo, cornice) si personalizza dai tab qui accanto.',
  },
  {
    id: 'eyes',
    label: 'Occhi',
    icon: ScanEye,
    color: '#D946EF',
    hint: 'Gli occhi sono i tre quadrati agli angoli: sono quelli che lo scanner cerca per primi.',
  },
  {
    id: 'logo',
    label: 'Logo',
    icon: ImageIcon,
    color: '#22C55E',
    hint: 'Aggiungi il tuo logo al centro del codice. Resta leggibile grazie alla correzione d’errore.',
  },
  {
    id: 'colors',
    label: 'Colori',
    icon: Palette,
    color: '#3B82F6',
    hint: 'Usa i colori del tuo brand. Mantieni un buon contrasto con lo sfondo, o il codice non si legge.',
  },
  {
    id: 'frame',
    label: 'Cornice',
    icon: Frame,
    color: '#6366F1',
    hint: 'Una cornice con un invito all’azione aiuta le persone a capire che il codice va scansionato.',
  },
  {
    id: 'templates',
    label: 'Modelli',
    icon: LayoutGrid,
    color: '#0EA5E9',
    hint: 'Scegli un modello predefinito (opzionale): applica forma, occhi, colori, logo e cornice in un colpo solo. Puoi sempre ritoccarlo dopo.',
  },
];

const SWATCHES = [
  '#0C1B29',
  '#3D5DF9',
  '#22C55E',
  '#FD292C',
  '#7C3AED',
  '#FDB312',
  '#0EA5E9',
  '#E1306C',
];

const PATTERNS: { id: PatternStyle; label: string }[] = [
  { id: 'square', label: 'Standard' },
  { id: 'dots', label: 'Punti' },
  { id: 'stars', label: 'Stelle' },
  { id: 'rounded', label: 'Arrotondato' },
  { id: 'classy', label: 'Moderno' },
  { id: 'pixel', label: 'Pixel Rounded' },
  { id: 'bars', label: 'Linee' },
  { id: 'maze', label: 'Labirinto' },
  { id: 'floral', label: 'Floreale' },
  { id: 'diamond', label: 'Diamante' },
];

const EYES: { id: EyeStyle; label: string }[] = [
  { id: 'square', label: 'Quadrato' },
  { id: 'square-dot', label: 'Quadrato · punto' },
  { id: 'rounded', label: 'Arrotondato' },
  { id: 'rounded-dot', label: 'Arrotondato · punto' },
  { id: 'rounded-lg', label: 'Morbido' },
  { id: 'rounded-lg-dot', label: 'Morbido · punto' },
  { id: 'rounded-lg-square', label: 'Morbido · quadrato' },
  { id: 'circle', label: 'Cerchio' },
  { id: 'circle-square', label: 'Cerchio · quadrato' },
  { id: 'leaf', label: 'Foglia' },
  { id: 'leaf-mirror', label: 'Foglia speculare' },
  { id: 'leaf-dot', label: 'Foglia · punto' },
  { id: 'drop', label: 'Goccia' },
  { id: 'star', label: 'Stella' },
  { id: 'dotted', label: 'Puntinato' },
];

const FRAMES: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'Nessuna' },
  { id: 'scan', label: 'Mirino' },
  { id: 'bottom', label: 'Etichetta' },
  { id: 'top', label: 'Etichetta sopra' },
  { id: 'badge', label: 'Pill' },
  { id: 'bottom-arrow', label: 'Fumetto' },
  { id: 'ribbon', label: 'Nastro' },
  { id: 'outline', label: 'Bordo' },
  { id: 'outline-bottom', label: 'Bordo + testo' },
  { id: 'card', label: 'Card piena' },
  { id: 'card-top', label: 'Card, testo sopra' },
  { id: 'blob', label: 'Macchia' },
  { id: 'circle', label: 'Cerchio' },
  { id: 'circle-solid', label: 'Cerchio pieno' },
  { id: 'circle-ring', label: 'Anello' },
  { id: 'circle-dotted', label: 'Cerchio punteggiato' },
];

/**
 * Cornici che disegnano l'etichetta come elemento separato: solo per queste
 * ha senso un secondo colore, ed è per queste che nel riferimento compare il
 * campo colore in più.
 */
const CORNICI_A_DUE_COLORI = new Set<FrameStyle>([
  'scan',
  'bottom',
  'top',
  'badge',
  'bottom-arrow',
  'ribbon',
  'outline-bottom',
  'circle-ring',
  'circle-dotted',
]);

const FRAME_FONTS: QrDesign['frameFont'][] = [
  'Inter',
  'Arial',
  'Arial Black',
  'Courier New',
  'Georgia',
  'Impact',
  'Tahoma',
  'Times New Roman',
  'Verdana',
];

/**
 * "Modifica testo" sotto l'anteprima: apre la scheda Colori sulla sezione
 * della scritta della cornice. Solo quando c'è una cornice con testo.
 */
export function PulsanteTestoCornice({ design, className }: { design: QrDesign; className?: string }) {
  const tr = useT();
  if (design.frame === 'none' || !design.frameText.trim()) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(APRI_PERSONALIZZA, { detail: 'colors' }))}
      className={cn(
        'inline-flex items-center gap-2 rounded-pill bg-yellow-100 px-4 py-2 text-body font-semibold text-ink-deep transition-colors hover:bg-yellow-500 active:scale-[0.98]',
        className,
      )}
    >
      <Palette size={16} strokeWidth={2.2} aria-hidden />
      {tr("Modifica colore e grandezza del testo")}
    </button>
  );
}

export function QrCustomizer({
  design,
  onChange,
  layout = 'list',
  title,
  className,
}: {
  design: QrDesign;
  onChange: (patch: Partial<QrDesign>) => void;
  /**
   * Titolo alternativo (la home dei mockup lo usa in minuscolo).
   * `null` lo toglie del tutto: serve a chi ha già un'intestazione propria
   * sopra al pannello — altrimenti il titolo comparirebbe due volte.
   */
  title?: string | null;
  /**
   * `list` = colonna stretta del builder a 3 colonne (accordion verticale).
   * `grid` = card larga sotto il builder a 2 colonne (mockup TikTok/vCard).
   * `tabs` = barra orizzontale + un solo pannello visibile (sezione a piena
   * larghezza sotto form+anteprima, come "PASSO 2" di QR Code Tiger).
   */
  layout?: 'list' | 'grid' | 'tabs';
  className?: string;
}) {
  const tr = useT();
  const [open, setOpen] = useState<PanelId | null>(null);
  const [active, setActive] = useState<PanelId>('pattern');

  /* Richiesta da fuori di aprire una scheda: la si apre e, se è quella dei
     colori con la cornice, si porta in vista la sezione del testo. */
  useEffect(() => {
    const apri = (e: Event) => {
      const id = (e as CustomEvent<PanelId>).detail;
      if (!ROWS.some((r) => r.id === id)) return;
      setActive(id);
      setOpen(id);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = document.getElementById(id === 'colors' ? ID_TESTO_CORNICE : '') ?? null;
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }),
      );
    };
    window.addEventListener(APRI_PERSONALIZZA, apri);
    return () => window.removeEventListener(APRI_PERSONALIZZA, apri);
  }, []);
  if (layout === 'tabs') {
    const rigaAttiva = ROWS.find((r) => r.id === active);
    const vociTab = ROWS.map((r) => ({ id: r.id, label: r.label, icon: r.icon }));
    return (
      <div className={className}>
        {/* Intestazione del passo: icona oro, titolo grande e, come
            sottotitolo, la spiegazione del tab aperto. */}
        <header className="flex items-start gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- icona statica, dimensioni note */}
          <img
            src="/home/personalizza/personalizza.webp"
            width={128}
            height={128}
            alt=""
            aria-hidden
            decoding="async"
            className="size-[60px] shrink-0 object-contain drop-shadow-[0_6px_8px_rgba(14,15,12,0.12)]"
          />
          <div className="min-w-0">
            {title !== null && (
              <h3 className="text-[24px] leading-tight font-extrabold tracking-[-0.01em] text-ink md:text-[26px]">
                {tr(title) ?? tr("Personalizza il tuo QR Code")}
              </h3>
            )}
            <p className="mt-1 max-w-[70ch] text-body leading-snug text-ink-muted">{tr(rigaAttiva?.hint)}</p>
          </div>
        </header>

        <div className="mt-6">
          <TabsPersonalizza voci={vociTab} attivo={active} onScegli={(id) => setActive(id as PanelId)} />
        </div>

        <div className="mt-6">
          <Panel id={active} design={design} onChange={onChange} />
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {title !== null && (
        <h3
          className={cn(
            'mb-4 text-body-lg font-bold tracking-[0.02em] text-ink',
            !title && 'uppercase',
          )}
        >
          {tr(title) ?? tr("Personalizza il tuo QR Code")}
        </h3>
      )}

      <ul
        className={cn(
          layout === 'list'
            ? 'divide-y divide-line'
            : 'grid gap-x-8 md:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {ROWS.map((row) => {
          const isOpen = open === row.id;
          return (
            <li key={row.id} className={cn(layout === 'grid' && 'border-b border-line')}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : row.id)}
                className="flex w-full items-center gap-3 py-3.5 text-left transition-colors hover:text-indigo-500"
              >
                <row.icon size={18} color={row.color} strokeWidth={1.9} aria-hidden />
                <span className="flex-1 text-body font-medium text-ink">
                  {tr(row.label)}
                </span>
                <ChevronRight
                  size={16}
                  className={cn(
                    'text-ink-subtle transition-transform',
                    isOpen && 'rotate-90',
                  )}
                  aria-hidden
                />
              </button>

              {isOpen && (
                <div className="animate-fade-up pb-5">
                  <Panel id={row.id} design={design} onChange={onChange} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Panel({
  id,
  design,
  onChange,
}: {
  id: PanelId;
  design: QrDesign;
  onChange: (patch: Partial<QrDesign>) => void;
}) {
  const tr = useT();
  switch (id) {
    case 'colors': {
      const transparente = design.background === 'transparent';
      return (
        <div className="space-y-5">
          {/* Tinta unita o gradiente, come scelta esclusiva. */}
          <div className="flex flex-wrap items-center gap-5">
            <RadioLine
              label={tr("Colore pieno")}
              checked={!design.gradient}
              onSelect={() => onChange({ gradient: null })}
            />
            <RadioLine
              label={tr("Gradiente")}
              checked={Boolean(design.gradient)}
              onSelect={() => onChange({ gradient: design.gradient ?? '#3D5DF9' })}
            />
            <Checkbox
              checked={design.eyeColor !== null}
              onChange={(on) => onChange({ eyeColor: on ? design.foreground : null })}
              label={tr("Colore occhi personalizzato")}
            />
          </div>

          <SwatchRow
            label={design.gradient ? tr("Primo colore") : tr("Colore principale")}
            value={design.foreground}
            onChange={(foreground) => onChange({ foreground })}
          />

          {design.gradient && (
            <>
              <SwatchRow
                label={tr("Secondo colore")}
                value={design.gradient}
                onChange={(gradient) => onChange({ gradient })}
              />
              <OptionRow
                label={tr("Tipo di sfumatura")}
                options={[
                  { id: 'linear' as const, label: 'Lineare' },
                  { id: 'radial' as const, label: 'Radiale' },
                ]}
                value={design.gradientDirection}
                onChange={(gradientDirection) => onChange({ gradientDirection })}
              />
            </>
          )}

          {design.eyeColor !== null && (
            <SwatchRow
              label={tr("Colore degli occhi")}
              value={design.eyeColor}
              onChange={(eyeColor) => onChange({ eyeColor })}
            />
          )}

          <div className="rounded-input border border-line p-4">
            <SwatchRow
              label={tr("Sfondo")}
              value={transparente ? '#FFFFFF' : design.background}
              swatches={['#FFFFFF', '#FBFBFB', '#0C1B29', '#FFF6E0', '#EAEEFF']}
              onChange={(background) => onChange({ background })}
            />
            <Checkbox
              className="mt-3"
              checked={transparente}
              onChange={(on) => onChange({ background: on ? 'transparent' : '#FFFFFF' })}
              label={tr("Sfondo trasparente")}
            />
          </div>

          {/* Scritta della cornice: colore e grandezza. Ci si arriva anche dal
              pulsante "Modifica testo" sotto l'anteprima. */}
          {design.frame !== 'none' && (
            <div id={ID_TESTO_CORNICE} className="scroll-mt-28 space-y-4 rounded-input border border-line p-4">
              <p className="text-body font-semibold text-ink">{tr("Testo della cornice")}</p>
              <Checkbox
                checked={!design.frameTextColor}
                onChange={(on) => onChange({ frameTextColor: on ? null : '#FFFFFF' })}
                label={tr("Colore automatico")}
              />
              {design.frameTextColor && (
                <SwatchRow
                  label={tr("Colore del testo")}
                  value={design.frameTextColor}
                  swatches={['#FFFFFF', '#0C1B29', '#9FE870', '#FDB312', '#FD292C', '#3D5DF9']}
                  onChange={(frameTextColor) => onChange({ frameTextColor })}
                />
              )}
              <OptionRow
                label={tr("Grandezza del testo")}
                options={[
                  { id: '0.8' as const, label: 'Piccolo' },
                  { id: '1' as const, label: 'Normale' },
                  { id: '1.25' as const, label: 'Grande' },
                ]}
                value={(['0.8', '1', '1.25'] as const).find((v) => Number(v) === (design.frameTextSize ?? 1)) ?? '1'}
                onChange={(v) => onChange({ frameTextSize: Number(v) })}
              />
            </div>
          )}
        </div>
      );
    }

    case 'logo': {
      const brandAttivo = BRAND_LOGOS.find((b) => b.src === design.logo);
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <FileDrop
              compact
              className="flex-1"
              accept="image/png,image/jpeg"
              title={tr("Carica il tuo logo")}
              hint={tr("PNG o JPG, consigliati 300×300 px")}
              // Il logo viene letto e ridotto nel browser e finisce nel design
              // come data-URI: così compare nel codice, nei download e nel
              // QR salvato. Prima qui finiva solo il nome del file, e al
              // centro restava un quadrato vuoto.
              value={design.logo && !brandAttivo ? 'Il tuo logo' : null}
              onChange={(name) => {
                if (!name) onChange({ logo: null });
              }}
              onFile={(file) => {
                if (!file) return;
                void logoInDataUri(file).then((uri) => onChange({ logo: uri }));
              }}
            />
            {design.logo && (
              <button
                type="button"
                onClick={() => onChange({ logo: null })}
                className="rounded-input border border-line-strong px-3 py-2 text-label font-semibold text-ink-muted hover:border-ink-subtle"
              >
                {tr("Rimuovi logo")}
              </button>
            )}
          </div>

          <div>
            <p className="mb-3 text-label font-medium text-ink">
              {tr("Oppure usa uno dei loghi disponibili")}
            </p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-2.5">
              {BRAND_LOGOS.map((b) => {
                const attivo = design.logo === b.src;
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      title={tr(b.label)}
                      aria-label={tr(b.label)}
                      aria-pressed={attivo}
                      onClick={() => onChange({ logo: attivo ? null : b.src })}
                      className={cn(
                        'flex w-full items-center justify-center rounded-card border-2 bg-white p-2 transition-all',
                        attivo
                          ? 'border-yellow-500 bg-yellow-100/40'
                          : 'border-line hover:border-ink-subtle hover:shadow-card',
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- PNG incorporato, niente da ottimizzare */}
                      <img src={b.src} alt="" className="size-9 rounded-[8px]" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-label leading-snug text-ink-subtle">
              {tr("I marchi appartengono ai rispettivi proprietari: usali solo per i tuoi profili. LinkedIn e Amazon non sono in elenco perché non rilasciano un’icona utilizzabile — per quelli carica il file.")}
            </p>
          </div>
        </div>
      );
    }

    case 'pattern':
      return (
        <VisualOptionRow
          label={tr("Forma dei moduli")}
          options={PATTERNS}
          value={design.pattern}
          onChange={(pattern) => onChange({ pattern })}
          previewDesign={(pattern) => ({ ...design, pattern, logo: null, frame: 'none' })}
        />
      );

    case 'eyes':
      return (
        <IconOptionRow
          label={tr("Stile degli occhi")}
          options={EYES}
          value={design.eyeStyle}
          onChange={(eyeStyle) => onChange({ eyeStyle })}
          renderIcon={(eyeStyle) => <EyeGlyph eyeStyle={eyeStyle} />}
        />
      );

    case 'frame':
      return (
        <div className="space-y-5">
          <IconOptionRow
            label={tr("Tipo di cornice")}
            options={FRAMES}
            value={design.frame}
            onChange={(frame) => onChange({ frame })}
            renderIcon={(frame) => (
              <QrPreview
                payload={SAMPLE_PAYLOAD}
                design={{
                  ...design,
                  frame,
                  logo: null,
                  frameText: design.frameText || 'SCAN ME',
                }}
                size={64}
                /* `showBrackets={false}` forza `frame: 'none'` dentro
                   QrPreview: qui la cornice È il contenuto del riquadro,
                   quindi va lasciata disegnare. */
                showBrackets={frame !== 'none'}
              />
            )}
          />

          {/* Colore, testo e carattere stanno in un unico riquadro sotto la
              griglia: la griglia sceglie la forma, il riquadro raccoglie
              tutto quello che la riempie. */}
          <div className="space-y-3 rounded-input border border-line p-4">
            <div className="flex flex-wrap items-center gap-5">
              <RadioLine
                label={tr("Colore pieno")}
                checked={!design.frameGradient}
                onSelect={() => onChange({ frameGradient: null })}
              />
              <RadioLine
                label={tr("Gradiente")}
                checked={Boolean(design.frameGradient)}
                onSelect={() => onChange({ frameGradient: design.frameGradient ?? '#3D5DF9' })}
              />
            </div>

            <HexColorField
              value={design.frameColor}
              onChange={(frameColor) => onChange({ frameColor })}
            />
            {design.frameGradient && (
              <HexColorField
                value={design.frameGradient}
                onChange={(frameGradient) => onChange({ frameGradient })}
              />
            )}
            {/* Secondo colore: solo per le cornici che hanno un'etichetta
                disegnata a parte, dove serve davvero. */}
            {CORNICI_A_DUE_COLORI.has(design.frame) && (
              <HexColorField
                value={design.frameSecondary ?? design.frameColor}
                onChange={(frameSecondary) => onChange({ frameSecondary })}
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={tr("Testo cornice (limitato a 15 caratteri)")}
                value={design.frameText}
                maxLength={15}
                counter={`${design.frameText.length}/15`}
                onChange={(e) => onChange({ frameText: e.target.value })}
              />
              <Select
                label={tr("Carattere del testo del frame")}
                value={design.frameFont}
                onChange={(e) => onChange({ frameFont: e.target.value as QrDesign['frameFont'] })}
                options={FRAME_FONTS.map((f) => ({ value: f, label: f }))}
              />
            </div>
          </div>
        </div>
      );

    case 'templates': {
      /** Un modello è "attivo" se tutte le sue impostazioni sono quelle correnti. */
      const attivo = (t: Partial<QrDesign>) =>
        (Object.keys(t) as (keyof QrDesign)[]).every((k) => design[k] === t[k]);

      /* Le cornici con etichetta rendono il disegno più alto che largo: per
         riempire la casella allo stesso modo, la miniatura si dimensiona
         sull'altezza disponibile, non sulla larghezza. */
      const larghezzaMiniatura = (f: FrameStyle) =>
        f === 'none' || f === 'outline' || f === 'circle' ? 92 : 82;

      /* Il logo è centrato nella griglia di moduli (`logoBounds` nel core),
         non nel riquadro della miniatura: le cornici con etichetta solo sopra
         o solo sotto ("Top", "Card"...) aggiungono spazio da un lato solo, e
         quello spinge il codice — e il logo — verso il bordo opposto invece
         che al centro della casella. Si calcola qui lo scostamento con la
         stessa geometria del renderer (`frameBox`) e lo si compensa con un
         translateY sulla miniatura, così il logo torna visivamente centrato
         in ogni modello. */
      const nModuli = buildMatrix(SAMPLE_PAYLOAD).length;
      const total = nModuli + 2 * 2; // margine fisso delle miniature (vedi QrPreview: margin 2)

      return (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {/* Casella "nessun modello": riporta il codice al design neutro
              senza toccare quello che l'utente ha scelto negli altri tab
              (testo della cornice, correzione d'errore, sfondo). */}
          <button
            type="button"
            aria-label={tr("Nessun modello")}
            title={tr("Nessun modello")}
            onClick={() => onChange(NESSUN_MODELLO)}
            className="flex aspect-square items-center justify-center rounded-card border border-line bg-white text-ink-subtle transition-all hover:border-ink-subtle hover:text-ink"
          >
            <X size={22} strokeWidth={2.5} aria-hidden />
          </button>

          {TEMPLATES.map((m) => {
            /* Il testo della cornice del modello nella lingua del builder: SEGUICI → FOLLOW US. */
            const t = m.design.frameText ? { ...m, design: { ...m.design, frameText: tr(m.design.frameText) } } : m;
            const anteprima = { ...design, ...t.design } as QrDesign;
            const scelto = attivo(t.design);
            const box = frameBox(anteprima.frame, anteprima.frameText, total);
            /* Mai più alta della casella (~100px utili): le cornici con la
               scritta in alto ("Top") altrimenti uscivano dal bordo e la
               scritta restava tagliata. */
            const larghezza = Math.min(
              larghezzaMiniatura(anteprima.frame),
              (96 * (total + box.left + box.right)) / (total + box.top + box.bottom),
            );
            const scala = larghezza / (total + box.left + box.right);
            const scostamentoPx = ((box.bottom - box.top) / 2) * scala;
            /* In percentuale dell'altezza: su telefono la miniatura si
               restringe con la casella e lo scostamento la segue. */
            const scostamento = (scostamentoPx / ((total + box.top + box.bottom) * scala)) * 100;
            /* Rapporto altezza/larghezza della miniatura, per farla stare nella casella anche in altezza. */
            const rapporto = (total + box.top + box.bottom) / (total + box.left + box.right);
            return (
              <button
                key={t.id}
                type="button"
                aria-label={tr(t.label)}
                aria-pressed={scelto}
                title={tr(t.label)}
                onClick={() => onChange(t.design)}
                className={cn(
                  'relative flex aspect-square items-center justify-center overflow-hidden rounded-card border-2 bg-white p-1.5 transition-all [container-type:size] hover:shadow-card',
                  scelto
                    ? 'border-yellow-500 bg-yellow-100/40'
                    : 'border-line hover:border-ink-subtle',
                )}
              >
                {/* La casella è un container (`cqw`/`cqh`): la miniatura non supera
                    mai la sua larghezza né la sua altezza, anche su telefono e con le
                    scritte lunghe delle altre lingue (ENCUÉNTRANOS). */}
                <div
                  className="[&_figure>div]:!w-[var(--larghezza)]"
                  style={{
                    transform: `translateY(${scostamento}%)`,
                    ['--larghezza' as string]: `min(${larghezza}px, 92cqw, ${(92 / rapporto).toFixed(2)}cqh)`,
                  }}
                >
                  <QrPreview
                    payload={SAMPLE_PAYLOAD}
                    design={anteprima}
                    size={larghezza}
                    showBrackets={anteprima.frame !== 'none'}
                  />
                </div>
                {scelto && <BadgeScelto />}
              </button>
            );
          })}
        </div>
      );
    }
  }
}

function SwatchRow({
  label,
  value,
  swatches = SWATCHES,
  onChange,
}: {
  label: string;
  value: string;
  swatches?: string[];
  onChange: (color: string) => void;
}) {
  const tr = useT();
  return (
    <div>
      <p className="mb-2 text-label font-medium text-ink">{tr(label)}</p>
      <div className="flex flex-wrap items-center gap-2">
        {swatches.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={tr('Colore {c}', { c })}
            aria-pressed={value.toLowerCase() === c.toLowerCase()}
            onClick={() => onChange(c)}
            className={cn(
              'size-8 rounded-input border transition-transform',
              value.toLowerCase() === c.toLowerCase()
                ? 'scale-110 border-ink'
                : 'border-line-strong hover:scale-105',
            )}
            style={{ backgroundColor: c }}
          />
        ))}
        <label className="flex cursor-pointer items-center gap-2 rounded-pill border border-line-strong px-3 py-1.5 text-label font-medium text-ink">
          <span
            className="size-4 rounded-pill"
            style={{
              background:
                'conic-gradient(#FD292C,#FDB312,#22C55E,#3D5DF9,#7C3AED,#FD292C)',
            }}
            aria-hidden
          />
          {tr("Personalizza")}
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );
}

function OptionRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const tr = useT();
  return (
    <div>
      <p className="mb-2 text-label font-medium text-ink">{tr(label)}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={cn(
              'rounded-input border px-3 py-1.5 text-label font-semibold transition-colors',
              o.id === value
                ? 'border-yellow-500 bg-yellow-100/60 text-ink'
                : 'border-line-strong text-ink-muted hover:border-ink-subtle',
            )}
          >
            {tr(o.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Griglia di sole icone, senza etichetta di testo sotto — la stessa struttura
 * misurata sul vivo su QR Code Tiger per "Occhi" e "Cornice": riquadro quasi
 * quadrato di 85px, bordo sottile grigio, bordo pieno colorato da attivo,
 * disposizione a `flex-wrap` (non una griglia a colonne fisse). A differenza
 * loro — che usano un'icona statica generica — ogni riquadro qui resta un
 * vero mini-QR con lo stile applicato: coerente con "l'anteprima è la verità"
 * di PRODUCT.md, non un'illustrazione scollegata da quello che ottieni.
 */
function IconOptionRow<T extends string>({
  label,
  options,
  value,
  onChange,
  renderIcon,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Cosa disegnare dentro al riquadro: un glifo o un mini-QR, dipende dal tab. */
  renderIcon: (id: T) => ReactNode;
}) {
  const tr = useT();
  return (
    <div>
      <p className="mb-3 text-label font-medium text-ink">{tr(label)}</p>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 lg:grid-cols-6">
        {options.map((o) => {
          const active = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              aria-label={tr(o.label)}
              title={tr(o.label)}
              onClick={() => onChange(o.id)}
              className={cn(
                'relative flex aspect-square items-center justify-center rounded-card border-2 bg-white p-3 transition-colors',
                active
                  ? 'border-yellow-500 bg-yellow-100/40'
                  : 'border-line hover:border-ink-subtle',
              )}
            >
              {renderIcon(o.id)}
              {active && <BadgeScelto />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Il singolo occhio, disegnato dal renderer del core (`renderEyeSvg`): nella
 * galleria "Occhi" conta la forma del mirino, non il codice attorno.
 */
function EyeGlyph({ eyeStyle }: { eyeStyle: EyeStyle }) {
  return (
    <span
      className="block size-full [&>svg]:size-full"
      aria-hidden
      // SVG generato dal nostro renderer, non contenuto arbitrario.
      dangerouslySetInnerHTML={{ __html: renderEyeSvg(eyeStyle, 'var(--color-ink)') }}
    />
  );
}

/**
 * Campo esadecimale accanto agli swatch preimpostati: quadratino colorato
 * (apre il selettore nativo) + valore in chiaro, come nel pannello colore di
 * QR Code Tiger — lì il colore non è solo un pallino da indovinare, si legge.
 */
function HexColorField({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (hex: string) => void;
  className?: string;
}) {
  const tr = useT();
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 rounded-input border border-line-strong bg-white px-3 py-2',
        className,
      )}
    >
      <label
        className="relative size-7 shrink-0 cursor-pointer rounded-[4px] border border-line-strong"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
        />
      </label>
      <input
        type="text"
        value={value}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        aria-label={tr("Colore in esadecimale")}
        className="w-full min-w-0 border-0 bg-transparent text-body font-medium text-ink outline-none"
      />
    </div>
  );
}

/**
 * Come `OptionRow`, ma ogni opzione mostra un vero mini-QR con quello stile
 * applicato invece di un'etichetta testuale — come le gallerie "Modello" e
 * "Occhi" viste in QR Code Tiger (video di riferimento).
 */
function VisualOptionRow<T extends string>({
  label,
  options,
  value,
  onChange,
  previewDesign,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Costruisce il design della singola miniatura a partire dall'id opzione. */
  previewDesign: (id: T) => QrDesign;
}) {
  const tr = useT();
  return (
    <div>
      <p className="mb-3 text-label font-medium text-ink">{tr(label)}</p>
      {/* auto-fill invece di un numero fisso di colonne: la stessa griglia
          si adatta sia alla colonna stretta dell'accordion (3 per riga)
          sia al pannello largo sotto il builder (fino a 6 per riga) */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-3">
        {options.map((o) => {
          const active = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.id)}
              className={cn(
                // border sempre a 1px (evita che la card "salti" di dimensione
                // al passaggio attivo/inattivo): la selezione si vede
                // dall'anello esterno, non da uno spessore diverso.
                'relative flex flex-col items-center gap-2 rounded-card border-2 bg-white p-3 transition-all',
                active
                  ? 'border-yellow-500 bg-yellow-100/40 shadow-card'
                  : 'border-line hover:border-ink-subtle hover:shadow-card',
              )}
            >
              {active && <BadgeScelto />}
              <span className="block overflow-hidden rounded-[14px] ring-1 ring-line">
                <QrPreview
                  payload={SAMPLE_PAYLOAD}
                  design={previewDesign(o.id)}
                  size={72}
                  showBrackets={false}
                />
              </span>
              <span
                className={cn(
                  'text-label font-semibold',
                  active ? 'text-ink' : 'text-ink-muted',
                )}
              >
                {tr(o.label)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Spunta oro nell'angolo della casella selezionata. */
function BadgeScelto() {
  return (
    <span
      className="absolute top-1.5 right-1.5 z-10 flex size-5 items-center justify-center rounded-pill bg-yellow-500 text-navy-900 shadow-card"
      aria-hidden
    >
      <Check size={12} strokeWidth={3.5} />
    </span>
  );
}

/** Radio singolo con etichetta, per le scelte esclusive del tab Colori. */
function RadioLine({
  label,
  checked,
  onSelect,
}: {
  label: string;
  checked: boolean;
  onSelect: () => void;
}) {
  const tr = useT();
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="radio"
        checked={checked}
        onChange={onSelect}
        className="size-4 accent-yellow-500"
      />
      <span className="text-body text-ink">{tr(label)}</span>
    </label>
  );
}
