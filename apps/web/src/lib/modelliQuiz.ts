import type { DomandaQuiz, QuizData, TemaQuiz } from '@qrv/core';

/**
 * Modelli pronti per DenQr Quiz: uno stile grafico (`tema`) e cinque domande
 * già scritte, con la risposta giusta. Cinque perché entrano anche nel piano
 * Free. Testi in italiano: si traducono con `quizTradotto` scegliendo il
 * modello dall'area riservata in un'altra lingua.
 */
export interface ModelloQuiz {
  id: string;
  nome: string;
  categoria: 'Svago' | 'Lavoro' | 'Scuola' | 'Eventi';
  descrizione: string;
  dati: Pick<QuizData, 'title' | 'description' | 'domande' | 'tema' | 'classifica'>;
}

const m = (id: string, testo: string, opzioni: string[], corretta: number): DomandaQuiz => ({ id, tipo: 'multipla', testo, opzioni, corretta });
const vf = (id: string, testo: string, vero: boolean): DomandaQuiz => ({ id, tipo: 'vf', testo, opzioni: [], corretta: vero ? 0 : 1 });

/** Nome mostrato degli stili, anche per chi cambia stile nell'editor. */
export const NOMI_TEMI: Record<TemaQuiz, string> = {
  denqr: 'Classico',
  arcade: 'Arcade',
  semaforo: 'Semaforo',
  lavagna: 'Lavagna',
  notte: 'Serata quiz',
  pastello: 'Pastello',
  ufficio: 'Ufficio',
};

