/**
 * Domande frequenti di ogni pagina /genera/<tipo>, scritte per le ricerche
 * vere ("codice qr wifi", "qr code per app", "link in qr code"…).
 *
 * Per ora solo in italiano: la pagina le mostra (e le mette nei dati
 * strutturati FAQPage) soltanto nella versione italiana, finché non vengono
 * tradotte. I fatti sui piani vengono da `packages/db/src/plans.ts`: se
 * cambiano lì, vanno aggiornati qui.
 */
export interface Faq {
  question: string;
  answer: string;
}

/* Frasi ricorrenti, così i limiti dei piani si cambiano in un posto solo. */
const STATICO_GRATIS = 'Sì. Con un account DenQr gratuito lo crei, lo personalizzi con logo e colori e lo scarichi in PNG o SVG. È un QR statico: il contenuto è scritto nel codice, quindi non scade e funziona per sempre.';
const DINAMICO_PIANI = 'È un QR dinamico: con l’account gratuito puoi averne fino a 3 attivi, per 6 mesi ciascuno. Con Starter e Pro ne hai di più, non scadono e le scansioni sono illimitate.';
const SCEGLI_DINAMICO = 'Sì, se lo crei come QR dinamico: il codice stampato porta a un nostro indirizzo breve e la destinazione la cambi dalla dashboard quando vuoi. Il QR statico invece contiene il link stesso e non si può più modificare.';
const STATISTICHE = 'Con il QR dinamico sì: nella dashboard vedi quante volte è stato inquadrato, giorno per giorno, da quali dispositivi e da quali città. Il QR statico non passa dai nostri server, quindi non si può contare.';

