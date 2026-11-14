/**
 * Collegamenti interni delle pagine dei tipi (sezione "Approfondisci"),
 * secondo il brief SEO multilingua: ogni pagina rimanda a due-quattro pagine
 * affini. Il componente mostra solo quelle che esistono nella lingua della
 * pagina (`paginaTradotta`): in fr e de, per esempio, solo le guide tradotte.
 */
export interface Collegamento {
  path: string;
  /** Testo del link, in italiano: si traduce col dizionario. */
  testo: string;
}

const L = {
  home: { path: '/', testo: 'Generatore di QR Code gratis' },
  file: { path: '/genera/file', testo: 'QR Code per PDF e file' },
  menu: { path: '/genera/menu', testo: 'Menu digitale con QR Code' },
  vcard: { path: '/genera/vcard', testo: 'Biglietto da visita digitale' },
  whatsapp: { path: '/genera/whatsapp', testo: 'QR Code per WhatsApp' },
  prezzi: { path: '/prezzi', testo: 'Piani e limiti dei QR dinamici' },
  guidaDinamico: { path: '/risorse/qr-code-statico-o-dinamico', testo: 'QR Code statico o dinamico: quale scegliere' },
  guidaLogo: { path: '/risorse/qr-code-con-logo', testo: 'Come mettere un logo in un QR Code' },
  guidaWifi: { path: '/risorse/qr-code-wifi', testo: 'Guida al QR Code WiFi' },
  guidaMenu: { path: '/risorse/menu-qr-code-ristorante', testo: 'Guida al menu digitale per ristoranti' },
  guidaVcard: { path: '/risorse/qr-code-biglietto-da-visita', testo: 'Guida al biglietto da visita con QR Code' },
  biglietto: { path: '/biglietto-da-visita-digitale', testo: 'Crea un biglietto da visita da stampare' },
  pdf: { path: '/genera/pdf', testo: 'QR Code per un PDF' },
  immagine: { path: '/genera/immagine', testo: 'QR Code per una foto' },
  video: { path: '/genera/video', testo: 'QR Code per un video' },
  guidaWhatsappWeb: { path: '/risorse/whatsapp-web-qr-code', testo: 'Come usare il QR Code di WhatsApp Web' },
} satisfies Record<string, Collegamento>;

export const COLLEGAMENTI_TIPI: Record<string, Collegamento[]> = {
  file: [L.pdf, L.immagine, L.guidaDinamico, L.menu, L.prezzi],
  wifi: [L.guidaWifi, L.home, L.guidaLogo],
  menu: [L.guidaMenu, L.pdf, L.file, L.guidaDinamico, L.guidaLogo],
  whatsapp: [L.guidaWhatsappWeb, L.home, L.vcard, L.video, L.guidaLogo],
  vcard: [L.biglietto, L.guidaVcard, L.guidaLogo, L.guidaDinamico],
  'sito-web': [L.guidaDinamico, L.video, L.pdf, L.guidaLogo, L.prezzi],
};
