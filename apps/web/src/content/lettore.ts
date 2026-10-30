/**
 * Domande frequenti di /lettore-qr-code: le mostra la pagina e finiscono
 * nei dati strutturati FAQPage (fuori dal file client, così le legge il server).
 */
export const FAQ_LETTORE = [
  {
    question: 'Il lettore QR Code online è gratis?',
    answer: 'Sì, è gratis e senza registrazione. Funziona nel browser di telefono, tablet e computer: non devi installare nessuna app.',
  },
  {
    question: 'Come leggo un QR Code da una foto o da uno screenshot?',
    answer: 'Scegli “Da immagine” e carica la foto, trascinala nel riquadro oppure incollala con Ctrl+V (Cmd+V su Mac). Il lettore trova il QR Code anche se occupa solo una parte dell’immagine.',
  },
  {
    question: 'Come si scansiona un QR Code con l’iPhone?',
    answer: 'Apri l’app Fotocamera e inquadra il codice: in alto compare un avviso con il contenuto, toccalo per aprirlo. Per un QR Code che hai già in una foto o in uno screenshot usa questa pagina con “Da immagine”.',
  },
  {
    question: 'Come si legge un QR Code con un telefono Android?',
    answer: 'Su quasi tutti i telefoni Android basta la fotocamera o Google Lens. Se il tuo telefono non lo legge, apri questa pagina nel browser, scegli “Con la fotocamera” e consenti l’accesso.',
  },
  {
    question: 'Perché il QR Code non viene letto?',
    answer: 'Di solito è troppo piccolo, sfocato, riflesso o tagliato. Avvicinati, aumenta la luce, tieni fermo il telefono e lascia un po’ di bordo bianco intorno al codice. Dalla foto, ritaglia l’immagine attorno al QR Code e riprova.',
  },
  {
    question: 'Le mie immagini vengono caricate su un server?',
    answer: 'No. Il QR Code viene letto direttamente nel tuo browser: la foto, lo screenshot e il video della fotocamera non lasciano il tuo dispositivo.',
  },
  {
    question: 'Posso creare un QR Code oltre a leggerlo?',
    answer: 'Sì, con il generatore DenQr crei gratis QR Code per link, WiFi, contatti, WhatsApp, menu e altro, con logo e colori, e li scarichi in PNG o SVG.',
  },
];
