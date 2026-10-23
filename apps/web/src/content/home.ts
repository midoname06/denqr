import {
  BarChart3,
  CalendarDays,
  Download,
  FileText,
  Infinity as InfinityIcon,
  Palette,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  Store,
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

export interface HomeFloatingCard {
  icon: LucideIcon;
  label: string;
  /** Posizione sulla colonna visual, in percentuale del contenitore. */
  position: string;
}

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
  cards: [
    { icon: Zap, label: 'Crea in pochi secondi', position: 'top-[8%] -left-2 lg:-left-6' },
    { icon: Palette, label: 'Personalizza il QR', position: 'top-[30%] -right-1 lg:-right-6' },
    { icon: BarChart3, label: 'Traccia i risultati', position: 'bottom-[26%] -left-3 lg:-left-8' },
    { icon: Share2, label: 'Condividi ovunque', position: 'bottom-[8%] right-0 lg:-right-4' },
  ] satisfies HomeFloatingCard[],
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
  { icon: FileText, value: '3', label: 'Formati di download', hint: 'PNG, SVG e PDF' },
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
 * "Un QR Code. Infinite possibilità." — chi lo usa (`useCases`, quattro
 * ambiti reali coperti dal catalogo tipi) e cosa ottiene (`bullets`, sei
 * voci in due colonne). I colori dei quattro ambiti riprendono quelli già
 * assegnati ai tipi di QR corrispondenti nel registro (`mock/qrTypes.ts`:
 * vCard `#7C3AED`, Menu `#22C55E`* , Business Page `#0EA5E9`, Evento
 * `#FD292C`) — non è una palette nuova, è la stessa logica "colore
 * proprietario per contenuto" già in uso lì.
 * (* il verde non è nel registro: il tipo Menu usa il giallo di marca, qui
 * useremmo lo stesso giallo dell'icon-tile sotto e sparirebbe — il verde
 * del sistema, già presente per gli stati "attivo/sicuro", è la scelta più
 * vicina che resta dentro la palette esistente.)
 */
export const HOME_SOLUTIONS = {
  badge: 'Soluzioni per ogni esigenza',
  titleBefore: 'Un QR Code.',
  titleAccent: 'Infiniti usi.',
  lead: 'Che tu abbia un ristorante, un negozio, uno studio professionale o un progetto personale, DenQr ti dà gli strumenti per comunicare in modo semplice, veloce ed efficace: dal menu al tavolo al biglietto da visita digitale.',
  useCases: [
    { icon: UtensilsCrossed, color: '#22C55E', label: 'Ristoranti', hint: 'Menu digitale' },
    { icon: Store, color: '#0EA5E9', label: 'Negozi', hint: 'Promuovi il tuo brand' },
    { icon: User, color: '#7C3AED', label: 'Professionisti', hint: 'Biglietti da visita' },
    { icon: CalendarDays, color: '#FD292C', label: 'Eventi', hint: 'Info e registrazioni' },
  ],
  bullets: [
    'QR Code dinamici e statici',
    'Personalizzazione completa',
    'Statistiche in tempo reale',
    'Sicuro, affidabile e sempre online',
    'Nessuna app richiesta per scansionare',
    'Condivisione e stampa in PNG, SVG o PDF',
  ],
  cta: { label: 'Vedi tutti i tipi di QR Code', to: '/genera' },
  ctaSecondary: { label: 'Scopri come funziona', to: '#come-funziona' },
  /* Testo sovrapposto in HTML al cartoncino bianco della foto (vedi
     `solutions-scene.webp` sotto): niente testo nella foto stessa, così la
     scritta si traduce senza rigenerare lo scatto. */
  standeeLabel: 'Scansiona il menu',
  captionMain: 'Un tavolo da ristorante con un QR Code DenQr in piedi accanto a uno smartphone',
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
  features: [
    'Andamento delle scansioni giorno per giorno',
    'Filtri per periodo e posizione',
    'Dispositivi e sistemi operativi',
    'Paesi e città di provenienza',
    'Esportazione dei dati',
  ],
  cta: { label: 'Inizia a monitorare', to: '/registrati' },
  /** Etichetta onesta sul mockup: i numeri mostrati sono d'esempio. */
  demoNote: 'Dati dimostrativi',
};

/* ------------------------------------------------------ Card funzioni -- */

export const HOME_FEATURES = [
  {
    icon: RefreshCw,
    color: '#3D5DF9',
    title: 'QR Code dinamici',
    description:
      'Cambia la destinazione di un QR Code anche dopo averlo stampato. Il codice resta lo stesso, il contenuto lo aggiorni quando vuoi.',
    link: { label: 'Vedi i piani', to: '/prezzi' },
  },
  {
    icon: Palette,
    color: '#FD292C',
    title: 'Personalizzazione',
    description:
      'Colori, logo, forma dei moduli, occhi e cornici: costruisci un QR Code che somiglia al tuo marchio, non a tutti gli altri.',
    link: { label: 'Provalo ora', to: '#builder' },
  },
  {
    icon: ShieldCheck,
    color: '#22C55E',
    title: 'Sicurezza e affidabilità',
    description:
      'Protezione con password, scadenze e limiti di scansione sui QR dinamici, con i tuoi dati trattati secondo il GDPR.',
    link: { label: 'Come trattiamo i dati', to: '/privacy' },
  },
];

/* ------------------------------------------------- Tutti i tipi di QR -- */

/**
 * Griglia "Tutti i tipi di QR Code" in fondo alla home. Slug soltanto: nome,
 * icona, colore proprietario e descrizione arrivano dal registro
 * (`mock/qrTypes.ts`), come per `HOME_QR_MENU` — un'unica fonte di verità.
 */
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
