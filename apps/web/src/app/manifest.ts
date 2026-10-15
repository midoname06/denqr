import type { MetadataRoute } from 'next';

/**
 * Manifest dell'app: con questo denqr.com si installa sulla schermata Home e
 * si apre a schermo intero, senza la barra del browser. Parte dalla home del
 * sito (scelta dell'utente); `?app=1` serve solo a distinguere nelle
 * statistiche chi apre dall'icona.
 *
 * Icone in `public/icons/`: `icon-*` è la tessera lime con gli angoli
 * arrotondati, `maskable-*` la stessa a tutto quadro con il mirino nella zona
 * sicura, che Android ritaglia nella forma delle icone del telefono.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'DenQr — Generatore QR Code',
    short_name: 'DenQr',
    description: 'Crea, personalizza e monitora i tuoi QR Code.',
    lang: 'it',
    dir: 'ltr',
    start_url: '/?app=1',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    categories: ['business', 'productivity', 'utilities'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    /* Tenendo premuta l'icona: le tre cose che si fanno più spesso. */
    shortcuts: [
      { name: 'Crea un QR Code', short_name: 'Crea QR', url: '/genera', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'I miei QR Code', short_name: 'I miei QR', url: '/dashboard/qr-code', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'DenQr Page', short_name: 'DenQr Page', url: '/dashboard/pagine', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
