import type { Metadata, Viewport } from 'next';
import { Archivo, Caveat, Inter } from 'next/font/google';
import '@/styles/index.css';
import { OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo';
import { ManutenzioneGate } from '@/components/site/ManutenzioneGate';
import { CookieBanner } from '@/components/site/CookieBanner';
import { RegistraServiceWorker } from '@/components/pwa/RegistraServiceWorker';
import { GoogleAds } from '@/components/analytics/GoogleAds';

/* Font scaricato in fase di build e servito da noi: chi visita non fa
   nessuna richiesta a Google, quindi nessun trasferimento di IP a terzi. */
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], display: 'swap', variable: '--font-inter' });

/* Solo per la nota scritta a mano nella griglia "Tutti i tipi di QR Code"
   (un'unica occorrenza in tutto il sito): non è un secondo font per il
   corpo del testo, resta un tocco decorativo isolato. Non si precarica:
   si scarica solo nella pagina che lo usa. */
const caveat = Caveat({ subsets: ['latin'], weight: ['600', '700'], display: 'swap', variable: '--font-caveat', preload: false });

/* Titoli display: Archivo variabile, usato a peso 900 e compresso (asse
   `wdth`) — il sostituto open source più vicino a Wise Sans, che è
   proprietario. Inter resta per tutto il resto, come nel design system.
   Solo il sottoinsieme latino: copre italiano, inglese, spagnolo, francese e
   tedesco, e risparmia ~85 KB di font da scaricare a ogni visita. */
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-archivo' });

export const metadataRadice: Metadata = {
  /* Base per canonici e immagini social: i percorsi relativi delle pagine
     diventano indirizzi completi su denqr.com. */
  metadataBase: new URL(SITE_URL),
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'it_IT', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE.url] },
  title: {
    default: 'DenQr — Generatore QR Code',
    template: '%s — DenQr',
  },
  description:
    'DenQr — La soluzione completa per creare, personalizzare e monitorare i tuoi QR Code.',
  applicationName: 'DenQr',
  /* Bing Webmaster Tools: verifica della proprietà del sito. Non rimuoverlo,
     altrimenti Bing perde la verifica. */
  verification: { other: { 'msvalidate.01': 'DFD64517153EF86D87A1704CD742D967' } },
  /* iPhone: aggiunto alla schermata Home si apre a schermo intero, col nome
     breve sotto l'icona e la barra di stato chiara come la navbar. */
  appleWebApp: { capable: true, title: 'DenQr', statusBarStyle: 'default' },
  /* Niente numeri trasformati in link blu da Safari (prezzi, codici). */
  formatDetection: { telephone: false },
  /* Icona nello stile attuale (tessera lime, mirino verde scuro). `?v=3`:
     i browser tengono il favicon in cache a lungo, senza cambiare URL la
     vecchia icona navy e oro restava visibile. */
  icons: {
    icon: [
      { url: '/favicon.svg?v=3', type: 'image/svg+xml' },
      { url: '/favicon-48.png?v=3', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-32.png?v=3', type: 'image/png', sizes: '32x32' },
    ],
    shortcut: '/favicon.ico?v=3',
    apple: { url: '/apple-touch-icon.png?v=3', sizes: '180x180' },
  },
};

/* `viewportFit: cover`: su iPhone il contenuto arriva fino ai bordi e le
   barre fisse usano `env(safe-area-inset-*)` per non finire sotto la tacca o
   la barra Home. Colore della barra di stato: il bianco della navbar. */
export const viewportRadice: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

/**
 * Guscio comune ai due layout radice: `app/[locale]/layout.tsx` (sito
 * pubblico, `<html lang>` della lingua della pagina) e `app/(app)/layout.tsx`
 * (dashboard, admin, OAuth, pagine /p e /f). Due radici perché la lingua del
 * sito sta nel percorso e le pagine sono statiche: un solo `<html>` comune
 * poteva dire solo "it".
 */
export function Radice({ lang, children, cookieBanner = true }: { lang: string; children: React.ReactNode; cookieBanner?: boolean }) {
  return (
    <html lang={lang} className={`${inter.variable} ${archivo.variable} ${caveat.variable}`}>
      <body>
        <ManutenzioneGate>{children}</ManutenzioneGate>
        {/* Sul sito il banner sta nel layout della lingua, dentro le traduzioni. */}
        {cookieBanner && <CookieBanner />}
        <RegistraServiceWorker />
        <GoogleAds />
      </body>
    </html>
  );
}
