import {
  Bell,
  BarChart3,
  EyeOff,
  Filter,
  KeyRound,
  Lightbulb,
  ListChecks,
  Lock,
  Mail,
  Maximize,
  PawPrint,
  RefreshCw,
  ShieldCheck,
  ThumbsUp,
  Timer,
  Trophy,
  type LucideIcon,
  Vote,
  Palette,
} from 'lucide-react';
import type { Faq } from '@/content/faqTipi';

/**
 * Pagine pubbliche dei sistemi ospitati (Lost, Quiz, Vote, IdeaLab): il sito
 * aveva pagine solo per DenQr Page e Form, questi si scoprivano solo in
 * dashboard e Google non aveva niente da indicizzare. Testi in italiano,
 * tradotti con i dizionari (`i18n/dizionari`). I limiti dei piani vengono da
 * `packages/db/src/plans.ts`: se cambiano lì, cambiali anche qui.
 */
export type ProdottoOspitato = 'lost' | 'quiz' | 'vote' | 'idealab';

export interface ContenutoProdotto {
  path: string;
  /** Nome nelle briciole e nei dati strutturati. */
  nome: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  icona: LucideIcon;
  heroTitolo: string;
  heroAccento: string;
  heroSottotitolo: string;
  /** Dove porta "Crea": la creazione in dashboard (chi non è connesso passa dal login). */
  crea: string;
  ctaLabel: string;
  fiducia: string[];
  passiTitolo: string;
  passi: { titolo: string; testo: string }[];
  vantaggiTitolo: string;
  vantaggiAccento: string;
  vantaggiTesto: string;
  vantaggi: { icona: LucideIcon; titolo: string; testo: string }[];
  usiTitolo: string;
  usi: string[];
  faqTitolo: string;
  faq: Faq[];
  finaleTitolo: string;
  finaleTesto: string;
}

