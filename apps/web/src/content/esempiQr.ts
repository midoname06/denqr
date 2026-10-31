import type { QrDesign } from '@/types/qr';

/**
 * /esempi-qr-code: esempi veri, tutti leggibili. I contenuti sono innocui
 * (testi, pagine di denqr.com, una rete e un contatto inventati): niente
 * numeri di telefono o indirizzi reali, così inquadrarli non chiama né
 * scrive a nessuno. Stanno fuori dalla vista perché la pagina server usa le
 * FAQ anche per i dati strutturati.
 */
export interface EsempioQr {
  titolo: string;
  testo: string;
  /** Cosa compare inquadrandolo, detto in breve. */
  apre: string;
  contenuto: string;
  /** Pagina del generatore per farne uno uguale. */
  tipo: { label: string; to: string };
  design?: Partial<QrDesign>;
}

export const ESEMPI_DIVERTENTI: EsempioQr[] = [
  {
    titolo: 'Indizio per la caccia al tesoro',
    testo: 'Nascondi i QR in casa o in giardino: ognuno porta all’indizio successivo. Funziona anche senza internet.',
    apre: 'Un testo con l’indizio',
    contenuto: 'Indizio n. 2: dove si conservano le cose fredde, ma non troppo? Cerca sullo sportello 🧊',
    tipo: { label: 'Crea un QR di testo', to: '/genera/testo' },
    design: { foreground: '#7c3aed', pattern: 'floral', eyeStyle: 'circle' },
  },
  {
    titolo: 'Barzelletta a sorpresa',
    testo: 'Su un biglietto, una tazza o un regalo: chi lo inquadra si trova una battuta al posto di un sito.',
    apre: 'Un testo con la battuta',
    contenuto: 'Qual è il colmo per un QR Code? Farsi inquadrare da tutti e non avere mai una foto ricordo. 📸',
    tipo: { label: 'Crea un QR di testo', to: '/genera/testo' },
    design: { foreground: '#c2410c', eyeStyle: 'rounded' },
  },
  {
    titolo: 'Messaggio segreto nel regalo',
    testo: 'Un QR dentro il pacchetto o sul biglietto d’auguri con un messaggio che si legge solo inquadrandolo.',
    apre: 'Un messaggio personale',
    contenuto: 'Buon compleanno! Il vero regalo ti aspetta nel cassetto della scrivania. 🎁',
    tipo: { label: 'Crea un QR di testo', to: '/genera/testo' },
    design: { foreground: '#be123c', pattern: 'floral', eyeStyle: 'leaf' },
  },
  {
    titolo: 'Indovinello per la classe',
    testo: 'Per una lezione o un laboratorio: la domanda sul cartellone, la soluzione nel QR.',
    apre: 'La soluzione dell’indovinello',
    contenuto: 'Soluzione: l’eco. Più gridi, più ti risponde, ma non ha bocca. 🗣️',
    tipo: { label: 'Crea un QR di testo', to: '/genera/testo' },
    design: { foreground: '#0f766e', eyeStyle: 'rounded-lg-dot' },
  },
  {
    titolo: 'Invito alla festa',
    testo: 'Sull’invito di carta: chi lo inquadra aggiunge data, ora e luogo della festa al calendario.',
    apre: 'Un evento da salvare nel calendario',
    contenuto: 'BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:Festa di compleanno di Giulia\nDTSTART:20261212T190000\nDTEND:20261212T230000\nLOCATION:Casa di Giulia\nEND:VEVENT\nEND:VCALENDAR',
    tipo: { label: 'Crea un QR evento', to: '/genera/evento' },
    design: { foreground: '#1f5fbf', eyeStyle: 'leaf' },
  },
  {
    titolo: 'Video di auguri',
    testo: 'Sul biglietto d’auguri o sulla bomboniera: il QR fa partire un video con gli auguri di tutta la famiglia.',
    apre: 'La pagina dei QR video',
    contenuto: 'https://denqr.com/genera/video',
    tipo: { label: 'Crea un QR video', to: '/genera/video' },
    design: { foreground: '#163300', eyeStyle: 'rounded-lg' },
  },
];

