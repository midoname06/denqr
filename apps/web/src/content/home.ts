import {
  BarChart3,
  Download,
  Palette,
  RefreshCw,
  Share2,
  ShieldCheck,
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
  badge: 'Il modo più intelligente di usare i QR Code',
  /* Il titolo è spezzato perché una parte va evidenziata: il markup della
     sottolineatura gialla vive nel componente, il testo resta qui. */
  titleBefore: 'Crea connessioni',
  titleHighlight: 'più forti',
  titleAfter: 'con i QR Code.',
  lead: 'Genera, personalizza e gestisci QR Code dinamici e statici. Traccia ogni scansione e trasforma ogni interazione in un risultato misurabile.',
  ctaPrimary: { label: 'Crea il tuo QR Code', to: '#builder' },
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
  { slug: 'piu-links', label: 'Social e link' },
  { slug: 'file', label: 'File e documenti' },
  { slug: 'musica', label: 'Musica' },
];

/* ------------------------------------------------------ Scheda tecnica -- */

/**
 * Riga di specifiche. Prima erano quattro numeroni in griglia, cioè il
 * cliché delle landing SaaS: tolti. Ora è una riga sola che si legge come la
 * targhetta tecnica di un prodotto, dove ogni voce è un dato verificabile nel
 * codice (tipi a catalogo, formati di export, prezzo d'ingresso, durata dei
 * QR statici) e non una metrica di business inventata.
 *
 * `value: null` = il dato viene contato a runtime dal registro dei tipi.
 */
export const HOME_SPECS: { value: string | null; rest: string }[] = [
  { value: null, rest: 'tipi di QR Code' },
  { value: 'PNG, SVG, PDF', rest: 'in download' },
  { value: '0 €', rest: 'per iniziare, senza carta' },
  { value: 'Nessuna scadenza', rest: 'sui QR statici' },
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
 * Le voci non sono più spunte generiche ma coppie "cosa fai / cosa ottieni":
 * su una pagina che deve convincere un ristoratore, "Personalizzazione
 * completa" non dice nulla, "il logo del locale dentro al codice" sì.
 */
export const HOME_SOLUTIONS = {
  titleBefore: 'Un codice.',
  titleAccent: 'Tutto quello che ci metti dentro.',
  lead: 'Il menu sul tavolo, il biglietto da visita, la rete WiFi del negozio, il listino da mandare ai clienti. Stesso generatore, stesso file pronto per la stampa.',
  rows: [
    { term: 'Al tavolo', detail: 'Menu digitale che aggiorni senza ristampare il segnaposto' },
    { term: 'In vetrina', detail: 'Orari, recensioni o listino dietro un codice sul vetro' },
    { term: 'Sul biglietto', detail: 'Contatti che finiscono in rubrica con una scansione' },
    { term: 'Sul volantino', detail: 'Destinazione modificabile anche dopo la stampa' },
  ],
  cta: { label: 'Scopri tutti i tipi di QR', to: '/genera' },
  captionMain: 'Segnaposto e menu con codice DenQr, pronti per il tavolo',
  captionInset: 'Biglietti da visita stampati con bordi navy e oro',
};

/* ------------------------------------------------------------ 3 passi -- */

export const HOME_STEPS_TITLE = 'Come creare un QR Code gratuito';
export const HOME_STEPS_SUBTITLE =
  'Usa il nostro generatore per creare QR Code brandizzati in pochi secondi.';

export const HOME_STEPS = [
  {
    label: 'Step 1',
    title: 'Scegli il QR e inserisci i dati',
    description:
      'Scegli il tipo di QR Code che vuoi creare dal menu — Sito web, vCard, WiFi, File, Pagina link e molti altri — e inserisci i dati o il contenuto da condividere.\n\nScegli Statico per un QR gratuito e permanente, oppure Dinamico per un codice modificabile e tracciabile nel tempo.',
    image: '/steps/step-scegli.webp',
    width: 682,
    height: 832,
    blob: 'bg-yellow-100',
  },
  {
    label: 'Step 2',
    title: 'Personalizza il tuo QR Code',
    description:
      'Rendi il tuo QR Code unico con lo strumento di personalizzazione integrato: scegli pattern, occhi, colori e cornice, e carica il tuo logo.\n\nPuoi anche partire da un template pronto e salvarlo per riutilizzarlo in futuro.',
    image: '/steps/step-personalizza.webp',
    width: 853,
    height: 742,
    blob: 'bg-red-100',
  },
  {
    label: 'Step 3',
    title: 'Scarica e condividi il tuo QR Code',
    description:
      'Guarda l’anteprima dal vivo — quello che vedi è esattamente quello che ottieni — e quando sei soddisfatto scarica il tuo QR Code in PNG, SVG o PDF.\n\nSe è dinamico, arriva anche con una pagina di statistiche per monitorare ogni scansione.',
    image: '/steps/step-scarica.webp',
    width: 1083,
    height: 672,
    blob: 'bg-indigo-100',
  },
];

/* ---------------------------------------------------------- Analytics -- */

export const HOME_ANALYTICS = {
  titleBefore: 'Dopo la stampa',
  titleAccent: 'sai cosa succede.',
  lead: 'Ogni QR Code dinamico ha la sua pagina di statistiche: quante volte è stato scansionato, in che giorni, da quali città e con quale telefono.',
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
    link: { label: 'Scopri i piani', to: '/prezzi' },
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

/* ---------------------------------------------------------- CTA finale -- */

export const HOME_FINAL_CTA = {
  title: 'Crea oggi il tuo primo QR Code.',
  lead: 'Crea, personalizza, condividi e monitora i tuoi QR Code con DenQr. Si parte gratis, senza carta di credito.',
  ctaPrimary: { label: 'Inizia gratis', to: '/registrati' },
  ctaSecondary: { label: 'Vedi i piani', to: '/prezzi' },
  bullets: [
    { icon: Zap, label: 'Attivo in pochi secondi' },
    { icon: Download, label: 'Download in PNG, SVG e PDF' },
    { icon: BarChart3, label: 'Statistiche incluse sui dinamici' },
  ],
};
