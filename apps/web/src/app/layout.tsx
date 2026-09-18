import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import '@/styles/index.css';
import { ManutenzioneGate } from '@/components/site/ManutenzioneGate';
import { CookieBanner } from '@/components/site/CookieBanner';

/* Due famiglie, ognuna con un compito preciso (vedi la scala in
   `styles/index.css`): Manrope per i titoli delle pagine pubbliche, Inter
   per testo, interfaccia, form e dashboard.

   Entrambe caricate come font variabili, non come pesi separati: il sito usa
   sei pesi di Inter (400→900) e per i titoli serve anche il 650, che con i
   pesi statici non esisterebbe. Un file variabile per famiglia pesa meno dei
   sei file statici che sostituisce e copre tutti i pesi, presenti e futuri;
   il sottoinsieme `latin` è l'unico scaricato.

   Come prima, i file arrivano in fase di build e li serviamo noi: chi visita
   non fa nessuna richiesta a Google, quindi nessun trasferimento di IP a
   terzi. */
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const manrope = Manrope({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-manrope',
});

export const metadata: Metadata = {
  title: {
    default: 'DenQr — Generatore QR Code',
    template: '%s — DenQr',
  },
  description:
    'DenQr — La soluzione completa per creare, personalizzare e monitorare i tuoi QR Code.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <ManutenzioneGate>{children}</ManutenzioneGate>
        <CookieBanner />
      </body>
    </html>
  );
}