export const ESEMPI_ATTIVITA: EsempioQr[] = [
  {
    titolo: 'WiFi per gli ospiti',
    testo: 'In camera, sul tavolo o all’ingresso: gli ospiti si collegano senza chiedere la password.',
    apre: 'L’invito a collegarsi alla rete «Ospiti DenQr» (inventata)',
    contenuto: 'WIFI:T:WPA;S:Ospiti DenQr;P:benvenuti2026;;',
    tipo: { label: 'Crea un QR WiFi', to: '/genera/wifi' },
  },
  {
    titolo: 'Menu del ristorante',
    testo: 'Sul tavolo apre il menu digitale con piatti, prezzi e foto, aggiornabile senza ristampare.',
    apre: 'La pagina del menu digitale di DenQr',
    contenuto: 'https://denqr.com/genera/menu',
    tipo: { label: 'Crea il menu digitale', to: '/genera/menu' },
    design: { foreground: '#7a2e0e', eyeStyle: 'rounded' },
  },
  {
    titolo: 'Recensioni su Google',
    testo: 'Alla cassa o sul conto: il cliente lascia una recensione senza cercare la tua attività.',
    apre: 'La pagina dei QR per le recensioni',
    contenuto: 'https://denqr.com/genera/recensioni',
    tipo: { label: 'Crea un QR recensioni', to: '/genera/recensioni' },
    design: { foreground: '#1f5fbf', eyeStyle: 'circle' },
  },
  {
    titolo: 'Biglietto da visita',
    testo: 'Chi lo inquadra salva nome, ruolo ed email in rubrica con un tocco.',
    apre: 'La scheda di un contatto inventato da salvare',
    contenuto: 'BEGIN:VCARD\nVERSION:3.0\nN:Bianchi;Giulia;;;\nFN:Giulia Bianchi\nORG:Studio Esempio\nTITLE:Architetta\nEMAIL:giulia@esempio.it\nEND:VCARD',
    tipo: { label: 'Crea il biglietto da visita', to: '/biglietto-da-visita-digitale' },
    design: { foreground: '#163300', eyeStyle: 'rounded-lg-dot' },
  },
  {
    titolo: 'Download dell’app',
    testo: 'Un solo QR per App Store e Google Play, su packaging, vetrine e volantini.',
    apre: 'La pagina dei QR per le app',
    contenuto: 'https://denqr.com/genera/app-store',
    tipo: { label: 'Crea un QR per app', to: '/genera/app-store' },
    design: { foreground: '#111827', eyeStyle: 'rounded' },
  },
  {
    titolo: 'Tutti i link in un QR',
    testo: 'Sito, social, WhatsApp e prenotazioni in una sola pagina: un QR sul bancone al posto di cinque.',
    apre: 'La pagina dei QR con più link',
    contenuto: 'https://denqr.com/genera/piu-links',
    tipo: { label: 'Crea un QR con più link', to: '/genera/piu-links' },
    design: { foreground: '#be123c', eyeStyle: 'circle' },
  },
];

/** Stesso contenuto, stili diversi: mostra cosa cambia con colori, forme e cornici. */
export const ESEMPI_DESIGN: { titolo: string; testo: string; design: Partial<QrDesign> }[] = [
  { titolo: 'Classico', testo: 'Moduli quadrati, nero su bianco: il più leggibile in assoluto.', design: {} },
  { titolo: 'Floreale', testo: 'Moduli uniti in forme morbide e occhi circolari: più elegante, si legge come il classico.', design: { pattern: 'floral', eyeStyle: 'circle', foreground: '#163300' } },
  { titolo: 'Con sfumatura', testo: 'Due colori del marchio in sfumatura. Tieni sempre il colore scuro sul fondo chiaro.', design: { eyeStyle: 'rounded', foreground: '#1f5fbf', gradient: '#7c3aed' } },
  { titolo: 'Occhi a foglia', testo: 'Gli angoli cambiano forma e colore: il dettaglio che si nota di più.', design: { eyeStyle: 'leaf', foreground: '#0f766e', eyeColor: '#c2410c' } },
  { titolo: 'Con cornice', testo: 'Una cornice con «Scansiona qui» spiega cosa fare e aumenta le scansioni.', design: { frame: 'bottom', frameText: 'SCANSIONA QUI', frameColor: '#163300', foreground: '#163300' } },
  { titolo: 'Colore caldo', testo: 'Arancio, rosso o bordeaux vanno bene se restano scuri sul bianco. Evita giallo e colori chiari.', design: { eyeStyle: 'rounded-lg-dot', foreground: '#c2410c' } },
];

export const FAQ_ESEMPI = [
  {
    question: 'Questi QR Code funzionano davvero?',
    answer: 'Sì: sono QR veri. Inquadrali con la fotocamera del telefono per vedere cosa succede. Quelli di testo mostrano un messaggio, gli altri aprono pagine di DenQr; la rete WiFi e il contatto sono inventati.',
  },
  {
    question: 'Come si fa un QR Code divertente?',
    answer: 'Scegli il tipo «Testo» per un messaggio, una battuta o un indizio, oppure «Sito web» per un video o una playlist. Poi cambia colori, forme e cornice: un QR colorato e con una scritta attira più curiosità.',
  },
  {
    question: 'Posso usare i QR Code per una caccia al tesoro?',
    answer: 'Sì, è uno degli usi più divertenti: prepara un QR di testo per ogni indizio e nascondili in ordine. I QR di testo si leggono anche senza internet, quindi funzionano in cantina, in giardino o in campagna.',
  },
  {
    question: 'Cosa si può mettere in un QR Code?',
    answer: 'Un link, un testo, una rete WiFi, un contatto, un evento, un’email, un SMS, una posizione e molto altro. Con i QR dinamici di DenQr anche pagine complete: menu, vCard con foto, PDF, quiz e votazioni.',
  },
  {
    question: 'Un QR Code colorato o con forme strane si legge lo stesso?',
    answer: 'Sì, se il colore dei moduli è scuro e il fondo chiaro, con abbastanza contrasto, e se resta un bordo libero attorno. Prima di stampare inquadralo sempre con un paio di telefoni diversi.',
  },
  {
    question: 'Posso copiare uno di questi esempi?',
    answer: 'Certo: premi il pulsante sotto l’esempio, scrivi il tuo contenuto e personalizza il design. Il QR statico è gratis e non scade.',
  },
];