export const FAQ_TIPI: Record<string, Faq[]> = {
  'sito-web': [
    { question: 'Come si trasforma un link in un QR Code?', answer: 'Incolla l’indirizzo del sito nel campo URL, scegli se il QR deve essere statico o dinamico e premi Genera. Poi puoi aggiungere logo, colori e cornice e scaricare il QR Code in PNG o SVG.' },
    { question: 'Il QR Code di un link è gratis?', answer: 'Sì. Il QR statico con il tuo link è gratis e non scade. Se vuoi cambiare la destinazione dopo la stampa o contare le scansioni, scegli il QR dinamico: con l’account gratuito ne hai 3, attivi per 6 mesi.' },
    { question: 'Posso cambiare il link dopo aver stampato il QR Code?', answer: SCEGLI_DINAMICO },
    { question: 'Funziona con qualsiasi indirizzo, anche una pagina interna o un link lungo?', answer: 'Sì: home page, singola pagina, prodotto, modulo o file online. Con un link molto lungo il QR statico diventa fitto e più difficile da leggere; il QR dinamico resta sempre semplice perché contiene solo un indirizzo breve.' },
    { question: 'Posso sapere quante persone aprono il link dal QR Code?', answer: STATISTICHE },
  ],
  wifi: [
    { question: 'Come funziona il codice QR del WiFi?', answer: 'Il QR contiene nome della rete, tipo di protezione e password. Chi lo inquadra con la fotocamera di iPhone o Android vede l’avviso «Accedi alla rete» e si collega con un tocco, senza digitare la password.' },
    { question: 'Il QR Code WiFi è gratis e sicuro?', answer: 'È gratis e non scade. I dati della rete sono scritti nel codice e non passano dai nostri server. Chi può inquadrarlo può però collegarsi: mettilo dove lo vedono solo le persone a cui vuoi dare accesso, per esempio nella stanza o sul tavolo.' },
    { question: 'Cosa succede se cambio la password del WiFi?', answer: 'Il QR WiFi è statico, quindi va rifatto con la nuova password e ristampato. Ci vuole un minuto: stesso nome rete, password nuova, e scarichi il codice aggiornato.' },
    { question: 'Che tipo di protezione devo scegliere?', answer: 'Quella del tuo router: quasi sempre WPA/WPA2/WPA3. WEP solo per router molto vecchi; «Nessuna password» per le reti aperte. Il nome della rete va scritto esattamente come appare sul telefono, maiuscole e spazi compresi.' },
    { question: 'Dove conviene mettere il QR Code del WiFi?', answer: 'In casa per gli ospiti, in camera per B&B e hotel, sui tavoli di bar e ristoranti, nelle sale riunioni e nelle sale d’attesa. Stampalo grande almeno 3 cm e aggiungi una riga come «Inquadra per collegarti al WiFi».' },
  ],
  vcard: [
    { question: 'Cos’è un QR Code vCard?', answer: 'È un QR Code che condivide i tuoi contatti: chi lo inquadra apre la tua scheda con nome, telefono, email, azienda e foto e la salva in rubrica con un tocco. È il modo più rapido per dare il proprio contatto senza farlo ricopiare.' },
    { question: 'Posso cambiare i miei dati dopo aver stampato il QR?', answer: 'Sì. La vCard di questa pagina è dinamica: il QR apre una scheda che modifichi dalla dashboard quando cambi numero, ruolo o azienda, e il codice stampato resta valido.' },
    { question: 'La vCard dinamica è gratis?', answer: DINAMICO_PIANI },
    { question: 'Che differenza c’è con il biglietto da visita digitale?', answer: 'Qui crei la scheda online con foto e pulsanti che si apre dal QR. Se vuoi il cartoncino da stampare con il QR già impaginato, usa il creatore di biglietti da visita di DenQr: fronte e retro pronti per la tipografia.' },
    { question: 'Dove posso usare il QR Code vCard?', answer: 'Sul biglietto da visita, sul badge delle fiere, nella firma email, sulla vetrina, sui preventivi in PDF e sui mezzi aziendali: ovunque qualcuno possa voler salvare il tuo numero.' },
  ],
  menu: [
    { question: 'Come funziona il menu digitale con QR Code?', answer: 'Crei il menu con sezioni, piatti, prezzi e foto; DenQr genera un QR Code da mettere sui tavoli. I clienti lo inquadrano e sfogliano il menu sul telefono, senza scaricare app.' },
    { question: 'Posso cambiare piatti e prezzi senza ristampare il QR?', answer: 'Sì: il QR del menu è dinamico. Modifichi piatti, prezzi e foto dalla dashboard e i clienti vedono subito il menu aggiornato, con lo stesso QR sul tavolo.' },
    { question: 'Il menu digitale è gratis?', answer: 'Il menu digitale è incluso nei piani Starter e Pro. Puoi provarlo e vedere l’anteprima senza pagare; per pubblicarlo serve uno dei due piani.' },
    { question: 'Posso caricare il menu in PDF che ho già?', answer: 'Sì: crea un QR Code «File» e carica il PDF. Il menu costruito con DenQr però si legge meglio sul telefono, si aggiorna piatto per piatto e mostra le foto.' },
    { question: 'I clienti devono scaricare un’app?', answer: 'No: il menu si apre nel browser del telefono appena inquadrano il QR, su iPhone e su Android. Tieni comunque una copia cartacea per chi non ha il telefono con sé.' },
  ],
  email: [
    { question: 'Cosa fa il QR Code email?', answer: 'Apre l’app di posta del telefono con destinatario, oggetto e testo già scritti. A chi lo inquadra resta solo da premere Invia: comodo per richieste di preventivo, assistenza e iscrizioni.' },
    { question: 'Il QR Code email è gratis?', answer: STATICO_GRATIS },
    { question: 'Posso cambiare l’indirizzo email dopo la stampa?', answer: 'No: il QR email è statico e i dati sono scritti nel codice. Se l’indirizzo può cambiare, usa un QR «Sito web» dinamico che porta a una pagina di contatto: la destinazione si modifica quando vuoi.' },
    { question: 'Funziona su iPhone e Android?', answer: 'Sì. Il QR usa il formato standard «mailto», che entrambi riconoscono e aprono con l’app di posta predefinita (Mail, Gmail, Outlook…).' },
  ],
  telefono: [
    { question: 'Cosa succede quando si inquadra il QR Code del telefono?', answer: 'Il telefono propone di chiamare il numero che hai inserito: basta un tocco. Non serve digitare il numero, quindi niente errori.' },
    { question: 'Il QR Code per chiamare è gratis?', answer: 'Sì. Il QR statico con il tuo numero è gratis e non scade. Il QR dinamico ti permette anche di cambiare numero dopo la stampa: con l’account gratuito ne hai 3, attivi per 6 mesi.' },
    { question: 'Posso cambiare il numero dopo aver stampato il QR?', answer: 'Sì, se lo crei dinamico: il numero si modifica dalla dashboard e il codice stampato resta valido. Con il QR statico invece il numero è scritto nel codice.' },
    { question: 'Devo scrivere il prefisso internazionale?', answer: 'È meglio: con il prefisso davanti (+39 per l’Italia) il numero funziona anche da telefoni stranieri e da chi è in viaggio.' },
  ],
  whatsapp: [
    { question: 'Come funziona il QR Code di WhatsApp?', answer: 'Chi lo inquadra apre una chat WhatsApp con il tuo numero, con un messaggio già scritto se l’hai impostato. Non deve salvare il tuo contatto in rubrica: scrive e invia.' },
    { question: 'È lo stesso QR Code di WhatsApp Web?', answer: 'No. Il QR di WhatsApp Web serve a collegare il computer al tuo account e lo inquadri tu dall’app (Impostazioni › Dispositivi collegati). Il QR Code di questa pagina invece serve ai clienti per scriverti in chat.' },
    { question: 'Posso cambiare numero o messaggio dopo la stampa?', answer: 'Sì: il QR WhatsApp di DenQr è dinamico. Numero e messaggio si cambiano dalla dashboard e il codice stampato continua a funzionare.' },
    { question: 'Il QR Code WhatsApp è gratis?', answer: DINAMICO_PIANI },
    { question: 'Funziona con WhatsApp Business?', answer: 'Sì: inserisci il numero del tuo account WhatsApp Business. La chat si apre con l’app che il cliente ha sul telefono.' },
  ],
  posizione: [
    { question: 'Cosa apre il QR Code della posizione?', answer: 'La mappa del telefono sul punto che hai scelto: chi lo inquadra vede dove sei e può avviare la navigazione verso il tuo negozio, studio o evento.' },
    { question: 'Il QR Code della posizione è gratis?', answer: STATICO_GRATIS },
    { question: 'Posso cercare l’indirizzo o scegliere il punto sulla mappa?', answer: 'Entrambi: scrivi l’indirizzo oppure sposta il segnaposto sulla mappa per indicare l’ingresso preciso, utile per parcheggi, cortili e centri commerciali.' },
    { question: 'Funziona con Google Maps e con Mappe di Apple?', answer: 'Il QR apre la posizione con l’app di mappe del telefono: su Android di solito Google Maps, su iPhone quella scelta dal sistema. Da lì si avvia la navigazione come sempre.' },
  ],
  sms: [
    { question: 'Cosa fa il QR Code SMS?', answer: 'Apre l’app dei messaggi con numero e testo già scritti: chi lo inquadra deve solo premere Invia. Si usa per concorsi, iscrizioni, richieste di richiamata e conferme.' },
    { question: 'Il QR Code SMS è gratis?', answer: STATICO_GRATIS },
    { question: 'Quanto può essere lungo il messaggio?', answer: 'Meglio restare su una o due righe: un testo corto rende il QR meno fitto e più facile da leggere, e chi lo invia capisce subito cosa sta mandando.' },
    { question: 'Funziona su iPhone e Android?', answer: 'Sì, con l’app Messaggi di iPhone e con le app SMS di Android. L’invio avviene dal telefono di chi inquadra, secondo la sua tariffa.' },
  ],
  'app-store': [
    { question: 'Come funziona il QR Code per le app?', answer: 'Un solo QR per App Store e Google Play: chi lo inquadra da iPhone va all’App Store, chi lo inquadra da Android va a Google Play. Da computer si apre una pagina con entrambi i link.' },
    { question: 'Devo avere l’app su entrambi gli store?', answer: 'No: basta un link. Se l’app è solo su App Store o solo su Google Play, inserisci quello che hai; puoi aggiungere l’altro più tardi senza cambiare il QR.' },
    { question: 'Il QR Code per app è gratis?', answer: DINAMICO_PIANI },
    { question: 'Posso vedere quanti download porta il QR Code?', answer: 'Vedi quante volte il QR è stato inquadrato e da quali dispositivi (iPhone, Android, computer). I download veri e propri li conti negli strumenti di Apple e Google.' },
    { question: 'Dove conviene stampare il QR Code dell’app?', answer: 'Su packaging, scontrini, vetrine, volantini, schermi in negozio e materiali per eventi: ovunque qualcuno possa scaricare l’app in quel momento, senza cercarla nello store.' },
  ],
  video: [
    { question: 'Cosa apre il QR Code video?', answer: 'Una pagina con il tuo video di YouTube o Vimeo, con titolo, descrizione e un pulsante a tua scelta (per esempio «Acquista» o «Prenota»). Chi inquadra il QR guarda il video sul telefono.' },
    { question: 'Posso cambiare il video dopo la stampa?', answer: 'Sì: il QR video è dinamico. Cambi video, testi e pulsante dalla dashboard e il QR stampato porta subito alla versione nuova.' },
    { question: 'Il QR Code video è gratis?', answer: DINAMICO_PIANI },
    { question: 'Posso caricare un video dal computer?', answer: 'La pagina mostra video pubblicati su YouTube o Vimeo: caricalo lì (anche come «non in elenco») e incolla il link. Per un file video da scaricare puoi usare il QR Code «File», entro i limiti di dimensione del tuo piano.' },
    { question: 'Dove si usa un QR Code video?', answer: 'Su manuali e packaging per le istruzioni, su volantini e cataloghi per mostrare il prodotto, su inviti e biglietti d’auguri, sui cartelli di musei e fiere.' },
  ],
  file: [
    { question: 'Che file posso collegare a un QR Code?', answer: 'PDF, immagini, documenti e altri file da scaricare: li carichi su DenQr e il QR li apre sul telefono. È il modo più semplice per creare un QR Code di un PDF, un catalogo, un listino o una foto.' },
    { question: 'Quanto può essere grande il file e quanto resta online?', answer: 'Con l’account gratuito fino a 3 file da 5 MB, online per 30 giorni. Con Starter i file arrivano a 10 MB, con Pro a 20 MB, e restano online senza scadenza.' },
    { question: 'Posso sostituire il file senza cambiare il QR?', answer: 'Sì: il QR File è dinamico. Carichi la versione nuova del documento dalla dashboard e il QR stampato apre subito quella aggiornata.' },
    { question: 'Chi inquadra il QR deve installare qualcosa?', answer: 'No. PDF e immagini si aprono nel browser del telefono; gli altri file si scaricano come qualsiasi allegato.' },
    { question: 'Posso fare un QR Code di una foto?', answer: 'Sì: carica la foto in JPG o PNG e il QR la mostra a schermo intero. Va bene per menu fotografati, locandine, mappe e immagini di prodotto.' },
  ],
  recensioni: [
    { question: 'Come funziona il QR Code per le recensioni Google?', answer: 'Il QR apre direttamente la pagina per lasciare una recensione alla tua attività su Google. Il cliente non deve cercarti: inquadra, mette le stelle e scrive.' },
    { question: 'Dove trovo il link per le recensioni?', answer: 'Nel tuo Profilo dell’attività su Google, alla voce «Chiedi recensioni»: copia il link e incollalo qui. Va bene anche il link della scheda su Google Maps.' },
    { question: 'Il QR Code recensioni è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico puoi anche cambiare il link dopo la stampa e contare quante persone lo inquadrano.' },
    { question: 'Dove conviene mettere il QR per le recensioni?', answer: 'Alla cassa, sul conto, nei sacchetti, sui biglietti da visita e nelle email di ringraziamento: nei momenti in cui il cliente è soddisfatto e ha il telefono in mano.' },
  ],
  evento: [
    { question: 'Cosa fa il QR Code evento?', answer: 'Aggiunge l’evento al calendario del telefono con titolo, data, orario e luogo. Chi lo inquadra non deve ricopiare nulla e riceve i promemoria del suo calendario.' },
    { question: 'Il QR Code evento è gratis?', answer: STATICO_GRATIS },
    { question: 'Funziona con Google Calendar e il calendario di iPhone?', answer: 'Usa il formato standard degli eventi, che iPhone e la maggior parte dei telefoni Android aprono con l’app calendario. Su alcuni telefoni compare prima un’anteprima da confermare.' },
    { question: 'Se l’evento cambia data devo ristampare?', answer: 'Sì, perché il QR evento è statico. Se la data potrebbe cambiare, usa un QR «Sito web» dinamico verso la pagina dell’evento: la aggiorni senza ristampare.' },
  ],
  'piu-links': [
    { question: 'Cos’è il QR Code con più link?', answer: 'Un QR che apre una pagina con tutti i tuoi link: sito, social, WhatsApp, menu, prenotazioni. Un solo codice sul materiale stampato al posto di tanti.' },
    { question: 'Posso aggiungere o togliere link dopo la stampa?', answer: 'Sì: la pagina si modifica dalla dashboard quando vuoi, e il QR stampato resta lo stesso.' },
    { question: 'Il QR Code con più link è gratis?', answer: DINAMICO_PIANI },
    { question: 'Che differenza c’è con DenQr Page?', answer: 'Il QR con più link è una pagina semplice e veloce da fare. DenQr Page è la pagina personale completa, con modelli, foto, pulsante principale, salva contatto e statistiche dei clic.' },
  ],
  instagram: [
    { question: 'Come si crea il codice QR di Instagram?', answer: 'Incolla il link del tuo profilo (instagram.com/nomeutente) o di un post, scegli colori e logo e scarica il QR Code. Chi lo inquadra apre il tuo profilo e ti segue con un tocco.' },
    { question: 'Instagram ha già un suo QR Code: perché usare DenQr?', answer: 'Il QR di Instagram va bene per lo schermo. Con DenQr lo personalizzi con il tuo logo e i tuoi colori, lo scarichi in alta qualità per la stampa e, se è dinamico, puoi cambiare destinazione e contare le scansioni.' },
    { question: 'Il QR Code Instagram è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Il QR dinamico aggiunge statistiche e destinazione modificabile: con l’account gratuito ne hai 3, attivi per 6 mesi.' },
    { question: 'Si apre l’app di Instagram?', answer: 'Sì, se è installata sul telefono di chi inquadra; altrimenti il profilo si apre nel browser.' },
  ],
  facebook: [
    { question: 'Cosa può aprire il QR Code di Facebook?', answer: 'La tua pagina, il tuo profilo, un gruppo o un post: incolla il link e scegli il tipo. Chi lo inquadra arriva lì e può mettere «Mi piace» o seguirti subito.' },
    { question: 'Il QR Code Facebook è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico puoi cambiare il link dopo la stampa e vedere quante persone lo inquadrano.' },
    { question: 'Posso cambiare la pagina dopo la stampa?', answer: SCEGLI_DINAMICO },
    { question: 'Si apre l’app di Facebook?', answer: 'Di solito sì, se è installata; altrimenti la pagina si apre nel browser del telefono.' },
  ],
  testo: [
    { question: 'Cosa mostra il QR Code di testo?', answer: 'Un messaggio di testo che compare sul telefono di chi lo inquadra, senza bisogno di internet: istruzioni, un codice, una frase, un indovinello per una caccia al tesoro.' },
    { question: 'Il QR Code di testo è gratis?', answer: STATICO_GRATIS },
    { question: 'Quanto testo posso inserire?', answer: 'Fino a 300 caratteri: più il testo è lungo, più il QR diventa fitto. Per messaggi lunghi è meglio un QR «Sito web» verso una pagina.' },
    { question: 'Serve internet per leggerlo?', answer: 'No: il testo è scritto dentro il codice, quindi si legge anche senza connessione. Comodo in cantine, sotterranei e luoghi senza campo.' },
  ],
  youtube: [
    { question: 'Cosa può aprire il QR Code di YouTube?', answer: 'Un video, una playlist, uno Short o il tuo canale: incolla il link da YouTube. Chi inquadra il QR guarda subito il video o si iscrive al canale.' },
    { question: 'Il QR Code YouTube è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico cambi video dopo la stampa (per esempio quando esce quello nuovo) e vedi quante persone lo inquadrano.' },
    { question: 'Che differenza c’è con il QR Code video?', answer: 'Questo apre YouTube direttamente. Il QR Code «Video» apre invece una pagina tua con il video, un testo e un pulsante, per esempio per acquistare o prenotare.' },
    { question: 'Si apre l’app di YouTube?', answer: 'Sì, se è installata; altrimenti il video parte nel browser del telefono.' },
  ],
  tiktok: [
    { question: 'Come si crea il QR Code di TikTok?', answer: 'Incolla il link del tuo profilo (tiktok.com/@nomeutente) o di un video, personalizza colori e logo e scaricalo. Chi lo inquadra apre il tuo profilo e ti segue.' },
    { question: 'Il QR Code TikTok è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Il QR dinamico permette di cambiare destinazione dopo la stampa e contare le scansioni.' },
    { question: 'TikTok ha già un suo QR Code: perché usare DenQr?', answer: 'Con DenQr il QR ha il tuo logo e i tuoi colori, si scarica in alta qualità per la stampa e, se è dinamico, puoi farlo puntare a un video nuovo senza ristampare.' },
    { question: 'Dove conviene usarlo?', answer: 'Su packaging, vetrine, volantini, menu e merchandising: ovunque i clienti possano scoprire i tuoi video mentre hanno il prodotto davanti.' },
  ],
  pinterest: [
    { question: 'Cosa apre il QR Code di Pinterest?', answer: 'Il tuo profilo, una bacheca o un singolo pin: incolla il link e chi inquadra il QR arriva lì e può seguirti o salvare le tue idee.' },
    { question: 'Il QR Code Pinterest è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico puoi cambiare bacheca dopo la stampa e contare le scansioni.' },
    { question: 'Per chi è utile?', answer: 'Per chi vende arredamento, moda, ricette, matrimoni e fai da te: su cataloghi, cartellini e fiere il QR porta alla bacheca con tutte le idee.' },
    { question: 'Si apre l’app di Pinterest?', answer: 'Sì, se è installata sul telefono di chi inquadra; altrimenti la bacheca si apre nel browser.' },
  ],
  linkedin: [
    { question: 'Cosa apre il QR Code di LinkedIn?', answer: 'Il tuo profilo personale o la pagina aziendale: chi lo inquadra può collegarsi con te o seguire l’azienda con un tocco.' },
    { question: 'Il QR Code LinkedIn è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico cambi destinazione dopo la stampa e vedi quante persone lo inquadrano.' },
    { question: 'Dove conviene usarlo?', answer: 'Sul biglietto da visita, sul badge di fiere e conferenze, sull’ultima slide di una presentazione e nel curriculum stampato.' },
    { question: 'Meglio LinkedIn o vCard sul biglietto da visita?', answer: 'Dipende da cosa vuoi: con LinkedIn ti seguono, con la vCard salvano il tuo numero in rubrica. Se vuoi entrambe le cose, la vCard dinamica di DenQr può includere anche il link a LinkedIn.' },
  ],
  'x-twitter': [
    { question: 'Cosa apre il QR Code di X?', answer: 'Il tuo profilo su X (ex Twitter) o un singolo post: incolla il link e chi inquadra il QR può seguirti subito.' },
    { question: 'Il QR Code X è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico puoi cambiare il link dopo la stampa e contare le scansioni.' },
    { question: 'Funziona ancora con i link twitter.com?', answer: 'Sì: i link twitter.com e x.com portano allo stesso profilo. Inserisci quello che hai.' },
    { question: 'Dove conviene usarlo?', answer: 'Su biglietti da visita, slide, locandine di eventi e materiali per la stampa: chi ti incontra dal vivo ti segue in un attimo, senza cercare il tuo nome.' },
  ],
  'google-form': [
    { question: 'Come si crea un QR Code per un Google Form?', answer: 'In Google Moduli premi «Invia», scegli il simbolo del link e copialo; poi incollalo qui. Chi inquadra il QR apre il modulo sul telefono e lo compila subito.' },
    { question: 'Il QR Code per Google Form è gratis?', answer: 'Sì: il QR statico è gratis e non scade. Con il QR dinamico puoi farlo puntare a un modulo nuovo senza ristampare e contare quante persone lo aprono.' },
    { question: 'Posso cambiare modulo dopo la stampa?', answer: SCEGLI_DINAMICO },
    { question: 'Esiste un’alternativa a Google Form?', answer: 'Sì: con DenQr Form crei moduli, sondaggi e quiz pensati per il telefono, con le risposte nella stessa dashboard dei tuoi QR Code.' },
  ],
  'smart-url': [
    { question: 'Cos’è uno Smart URL?', answer: 'Un QR Code che porta a destinazioni diverse secondo regole che decidi tu: il paese o la lingua di chi lo inquadra, l’orario, il giorno o la zona in cui si trova.' },
    { question: 'A cosa serve in pratica?', answer: 'Un solo QR sul prodotto che apre la pagina nella lingua giusta, un menu diverso a pranzo e a cena, un’offerta diversa per ogni città: si stampa una volta e si adatta da solo.' },
    { question: 'Lo Smart URL è incluso nel piano gratuito?', answer: 'No: lo Smart URL è una funzione del piano Pro, insieme a password, geolocalizzazione e 100 QR dinamici.' },
    { question: 'Posso cambiare le regole dopo la stampa?', answer: 'Sì: regole e destinazioni si modificano dalla dashboard quando vuoi, e il QR stampato resta lo stesso.' },
  ],
};