export const PRODOTTI_OSPITATI: Record<ProdottoOspitato, ContenutoProdotto> = {
  lost: {
    path: '/denqr-lost',
    nome: 'DenQr Lost: QR Code per oggetti smarriti',
    metaTitle: 'QR Code per oggetti smarriti e medagliette per animali',
    metaDescription:
      'Un QR su chiavi, valigie, zaini e medagliette: chi trova l’oggetto ti scrive dal telefono senza vedere i tuoi dati. Gratis per il primo oggetto.',
    badge: 'DENQR LOST',
    icona: KeyRound,
    heroTitolo: 'Se lo perdi,',
    heroAccento: 'chi lo trova ti scrive.',
    heroSottotitolo:
      'Un QR Code su chiavi, valigia, zaino o sulla medaglietta del tuo animale. Chi lo trova lo inquadra e ti manda un messaggio, senza vedere il tuo numero né la tua email.',
    crea: '/dashboard/lost/nuovo',
    ctaLabel: 'Proteggi il tuo oggetto',
    fiducia: ['I tuoi dati restano nascosti', 'Nessuna app per chi trova', 'Gratis per il primo oggetto'],
    passiTitolo: 'Dall’etichetta al ritrovamento in tre passi',
    passi: [
      { titolo: 'Descrivi l’oggetto', testo: 'Nome, categoria, una foto e due righe per chi lo trova: “Chiavi di casa, ricompensa a chi le restituisce”.' },
      { titolo: 'Attacca il QR', testo: 'Stampalo su un’etichetta, un portachiavi o la medaglietta del collare. Il codice non contiene i tuoi dati.' },
      { titolo: 'Ricevi il messaggio', testo: 'Chi lo trova inquadra il QR e ti scrive. Ti arriva un’email e leggi tutto nella tua dashboard.' },
    ],
    vantaggiTitolo: 'Il tuo numero resta tuo.',
    vantaggiAccento: 'L’oggetto torna a casa.',
    vantaggiTesto:
      'Un indirizzo scritto sulla medaglietta lo legge chiunque. Con DenQr Lost chi trova l’oggetto ti contatta, ma i tuoi dati non li vede mai.',
    vantaggi: [
      { icona: EyeOff, titolo: 'Privacy prima di tutto', testo: 'Sulla pagina non compaiono né email né telefono: i messaggi passano da DenQr.' },
      { icona: Bell, titolo: 'Avviso via email', testo: 'A ogni messaggio ricevi un’email con il testo e i contatti che ha lasciato chi ha trovato l’oggetto.' },
      { icona: PawPrint, titolo: 'Anche per gli animali', testo: 'Sulla medaglietta del collare: chi trova il tuo cane o il tuo gatto ti avvisa subito.' },
      { icona: RefreshCw, titolo: 'Smarrito o ritrovato', testo: 'Segna l’oggetto come smarrito e la pagina lo dice chiaramente; quando torna, lo segni come ritrovato.' },
    ],
    usiTitolo: 'Su cosa lo metti',
    usi: [
      'Chiavi di casa, dell’auto e dell’ufficio',
      'Valigie e bagagli a mano',
      'Zaini, borse e astucci di scuola',
      'Medagliette per cani e gatti',
      'Biciclette, monopattini e attrezzatura sportiva',
    ],
    faqTitolo: 'Domande frequenti su DenQr Lost',
    faq: [
      { question: 'Chi trova l’oggetto vede il mio numero o la mia email?', answer: 'No. La pagina mostra solo il nome dell’oggetto, la foto e la descrizione che scegli tu. Chi lo trova ti scrive con un modulo e il messaggio arriva a te.' },
      { question: 'Serve un’app per leggere il QR?', answer: 'No: basta la fotocamera del telefono. La pagina si apre nel browser, in sei lingue.' },
      { question: 'Funziona come medaglietta per cani e gatti?', answer: 'Sì: stampa il QR su una medaglietta o un adesivo resistente e attaccalo al collare. Chi trova l’animale ti scrive subito.' },
      { question: 'Quanto costa?', answer: 'Il primo oggetto è gratis. Starter ne protegge 5 e Pro 25, con più email di avviso al mese.' },
    ],
    finaleTitolo: 'Il tuo primo oggetto è protetto gratis.',
    finaleTesto: 'Crei la pagina in un minuto e scarichi il QR. Con Starter proteggi 5 oggetti, con Pro 25.',
  },

  quiz: {
    path: '/denqr-quiz',
    nome: 'DenQr Quiz: quiz con QR Code',
    metaTitle: 'Quiz con QR Code: crea un quiz da fare con il telefono',
    metaDescription:
      'Crea un quiz a cui si partecipa inquadrando un QR: domande una alla volta, punteggio, classifica e risultati in dashboard. Per scuola, eventi e formazione.',
    badge: 'DENQR QUIZ',
    icona: Trophy,
    heroTitolo: 'Un quiz in classe o in sala.',
    heroAccento: 'Si gioca dal telefono.',
    heroSottotitolo:
      'Scrivi le domande, mostra il QR e chi partecipa risponde dal proprio telefono: una domanda alla volta, punteggio finale e classifica.',
    crea: '/dashboard/quiz/nuovo',
    ctaLabel: 'Crea il tuo quiz',
    fiducia: ['Nessuna app da installare', 'Classifica in tempo reale', 'Gratis per il primo quiz'],
    passiTitolo: 'Dal foglio delle domande al podio in tre passi',
    passi: [
      { titolo: 'Scrivi le domande', testo: 'Scelta multipla o vero/falso, con la risposta giusta. Scegli uno stile grafico e l’intestazione.' },
      { titolo: 'Mostra il QR', testo: 'Sulla lavagna, sullo schermo della sala o su un volantino: chi lo inquadra entra nel quiz.' },
      { titolo: 'Guarda i risultati', testo: 'Punteggi, tempi e risposte arrivano nella dashboard, con la classifica di chi ha accettato di comparire.' },
    ],
    vantaggiTitolo: 'Niente fogli da correggere.',
    vantaggiAccento: 'Il punteggio è già pronto.',
    vantaggiTesto: 'Ogni risposta viene corretta subito e il risultato compare alla fine del quiz.',
    vantaggi: [
      { icona: ListChecks, titolo: 'Una domanda alla volta', testo: 'Sul telefono si vede una domanda per schermata, come in un gioco.' },
      { icona: Trophy, titolo: 'Classifica', testo: 'Chi vuole compare nella classifica con il suo nome; gli altri giocano in forma anonima.' },
      { icona: Palette, titolo: 'Modelli e stili', testo: 'Parti da un modello pronto e scegli lo stile: lavagna, arcade, ufficio, pastello e altri.' },
      { icona: BarChart3, titolo: 'Risultati in dashboard', testo: 'Per ogni partecipante: punteggio, tempo e risposte date, domanda per domanda.' },
    ],
    usiTitolo: 'Dove lo usi',
    usi: [
      'Verifiche e ripassi in classe',
      'Quiz a eventi, fiere e serate',
      'Formazione e onboarding in azienda',
      'Giochi a premi in negozio o al ristorante',
      'Visite guidate e cacce al tesoro',
    ],
    faqTitolo: 'Domande frequenti su DenQr Quiz',
    faq: [
      { question: 'I partecipanti devono registrarsi?', answer: 'No: inquadrano il QR e rispondono dal browser del telefono. Il nome lo scrivono solo se vogliono comparire in classifica.' },
      { question: 'Che tipi di domande posso fare?', answer: 'Domande a scelta multipla, con da 2 a 4 risposte, e domande vero/falso, ognuna con la sua risposta giusta.' },
      { question: 'Posso modificare il quiz dopo aver stampato il QR?', answer: 'Sì: il QR è dinamico, quindi domande e testi si cambiano quando vuoi e il codice stampato resta lo stesso.' },
      { question: 'Quanti quiz posso creare?', answer: 'Il primo quiz è gratis. Starter ne include 3 attivi, Pro 10.' },
    ],
    finaleTitolo: 'Il tuo primo quiz è gratis.',
    finaleTesto: 'Lo prepari, lo provi nell’anteprima e lo pubblichi. Con Starter hai 3 quiz attivi, con Pro 10.',
  },

  vote: {
    path: '/denqr-vote',
    nome: 'DenQr Vote: votazioni con QR Code',
    metaTitle: 'Votazioni e sondaggi live con QR Code',
    metaDescription:
      'Fai votare il pubblico inquadrando un QR: risultati in diretta sullo schermo, un voto per persona, voto anonimo o con nome. Per assemblee, eventi e classi.',
    badge: 'DENQR VOTE',
    icona: Vote,
    heroTitolo: 'Una domanda, un QR.',
    heroAccento: 'Risultati in diretta.',
    heroSottotitolo:
      'Fai una domanda al pubblico, mostra il QR e guarda i voti arrivare sullo schermo mentre le persone votano dal telefono.',
    crea: '/dashboard/vote/nuovo',
    ctaLabel: 'Crea una votazione',
    fiducia: ['Un voto per persona', 'Risultati a schermo intero', 'Gratis per la prima votazione'],
    passiTitolo: 'Dalla domanda al risultato in tre passi',
    passi: [
      { titolo: 'Scrivi la domanda', testo: 'Aggiungi le risposte possibili e scegli se il voto è anonimo, con il nome o con verifica via email.' },
      { titolo: 'Mostra il QR', testo: 'Sullo schermo della sala, su un cartello o in una presentazione: chi lo inquadra vota dal telefono.' },
      { titolo: 'Guarda i voti salire', testo: 'I risultati si aggiornano da soli ogni pochi secondi. Aprili a schermo intero e chiudi la votazione quando vuoi.' },
    ],
    vantaggiTitolo: 'Niente mani alzate.',
    vantaggiAccento: 'Solo voti contati bene.',
    vantaggiTesto: 'I voti li conta il server, non il browser: ognuno vota una volta e il risultato è quello vero.',
    vantaggi: [
      { icona: Maximize, titolo: 'Schermo intero', testo: 'I risultati in grande, da proiettare in sala mentre si vota.' },
      { icona: ShieldCheck, titolo: 'Un voto a testa', testo: 'Un voto per telefono e, se vuoi, verifica via email: un voto per indirizzo.' },
      { icona: Lock, titolo: 'Anonimo o con nome', testo: 'Decidi tu: voto segreto oppure con il nome, che vedi solo tu.' },
      { icona: Timer, titolo: 'Chiusura automatica', testo: 'Imposta data e ora di chiusura, oppure chiudi la votazione con un clic.' },
    ],
    usiTitolo: 'Dove lo usi',
    usi: [
      'Assemblee di condominio, associazioni e soci',
      'Domande al pubblico durante conferenze ed eventi',
      'Scelte di classe e consigli degli studenti',
      'Sondaggi veloci in riunione',
      'Premi del pubblico e concorsi',
    ],
    faqTitolo: 'Domande frequenti su DenQr Vote',
    faq: [
      { question: 'Come evito che qualcuno voti due volte?', answer: 'Ogni telefono vota una volta sola. Per le votazioni importanti puoi attivare la verifica via email: arriva un codice e vale un voto per indirizzo.' },
      { question: 'Il voto può essere anonimo?', answer: 'Sì. Puoi anche chiedere il nome a chi vota: lo vedi solo tu nella dashboard, mai il pubblico.' },
      { question: 'Posso mostrare i risultati in sala?', answer: 'Sì: apri i risultati a schermo intero e proiettali. Si aggiornano da soli mentre arrivano i voti.' },
      { question: 'Quante votazioni posso creare?', answer: 'La prima votazione è gratis. Starter ne include 5 attive, Pro 20.' },
    ],
    finaleTitolo: 'La tua prima votazione è gratis.',
    finaleTesto: 'La prepari in un minuto e la provi nell’anteprima. Con Starter hai 5 votazioni attive, con Pro 20.',
  },

  idealab: {
    path: '/denqr-idealab',
    nome: 'DenQr IdeaLab: cassetta delle idee con QR Code',
    metaTitle: 'Cassetta delle idee e dei suggerimenti con QR Code',
    metaDescription:
      'Raccogli idee e suggerimenti con un QR, anche in forma anonima: categorie, voti della community e risposte via email. Per aziende, scuole e negozi.',
    badge: 'DENQR IDEALAB',
    icona: Lightbulb,
    heroTitolo: 'La cassetta delle idee',
    heroAccento: 'diventa un QR.',
    heroSottotitolo:
      'Dipendenti, studenti o clienti inquadrano il QR e lasciano un’idea o un suggerimento, anche in forma anonima. Tu le leggi, le approvi e le fai votare.',
    crea: '/dashboard/idealab/nuovo',
    ctaLabel: 'Crea la tua cassetta delle idee',
    fiducia: ['Anche in forma anonima', 'Idee votate dalla community', 'Gratis per il primo spazio'],
    passiTitolo: 'Dalla scatola di cartone al QR in tre passi',
    passi: [
      { titolo: 'Crea lo spazio', testo: 'Dai un titolo, scegli se accettare idee anonime, aggiungi le categorie e personalizza l’intestazione.' },
      { titolo: 'Appendi il QR', testo: 'In bacheca, in mensa, alla cassa o nella newsletter: chi lo inquadra scrive la sua idea dal telefono.' },
      { titolo: 'Leggi e rispondi', testo: 'Le idee arrivano in dashboard. Approvi quelle da pubblicare, la community le vota e chi le ha proposte riceve un’email.' },
    ],
    vantaggiTitolo: 'Le idee migliori',
    vantaggiAccento: 'arrivano da chi c’è ogni giorno.',
    vantaggiTesto: 'Un QR al posto della scatola: le proposte non si perdono e tutti vedono quelle scelte.',
    vantaggi: [
      { icona: EyeOff, titolo: 'Anche anonimo', testo: 'Chi non vuole firmarsi può inviare l’idea in forma anonima: così arrivano anche quelle scomode.' },
      { icona: ThumbsUp, titolo: 'Voti della community', testo: 'Le idee pubblicate si possono votare: vedi subito quali piacciono di più.' },
      { icona: Filter, titolo: 'Categorie e moderazione', testo: 'Ordina le proposte per tema e pubblica solo quelle che approvi.' },
      { icona: Mail, titolo: 'Risposte via email', testo: 'Chi lascia un indirizzo riceve la conferma e sa quando la sua idea viene approvata.' },
    ],
    usiTitolo: 'Dove lo usi',
    usi: [
      'Suggerimenti dei dipendenti in ufficio e in fabbrica',
      'Proposte di studenti e genitori a scuola',
      'Idee dei clienti in negozio o al ristorante',
      'Partecipazione dei cittadini per il comune',
      'Proposte di soci e volontari nelle associazioni',
    ],
    faqTitolo: 'Domande frequenti su DenQr IdeaLab',
    faq: [
      { question: 'Si possono inviare idee in forma anonima?', answer: 'Sì, se lo attivi: chi scrive sceglie se firmarsi o restare anonimo. Le idee anonime non contengono né nome né email.' },
      { question: 'Le idee vengono pubblicate subito?', answer: 'Decidi tu: possono comparire subito tra le idee della community oppure solo dopo la tua approvazione.' },
      { question: 'Posso esportare le idee?', answer: 'Sì: con il piano Pro scarichi tutte le idee in CSV, da aprire in Excel o Fogli Google.' },
      { question: 'Quanto costa?', answer: 'Il primo spazio è gratis, con 20 idee. Starter include 3 spazi e 200 idee, Pro 10 spazi e idee illimitate.' },
    ],
    finaleTitolo: 'La tua cassetta delle idee è gratis.',
    finaleTesto: 'Il primo spazio raccoglie fino a 20 idee. Con Starter hai 3 spazi e 200 idee, con Pro 10 spazi e idee illimitate.',
  },
};

