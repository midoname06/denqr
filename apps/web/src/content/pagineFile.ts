import type { Faq } from '@/content/faqTipi';

/**
 * /genera/pdf e /genera/immagine: varianti italiane della pagina «File»,
 * scritte per «qr code pdf», «foto qr code», «qr code con immagine». Usano
 * lo stesso generatore del tipo File (i tipi pdf e immagine restano
 * ritirati); cambiano titolo, testi dell'hero e domande frequenti. Nelle
 * altre lingue non esistono: lì l'indirizzo rimanda ancora a /genera/file
 * (`SOLO_ITALIANO` in `i18n/lingue.ts`).
 */
export interface PaginaFile {
  /** Nome nelle briciole e nei dati strutturati. */
  nome: string;
  title: string;
  description: string;
  badge: string;
  heroTitle: string;
  heroAccent: string;
  heroSubtitle: string;
  faq: Faq[];
}

const LIMITI = 'Con l’account gratuito puoi caricare fino a 3 file da 5 MB, che restano online 30 giorni. Con Starter i file arrivano a 10 MB, con Pro a 20 MB, e restano online senza scadenza.';

export const PAGINE_FILE: Record<string, PaginaFile> = {
  pdf: {
    nome: 'QR Code PDF',
    title: 'QR Code PDF: crea un QR Code per il tuo documento',
    description: 'Trasforma un PDF in QR Code: carichi il documento e chi lo inquadra lo apre sul telefono. Per cataloghi, menu e listini, aggiornabili senza ristampare.',
    badge: 'QR CODE PDF',
    heroTitle: 'QR Code PDF',
    heroAccent: 'il tuo documento in una scansione',
    heroSubtitle: 'Carica il PDF e ottieni un QR Code che lo apre sul telefono, senza app. Per cataloghi, menu, listini, manuali e moduli: se cambi il documento, il QR stampato resta lo stesso.',
    faq: [
      { question: 'Come si crea un QR Code di un PDF?', answer: 'Carica il PDF qui sopra, personalizza colori e logo del QR e scaricalo. DenQr ospita il documento: chi inquadra il codice lo apre nel browser del telefono, senza installare nulla.' },
      { question: 'Quanto può essere grande il PDF e quanto resta online?', answer: LIMITI },
      { question: 'Posso sostituire il PDF senza ristampare il QR Code?', answer: 'Sì: il QR del PDF è dinamico. Dalla dashboard carichi la versione nuova del documento (listino aggiornato, menu della stagione) e il QR già stampato apre subito quella.' },
      { question: 'Si apre su iPhone e Android?', answer: 'Sì: il PDF si apre nel visualizzatore del browser, su iPhone e su Android. Chi vuole può scaricarlo o condividerlo da lì.' },
      { question: 'Posso usare un link di Google Drive o Dropbox?', answer: 'Sì, con un QR «Sito web» che punta al link di condivisione. Controlla che il file sia visibile a chiunque abbia il link, altrimenti chi inquadra il QR trova una pagina di accesso.' },
      { question: 'Quanto grande devo stampare il QR del PDF?', answer: 'Almeno 2 cm di lato su biglietti e volantini, 3-4 cm su locandine e menu da tavolo, con un bordo chiaro attorno. Prima di stampare provalo con il telefono.' },
    ],
  },
  immagine: {
    nome: 'QR Code con immagine',
    title: 'Foto QR Code: crea un QR Code con immagine',
    description: 'Carica una foto e crea un QR Code che la mostra sul telefono di chi lo inquadra, a schermo intero. Vuoi un’immagine dentro il QR? Aggiungi il logo.',
    badge: 'FOTO QR CODE',
    heroTitle: 'Foto QR Code',
    heroAccent: 'un’immagine in una scansione',
    heroSubtitle: 'Carica una foto in JPG o PNG e ottieni un QR Code che la mostra sul telefono di chi lo inquadra. Per locandine, menu fotografati, mappe, opere d’arte e schede prodotto.',
    faq: [
      { question: 'Come si crea un QR Code di una foto?', answer: 'Carica la foto qui sopra, personalizza il QR e scaricalo. DenQr ospita l’immagine: chi inquadra il codice la vede a schermo intero sul telefono e può ingrandirla.' },
      { question: 'Posso mettere un’immagine dentro il QR Code?', answer: 'Sì: al passo «Personalizza» aggiungi il tuo logo o una piccola immagine al centro del codice. DenQr alza da solo la correzione d’errore, così il QR resta leggibile.' },
      { question: 'Che formati e che dimensioni posso caricare?', answer: `JPG, PNG e gli altri formati di immagine più comuni. ${LIMITI}` },
      { question: 'Posso cambiare la foto dopo la stampa?', answer: 'Sì: il QR è dinamico. Dalla dashboard carichi una foto nuova e il QR già stampato mostra subito quella.' },
      { question: 'Posso mostrare più foto con un solo QR?', answer: 'Un QR File apre un file alla volta. Per più foto puoi caricarle in un unico PDF, oppure creare una pagina con DenQr Page o un QR con più link.' },
      { question: 'Chi può vedere la foto?', answer: 'Chiunque inquadri il QR o abbia il suo link. Non usarlo per foto private o documenti personali.' },
    ],
  },
};
