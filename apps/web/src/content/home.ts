import {
  BarChart3,
  CalendarDays,
  Download,
  FileText,
  Infinity as InfinityIcon,
  QrCode,
  Star,
  Store,
  Tag,
  User,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/* =========================================================================
   CONTENUTI DELLA HOME
   ------------------------------------------------------------------------
   Tutti i testi della home stanno qui, non dentro i componenti: è il punto
   unico da tradurre il giorno in cui il sito diventa multilingua (oggi non
   c'è alcun sistema i18n nel progetto, quindi non ne introduciamo uno solo
   per questa pagina — ma la separazione testo/markup è già pronta).

   Regola: nessun numero e nessuna citazione inventata qui dentro. I dati
   della fascia statistiche sono fatti verificabili nel codice, non metriche
   di business (vedi `HOME_STATS`).
   ========================================================================= */

/* ---------------------------------------------------------------- Hero -- */

export const HOME_HERO = {
  /* Titolo alla Wise: corto, enorme, maiuscolo (il maiuscolo lo fa il CSS,
     il testo resta in minuscolo per le traduzioni). Dice la cosa che un QR
     stampato normalmente non può fare: cambiare dopo la stampa. */
  title: 'QR Code che cambiano con te.',
  /* L'H1 vero della pagina, piccolo sopra lo slogan: contiene le parole che
     si cercano su Google ("generatore QR Code gratis con logo"), lo slogan
     resta il titolo visivo ma come paragrafo. */
  seoTitle: 'Generatore di QR Code gratis con logo',
  /* Tre frasi, una per riga (variante C scelta il 7 ott 2026): si leggono a
     colpo d'occhio e ognuna è una promessa a sé. Ogni voce è una frase
     intera, così si traduce senza ricomporre un periodo. */
  leadPoints: [
    'Crea QR Code statici e dinamici in pochi secondi.',
    'Cambia la destinazione anche dopo la stampa.',
    'Scopri chi li scansiona.',
  ],
  ctaPrimary: { label: 'Crea il tuo QR Code', to: '/genera' },
  ctaSecondary: { label: 'Scopri come funziona', to: '#come-funziona' },
  trust: ['Nessuna carta di credito', 'Pronto in pochi secondi', 'Facile da gestire'],
  /* Demo animata attorno al telefono (25 nov 2026): al posto di quattro
     etichette statiche ("Crea in pochi secondi", "Personalizza"...) si vede
     il prodotto al lavoro. Il QR sul telefono resta identico mentre la
     destinazione cambia, e le scansioni salgono. I numeri sono d'esempio e
     la card lo dice ("Esempio"): non sono metriche vere. */
  demo: {
    destinationLabel: 'Destinazione del QR',
    updated: 'Cambiata senza ristampare',
    destinations: [
      { icon: UtensilsCrossed, title: 'Menu di stagione' },
      { icon: Tag, title: 'Promo del weekend' },
      { icon: Star, title: 'Lascia una recensione' },
    ],
    scansLabel: 'Scansioni oggi',
    exampleTag: 'Esempio',
    /** Punto di partenza del contatore d'esempio. */
    scansStart: 128,
  },
};

/* ------------------------------------------------- Menu rapido dei tipi -- */

/**
 * Scorciatoie ai tipi più richiesti. Icona, colore e rotta arrivano dal
 * registro (`mock/qrTypes.ts`): qui c'è solo lo slug e — dove serve — una
 * etichetta più esplicita di quella del registro. Uno slug inesistente o
 * ritirato viene semplicemente saltato, così il menu non può mai puntare a
 * una pagina 404.
 */
export const HOME_QR_MENU: { slug: string; label?: string }[] = [
  { slug: 'sito-web', label: 'Sito web' },
  { slug: 'menu', label: 'Menu digitale' },
  { slug: 'vcard', label: 'Biglietto da visita' },
  { slug: 'wifi', label: 'Wi-Fi' },
  { slug: 'telefono', label: 'Telefono' },
  { slug: 'whatsapp', label: 'WhatsApp' },
  { slug: 'recensioni', label: 'Recensioni' },
];

/* --------------------------------------------------------- Statistiche -- */

/**
 * Fascia numeri. Sono fatti verificabili nel prodotto (tipi a catalogo,
 * formati di export, prezzo d'ingresso, durata dei QR statici), NON metriche
 * di business: non abbiamo dati reali su scansioni, clienti o paesi, e
 * inventarli sarebbe una dichiarazione falsa in produzione.
 *
 * `value: null` = il numero viene calcolato a runtime dal registro dei tipi.
 */
export const HOME_STATS: {
  icon: LucideIcon;
  value: string | null;
  label: string;
  hint: string;
}[] = [
  { icon: QrCode, value: null, label: 'Tipi di QR Code', hint: 'Dal sito web al menu digitale' },
  { icon: FileText, value: '4', label: 'Formati di download', hint: 'PNG e SVG gratis, PDF ed EPS nei piani' },
  { icon: Wallet, value: '0 €', label: 'Per iniziare', hint: 'Nessuna carta richiesta' },
  { icon: InfinityIcon, value: '∞', label: 'Durata dei QR statici', hint: 'Non scadono mai' },
];

/* ------------------------------------------------- Loghi clienti (§ 7) -- */

/**
 * VUOTO DI PROPOSITO. La sezione "già scelto da…" si mostra da sé solo
 * quando qui dentro ci sono loghi veri e autorizzati: finché l'array è
 * vuoto il blocco non viene renderizzato.
 *
 * Per attivarla: metti i file in `public/loghi/` e aggiungi le voci qui.
 * Non rimettere nomi di aziende che non sono davvero clienti — la home
 * prima del redesign citava Coca-Cola, Nike, Samsung, Adobe e Amazon, che
 * non sono referenze reali e sono state tolte.
 */
export const HOME_CLIENT_LOGOS: { name: string; src: string }[] = [];

/* ---------------------------------------------------------- Soluzioni -- */

/**
 * "Un QR Code. Infiniti usi." organizzato per settore (25 nov 2026): prima
 * c'erano quattro icone e sei vantaggi generici ("Personalizzazione
 * completa", "Sicuro e affidabile") che ripetevano l'hero e le card sotto.
 * Ora si sceglie il proprio settore e si leggono tre risultati concreti,
 * i tipi di QR che servono e un pulsante che apre il builder giusto.
 *
 * Ogni frase descrive una cosa che il prodotto fa davvero: nessun numero
 * inventato. Le foto sono quelle delle pagine /genera (Higgsfield, senza
 * testo), riusate qui.
 */
export interface HomeSettore {
  id: string;
  icon: LucideIcon;
  label: string;
  title: string;
  outcomes: string[];
  /** Slug dei tipi consigliati: uno slug ritirato sparisce da solo. */
  types: string[];
  cta: { label: string; slug: string };
  photo: string;
  alt: string;
}

export const HOME_ESIGENZE = {
  titleBefore: 'Un QR Code.',
  titleAccent: 'Infiniti usi.',
  lead: 'Scegli il tuo settore e guarda cosa cambia in concreto.',
  typesLabel: 'I QR Code che ti servono',
  sectors: [
    {
      id: 'ristoranti',
      icon: UtensilsCrossed,
      label: 'Ristoranti',
      title: 'Il menu sul tavolo, sempre aggiornato.',
      outcomes: [
        'Cambi piatti e prezzi in un minuto, senza ristampare i menu.',
        'Un QR sul conto porta i clienti alle tue recensioni.',
        'Il Wi-Fi si collega con una scansione, senza dettare la password.',
      ],
      types: ['menu', 'recensioni', 'wifi'],
      cta: { label: 'Crea il QR del menu', slug: 'menu' },
      photo: '/page-hero/foto-menu.webp',
      alt: 'Uno chef sorridente mostra un cartoncino con un QR Code',
    },
    {
      id: 'negozi',
      icon: Store,
      label: 'Negozi',
      title: 'La vetrina che cambia quando vuoi tu.',
      outcomes: [
        'Cambi l’offerta in vetrina: il QR stampato resta lo stesso.',
        'Porti chi passa sul tuo sito, su Instagram o su WhatsApp.',
        'Vedi quante persone scansionano e in quali giorni.',
      ],
      types: ['sito-web', 'coupon', 'whatsapp', 'instagram'],
      cta: { label: 'Crea il QR del tuo negozio', slug: 'sito-web' },
      photo: '/page-hero/foto-recensioni.webp',
      alt: 'Un negoziante con il grembiule e un QR Code nel taschino',
    },
    {
      id: 'professionisti',
      icon: User,
      label: 'Professionisti',
      title: 'Il biglietto da visita che non finisce nel cassetto.',
      outcomes: [
        'Chi scansiona salva il tuo contatto in rubrica con un tocco.',
        'Telefono, email, sito e LinkedIn in un solo QR.',
        'Cambi numero o ufficio? Aggiorni il QR dinamico, non ristampi.',
      ],
      types: ['vcard', 'linkedin', 'email'],
      cta: { label: 'Crea il tuo biglietto digitale', slug: 'vcard' },
      photo: '/page-hero/foto-business.webp',
      alt: 'Un professionista sorridente porge un biglietto da visita con un QR Code',
    },
    {
      id: 'eventi',
      icon: CalendarDays,
      label: 'Eventi',
      title: 'Locandine e inviti che restano attuali.',
      outcomes: [
        'Con una scansione data, orari e luogo finiscono nel calendario.',
        'Il programma in PDF resta aggiornato: cambi il file, non il QR.',
        'La posizione apre la mappa sul telefono di chi arriva.',
      ],
      types: ['evento', 'posizione', 'file'],
      cta: { label: 'Crea il QR del tuo evento', slug: 'evento' },
      photo: '/page-hero/foto-evento.webp',
      alt: 'Una donna a una festa mostra un invito con un QR Code',
    },
  ] satisfies HomeSettore[],
};

/* ------------------------------------------------------------ 3 passi -- */

export const HOME_STEPS_TITLE = 'Tre passi, zero fatica';
export const HOME_STEPS_SUBTITLE =
  'Dal tipo di contenuto al file pronto da stampare: crei un QR Code con il tuo marchio in pochi secondi, gratis.';

export const HOME_STEPS = [
  {
    label: 'Step 1',
    title: 'Scegli il QR e inserisci i dati',
    description:
      'Scegli il tipo di QR Code che vuoi creare dal menu (Sito web, vCard, WiFi, File, Pagina link e molti altri) e inserisci i dati o il contenuto da condividere.\n\nScegli Statico per un QR gratuito e permanente, oppure Dinamico per un codice modificabile e tracciabile nel tempo.',
    image: '/steps/step-scegli.webp',
    blob: 'bg-yellow-100',
  },
  {
    label: 'Step 2',
    title: 'Personalizza il tuo QR Code',
    description:
      'Rendi il tuo QR Code unico con lo strumento di personalizzazione integrato: scegli pattern, occhi, colori e cornice, e carica il tuo logo.\n\nPuoi anche partire da un template pronto e salvarlo per riutilizzarlo in futuro.',
    image: '/steps/step-personalizza.webp',
    blob: 'bg-yellow-100',
  },
  {
    label: 'Step 3',
    title: 'Scarica e condividi il tuo QR Code',
    description:
      'Guarda l’anteprima dal vivo (quello che vedi è esattamente quello che ottieni) e quando sei soddisfatto scarica il tuo QR Code in PNG, SVG o PDF.\n\nSe è dinamico, arriva anche con una pagina di statistiche per monitorare ogni scansione.',
    image: '/steps/step-scarica.webp',
    blob: 'bg-yellow-100',
  },
];

/* ---------------------------------------------------------- Analytics -- */

export const HOME_ANALYTICS = {
  badge: 'Dati in tempo reale',
  titleBefore: 'Ogni scansione,',
  titleAccent: 'in chiaro.',
  lead: 'Ogni QR Code dinamico ha la sua pagina di statistiche: scopri quante volte viene scansionato, da dove e con quale dispositivo, e capisci cosa funziona davvero nelle tue campagne.',
  /* Le tre card "QR dinamici / Personalizzazione / Sicurezza" che stavano
     sotto questa sezione sono state tolte il 25 nov 2026: ripetevano l'hero
     e il builder. Quello che dicevano di nuovo (modifica dopo la stampa,
     password e scadenze) è entrato qui, nell'elenco. */
  features: [
    'Andamento delle scansioni giorno per giorno',
    'Dispositivi, paesi e città di provenienza',
    'Cambi la destinazione senza ristampare il QR',
    'Password, scadenza e limite di scansioni',
    'Esportazione dei dati',
  ],
  cta: { label: 'Inizia a monitorare', to: '/registrati' },
  /** Etichetta onesta sul mockup: i numeri mostrati sono d'esempio. */
  demoNote: 'Dati dimostrativi',
  /** Il QR d'esempio aperto nel mockup della dashboard. */
  mock: {
    qrName: 'Menu del ristorante',
    destination: 'Menu di stagione',
    edit: 'Modifica',
    status: 'Attivo',
    kind: 'Dinamico',
    period: 'Ultimi 30 giorni',
  },
};

/* ------------------------------------------------- Tutti i tipi di QR -- */

/**
 * Griglia "Tutti i tipi di QR Code" in fondo alla home. Slug soltanto: nome,
 * icona, colore proprietario e descrizione arrivano dal registro
 * (`mock/qrTypes.ts`), come per `HOME_QR_MENU` — un'unica fonte di verità.
 */
/* La griglia ora ha categorie e ricerca (25 nov 2026): senza filtri mostra
   questi tipi, i più richiesti; con una categoria o una ricerca mostra
   tutto il catalogo filtrato. */
export const HOME_ALL_TYPES_GRID = [
  'sito-web',
  'vcard',
  'wifi',
  'whatsapp',
  'instagram',
  'facebook',
  'youtube',
  'file',
  'email',
  'sms',
  'posizione',
  'linkedin',
  'tiktok',
  'app-store',
];

export const HOME_ALL_TYPES = {
  badge: 'Il catalogo completo',
  titleBefore: 'Un QR per',
  titleAccent: 'ogni cosa.',
  lead: 'Scegli il tipo più adatto al tuo progetto e inizia subito. Crea, personalizza e condividi in pochi click.',
  /** Sotto al numero di tipi attivi (calcolato a runtime, vedi il componente). */
  miniCardLabel: 'Un unico strumento',
  annotation: 'Una soluzione per ogni idea',
  more: { label: 'E molto altro', hint: 'Scopri l’intero catalogo' },
  cta: { label: 'Vedi tutti i tipi di QR Code', to: '/genera' },
};

/* ---------------------------------------------------------- CTA finale -- */

export const HOME_FINAL_CTA = {
  badge: 'Pronto a iniziare?',
  title: 'Crea oggi il tuo primo QR Code.',
  lead: 'Crea, personalizza, condividi e monitora i tuoi QR Code con DenQr. Si parte gratis, senza carta di credito.',
  ctaPrimary: { label: 'Inizia gratis', to: '/registrati' },
  ctaSecondary: { label: 'Vedi i piani', to: '/prezzi' },
  bullets: [
    { icon: Zap, label: 'Attivo in pochi secondi' },
    { icon: Download, label: 'Download gratis in PNG e SVG' },
    { icon: BarChart3, label: 'Statistiche incluse sui dinamici' },
  ],
};
