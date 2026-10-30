/**
 * Domande frequenti di /biglietto-da-visita-digitale. Stanno fuori dalla vista
 * (che è un componente client) perché la pagina server le usa anche per i
 * dati strutturati FAQPage.
 */
export const FAQ_BIGLIETTO = [
  {
    question: 'Il biglietto da visita digitale è gratis?',
    answer: 'Sì. Crei il biglietto, scegli modello e colore e vedi l’anteprima senza pagare nulla. Per scaricare i file serve un account DenQr gratuito. Il QR Code con i tuoi contatti è statico: non scade e funziona per sempre.',
  },
  {
    question: 'Come si crea un biglietto da visita online?',
    answer: 'Inserisci nome, cognome e i contatti che vuoi mostrare, scegli uno dei quattro modelli e un colore, aggiungi il logo se ce l’hai. L’anteprima di fronte e retro cambia mentre scrivi; quando ti piace, scarichi i due lati in PNG.',
  },
  {
    question: 'Cosa c’è dentro il QR Code del biglietto?',
    answer: 'Una vCard, il formato standard dei contatti: nome, ruolo, azienda, telefono, email, sito e indirizzo che hai inserito. Chi lo inquadra con iPhone o Android vede la scheda del contatto e la salva in rubrica con un tocco, senza ricopiare nulla.',
  },
  {
    question: 'Posso stampare il biglietto in tipografia?',
    answer: 'Sì. I file sono PNG a 300 dpi nel formato standard 85 × 55 mm, con 3 mm di abbondanza se la lasci attiva: è quello che chiedono le tipografie online. Carica fronte e retro come due file separati.',
  },
  {
    question: 'Posso cambiare i dati dopo averlo stampato?',
    answer: 'Con il QR statico di questa pagina no: i dati sono scritti dentro il codice. Se pensi di cambiare numero, ruolo o azienda, crea una vCard dinamica di DenQr: il QR apre una scheda che aggiorni quando vuoi, senza ristampare i biglietti.',
  },
  {
    question: 'Serve un’app per leggere il QR Code?',
    answer: 'No. La fotocamera di iPhone e dei telefoni Android legge i QR Code da sola. Dal computer puoi usare il lettore QR Code online di DenQr, caricando una foto del biglietto.',
  },
  {
    question: 'Quanto deve essere grande il QR Code sul biglietto?',
    answer: 'Almeno 2 cm di lato, con un bordo chiaro tutto intorno. Nei modelli di DenQr il QR è già della misura giusta: basta non rimpicciolire il file quando lo carichi in tipografia.',
  },
  {
    question: 'I miei dati vengono salvati da qualche parte?',
    answer: 'Il biglietto si crea nel tuo browser: i dati e il logo restano sul tuo dispositivo, così li ritrovi quando torni sulla pagina. Non vengono inviati ai nostri server né pubblicati.',
  },
];
