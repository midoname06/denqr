import type { Metadata } from 'next';
import '@/styles/index.css';
import { ManutenzioneGate } from '@/components/site/ManutenzioneGate';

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
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ManutenzioneGate>{children}</ManutenzioneGate>
      </body>
    </html>
  );
}
