import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/index.css';
import { ManutenzioneGate } from '@/components/site/ManutenzioneGate';
import { CookieBanner } from '@/components/site/CookieBanner';

/* Font scaricato in fase di build e servito da noi: chi visita non fa
   nessuna richiesta a Google, quindi nessun trasferimento di IP a terzi. */
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], display: 'swap', variable: '--font-inter' });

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
    <html lang="it" className={inter.variable}>
      <body>
        <ManutenzioneGate>{children}</ManutenzioneGate>
        <CookieBanner />
      </body>
    </html>
  );
}