export const MODELLI_QUIZ: ModelloQuiz[] = [
  {
    id: 'cultura-generale',
    nome: 'Arcade',
    categoria: 'Svago',
    descrizione: "Stile sala giochi anni '80, per sfide tra amici, feste e giochi a premi.",
    dati: {
      tema: 'arcade',
      classifica: true,
      title: 'Quiz di cultura generale',
      description: 'Cinque domande su storia, scienza e geografia. Sfida gli amici e scala la classifica!',
      domande: [
        m('a1', 'Qual è il pianeta più grande del Sistema solare?', ['Saturno', 'Giove', 'Nettuno', 'Terra'], 1),
        m('a2', "In che anno l'uomo è arrivato sulla Luna per la prima volta?", ['1965', '1969', '1972', '1980'], 1),
        m('a3', "Qual è l'oceano più grande della Terra?", ['Atlantico', 'Indiano', 'Pacifico', 'Artico'], 2),
        vf('a4', 'La Grande Muraglia cinese si vede a occhio nudo dalla Luna.', false),
        m('a5', 'Chi ha dipinto la Gioconda?', ['Michelangelo', 'Raffaello', 'Leonardo da Vinci', 'Caravaggio'], 2),
      ],
    },
  },
  {
    id: 'sicurezza',
    nome: 'Semaforo',
    categoria: 'Lavoro',
    descrizione: 'Per corsi e ripassi sulla sicurezza: il semaforo accompagna chi risponde.',
    dati: {
      tema: 'semaforo',
      title: 'Quiz sulla sicurezza',
      description: 'Cinque domande per ripassare le regole di sicurezza. Rispondi con calma: conta la risposta giusta, non la velocità.',
      domande: [
        m('s1', "Cosa fai per prima cosa se senti l'allarme antincendio?", ['Finisco quello che sto facendo', "Raggiungo l'uscita di emergenza più vicina", "Prendo l'ascensore", 'Aspetto istruzioni alla scrivania'], 1),
        vf('s2', "In caso di incendio si può usare l'ascensore.", false),
        m('s3', 'Di che colore sono di solito i cartelli delle uscite di emergenza?', ['Rossi', 'Gialli', 'Verdi', 'Blu'], 2),
        m('s4', 'A cosa servono i dispositivi di protezione individuale (DPI)?', ['A proteggere chi lavora dai rischi', 'A riconoscere i visitatori', 'A segnalare le uscite', 'A spegnere gli incendi'], 0),
        m('s5', 'Se vedi un collega ferito, cosa fai per prima cosa?', ['Lo sposto subito', 'Avviso gli addetti al primo soccorso o chiamo il 112', 'Gli do da bere', 'Torno al lavoro'], 1),
      ],
    },
  },
  {
    id: 'scienze',
    nome: 'Lavagna',
    categoria: 'Scuola',
    descrizione: 'Per la classe: lavagna, gessetti e quaderno a quadretti.',
    dati: {
      tema: 'lavagna',
      title: 'Quiz di scienze',
      description: "Un ripasso veloce per la classe: cinque domande sul corpo umano, l'acqua e le piante.",
      domande: [
        m('l1', "Qual è la formula chimica dell'acqua?", ['CO₂', 'H₂O', 'O₂', 'NaCl'], 1),
        m('l2', 'Che cosa producono le piante con la fotosintesi?', ['Ossigeno', 'Azoto', 'Plastica', 'Sale'], 0),
        vf('l3', 'Il cuore umano ha quattro cavità.', true),
        m('l4', "A quanti gradi bolle l'acqua al livello del mare?", ['50 °C', '90 °C', '100 °C', '120 °C'], 2),
        m('l5', "Qual è l'organo più grande del corpo umano?", ['Il fegato', 'La pelle', 'Il cervello', 'I polmoni'], 1),
      ],
    },
  },
  {
    id: 'serata-quiz',
    nome: 'Serata quiz',
    categoria: 'Eventi',
    descrizione: 'Per locali ed eventi: cielo stellato e classifica per chi vince la serata.',
    dati: {
      tema: 'notte',
      classifica: true,
      title: 'Serata quiz: musica e cinema',
      description: 'Il quiz della serata! Rispondi dal telefono: vince chi fa più punti, a parità il più veloce.',
      domande: [
        m('n1', 'Quale gruppo ha pubblicato l’album «Abbey Road»?', ['The Rolling Stones', 'The Beatles', 'Queen', 'Pink Floyd'], 1),
        m('n2', 'Chi ha diretto il film «Titanic» del 1997?', ['Steven Spielberg', 'James Cameron', 'Ridley Scott', 'Christopher Nolan'], 1),
        vf('n3', 'Freddie Mercury era il cantante dei Queen.', true),
        m('n4', 'Quanti tasti ha un pianoforte standard?', ['66', '76', '88', '100'], 2),
        m('n5', 'In quale saga si dice «Che la Forza sia con te»?', ['Star Trek', 'Star Wars', 'Matrix', 'Avatar'], 1),
      ],
    },
  },
  {
    id: 'ambiente',
    nome: 'Pastello',
    categoria: 'Eventi',
    descrizione: 'Colori morbidi per temi leggeri: ambiente, benessere, curiosità.',
    dati: {
      tema: 'pastello',
      title: 'Quiz green: ambiente e riciclo',
      description: 'Quanto ne sai di riciclo e risparmio di energia? Cinque domande per scoprirlo.',
      domande: [
        m('p1', 'Quanto tempo serve perché una bottiglia di plastica si degradi in natura?', ['Un mese', 'Un anno', 'Dieci anni', 'Centinaia di anni'], 3),
        vf('p2', 'Il vetro si può riciclare tante volte senza perdere qualità.', true),
        m('p3', 'Quale di queste fonti di energia è rinnovabile?', ['Carbone', 'Petrolio', 'Energia solare', 'Gas naturale'], 2),
        m('p4', 'Qual è il modo migliore per ridurre i rifiuti?', ['Usare oggetti riutilizzabili', 'Comprare più confezioni', 'Bruciare la plastica', 'Usare piatti usa e getta'], 0),
        vf('p5', 'Un caricabatterie lasciato nella presa senza telefono non consuma mai energia.', false),
      ],
    },
  },
  {
    id: 'onboarding',
    nome: 'Ufficio',
    categoria: 'Lavoro',
    descrizione: "Per l'inserimento dei nuovi colleghi e la formazione interna.",
    dati: {
      tema: 'ufficio',
      title: 'Benvenuto in squadra!',
      description: 'Cinque domande per partire con il piede giusto: sicurezza dei dati, strumenti e a chi chiedere aiuto.',
      domande: [
        m('u1', "Ricevi un'email che ti chiede la password con urgenza. Cosa fai?", ['Rispondo con la password', 'La segnalo al reparto IT senza aprire i link', "Inoltro l'email ai colleghi", 'Apro il link per controllare'], 1),
        vf('u2', 'Quando ti allontani dalla scrivania è bene bloccare il computer.', true),
        m('u3', 'Nei primi giorni hai un dubbio sul tuo lavoro: a chi lo chiedi?', ['Al tuo responsabile o al collega di riferimento', 'A nessuno', 'A un cliente', 'Cerco da solo per settimane'], 0),
        m('u4', 'Quale password è più sicura?', ['123456', 'Il tuo nome', 'Una frase lunga con numeri e simboli', 'password'], 2),
        vf('u5', 'I dati dei clienti si possono condividere liberamente sui social.', false),
      ],
    },
  },
];

export const modelloQuiz = (id: string | null | undefined) => MODELLI_QUIZ.find((x) => x.id === id) ?? null;
