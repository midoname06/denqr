import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import '@/styles/index.css';
import { ManutenzioneGate } from '@/components/site/ManutenzioneGate';
import { CookieBanner } from '@/components/site/CookieBanner';

/* Archivo — grottesco nato per la stampa e la segnaletica, che è esattamente
   l'oggetto fisico di DenQr: un segno stampato su un tavolo o una vetrina che
   qualcuno deve leggere da lontano. Rispetto a Inter ha un disegno più deciso
   e meno neutro, e soprattutto porta l'asse `wdth`: i titoli usano la versione
   allargata e il testo quella normale, quindi il contrasto tipografico arriva
   da una famiglia sola invece che da due caratteri diversi.

   Scaricato in fase di build e servito da noi: chi visita non fa nessuna
   richiesta a Google, quindi nessun trasferimento di IP a terzi. */
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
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
    <html lang="it" className={archivo.variable}>
      <body>
        <ManutenzioneGate>{children}</ManutenzioneGate>
        <CookieBanner />
      </body>
    </html>
  );
}
