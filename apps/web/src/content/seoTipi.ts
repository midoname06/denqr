/**
 * Titolo e descrizione per Google di ogni pagina /genera/<tipo>.
 *
 * Scritti per le ricerche vere ("qr code wifi", "qr code menu ristorante",
 * "qr code pdf"), non ricavati dai testi della pagina come prima. Il titolo
 * è senza " — DenQr" (lo aggiunge il template): resta sotto i 60 caratteri
 * col suffisso, così Google lo mostra intero. Si traducono nei dizionari
 * come ogni altro testo; `apps/api/test/sito-seo.test.ts` controlla che ci
 * siano in tutte le lingue e che non siano troppo lunghi.
 */
export const SEO_TIPI: Record<string, { title: string; description: string }> = {
  'sito-web': {
    title: 'QR Code per link e sito web gratis',
    description: 'Trasforma qualsiasi URL in un QR Code con logo e colori. Scegli il QR dinamico per cambiare il link anche dopo la stampa. Gratis, in pochi secondi.',
  },
  wifi: {
    title: 'QR Code WiFi gratis: ospiti connessi senza password',
    description: 'Crea un QR Code WiFi con nome rete e password: gli ospiti inquadrano e si collegano subito. Aggiungi logo e colori e stampalo per il tuo locale. Gratis.',
  },
  vcard: {
    title: 'QR Code vCard gratis per biglietti da visita',
    description: 'Nome, telefono, email e azienda in un QR Code vCard: chi lo inquadra salva il contatto in rubrica con un tocco. Ideale per biglietti da visita.',
  },
  menu: {
    title: 'QR Code menu ristorante: menu digitale gratis',
    description: 'Crea il menu digitale del tuo ristorante o bar: cambi piatti e prezzi dal telefono e il QR sul tavolo resta lo stesso. Foto, colori e stile del locale.',
  },
  email: {
    title: 'Generatore QR Code email gratis',
    description: 'Crea un QR Code che apre una email già pronta con destinatario, oggetto e testo. Utile per assistenza, preventivi e richieste. Con logo, gratis.',
  },
  telefono: {
    title: 'QR Code numero di telefono: chiama con un tap',
    description: 'Crea un QR Code che avvia la chiamata al tuo numero con una scansione. Perfetto per volantini, vetrine e mezzi aziendali. Personalizzabile e gratis.',
  },
  whatsapp: {
    title: 'QR Code WhatsApp gratis con messaggio pronto',
    description: 'Crea un QR Code che apre una chat WhatsApp con il tuo numero e un messaggio già scritto. Ideale per negozi, ristoranti e assistenza clienti.',
  },
  posizione: {
    title: 'QR Code posizione Google Maps gratis',
    description: 'Crea un QR Code che apre la tua posizione sulla mappa del telefono: i clienti ti raggiungono con un tocco. Ideale per negozi, eventi e locali.',
  },
  sms: {
    title: 'Generatore QR Code SMS gratis',
    description: 'Crea un QR Code che prepara un SMS con numero e testo già scritti. Utile per concorsi, iscrizioni e richieste di contatto. Con logo e colori.',
  },
  'app-store': {
    title: 'QR Code App Store e Google Play: un solo codice',
    description: 'Un solo QR Code per la tua app su iOS e Android: gli utenti scaricano con una scansione e tu monitori le scansioni dalla dashboard. Con il tuo logo.',
  },
  video: {
    title: 'QR Code video gratis: fai partire un video',
    description: 'Collega un video a un QR Code da stampare su packaging, manuali e volantini. Logo e colori del tuo brand, download gratis in PNG e SVG.',
  },
  file: {
    title: 'QR Code PDF e file gratis: condividi documenti',
    description: 'Carica PDF, immagini, Word o Excel e ottieni un QR Code da stampare. Sostituisci il file quando vuoi: il QR stampato resta lo stesso.',
  },
  recensioni: {
    title: 'QR Code recensioni Google: più recensioni',
    description: 'Porta i clienti alla pagina delle recensioni Google con una scansione. Mettilo su scontrini, tavoli e vetrine e conta quante volte viene usato.',
  },
  evento: {
    title: 'QR Code evento: tutti i dettagli in una scansione',
    description: 'Crea un QR Code per il tuo evento con data, ora e luogo a portata di scansione. Per inviti, locandine, fiere e matrimoni. Con logo e colori.',
  },
  'piu-links': {
    title: 'QR Code con più link: tutti i link in uno',
    description: 'Sito, social, contatti e cataloghi in un unico QR Code. Aggiungi o riordina i link quando vuoi senza cambiare il QR stampato. Statistiche incluse.',
  },
  instagram: {
    title: 'QR Code Instagram gratis per il tuo profilo',
    description: 'Crea un QR Code che apre il tuo profilo Instagram: più follower da vetrine, menu, packaging e biglietti da visita. Logo e colori personalizzati.',
  },
  facebook: {
    title: 'QR Code Facebook gratis per pagina e profilo',
    description: 'Crea un QR Code che porta alla tua pagina Facebook: più like e contatti dal materiale stampato. Personalizzalo con logo e colori del tuo brand.',
  },
  testo: {
    title: 'QR Code con testo semplice gratis',
    description: 'Inserisci un testo e trasformalo in un QR Code leggibile da qualsiasi telefono, anche senza internet. Per istruzioni, codici, messaggi e cacce al tesoro.',
  },
  youtube: {
    title: 'QR Code YouTube gratis per video e canale',
    description: 'Crea un QR Code che apre un video o il tuo canale YouTube. Ideale per tutorial su packaging, manuali e locandine. Con logo, colori e statistiche.',
  },
  tiktok: {
    title: 'QR Code TikTok gratis per il tuo profilo',
    description: 'Crea un QR Code che porta al tuo profilo TikTok: trasforma chi ti vede dal vivo in follower. Personalizzalo e scaricalo gratis in PNG o SVG.',
  },
  pinterest: {
    title: 'QR Code Pinterest gratis per profilo e bacheche',
    description: 'Crea un QR Code che apre il tuo profilo o una bacheca Pinterest. Utile per negozi di design, wedding planner e creativi. Gratis con logo.',
  },
  linkedin: {
    title: 'QR Code LinkedIn gratis per profilo e azienda',
    description: 'Crea un QR Code per il tuo profilo LinkedIn o la pagina aziendale: perfetto per CV, biglietti da visita, fiere e networking. Gratis con logo.',
  },
  'x-twitter': {
    title: 'QR Code X (Twitter) gratis per il tuo profilo',
    description: 'Crea un QR Code che apre il tuo profilo X (ex Twitter) o un post. Aggiungi logo e colori e scaricalo gratis in alta qualità per la stampa.',
  },
  'google-form': {
    title: 'QR Code Google Form gratis: moduli e sondaggi',
    description: 'Crea un QR Code che apre il tuo Google Form: iscrizioni, sondaggi e feedback compilati dal telefono in pochi secondi. Con statistiche di scansione.',
  },
  'smart-url': {
    title: 'QR Code dinamico: cambia il link dopo la stampa',
    description: 'Crea un QR Code dinamico: modifichi la destinazione quando vuoi, proteggi con password e vedi le scansioni in tempo reale. Si parte gratis.',
  },
};
