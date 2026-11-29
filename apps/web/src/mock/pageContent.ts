import {
  Award,
  BadgeCheck,
  BarChart3,
  Bookmark,
  Briefcase,
  Building2,
  CalendarDays,
  Camera,
  Clock,
  CreditCard,
  Download,
  FileText,
  Gauge,
  Globe,
  Heart,
  Image as ImageIcon,
  Link2,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  MousePointerClick,
  Music,
  Palette,
  PenLine,
  Play,
  Printer,
  QrCode,
  RefreshCw,
  Rocket,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Tags,
  Ticket,
  TrendingUp,
  UserPlus,
  Users,
  UtensilsCrossed,
  Wifi,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { QrTypeDefinition } from './qrTypes';
import { QR_TYPES_BY_SLUG } from './qrTypes';

/* =========================================================================
   CONTENUTI DELLE PAGINE PUBBLICHE
   Un record per ogni pagina presente nei mockup. Separati dai componenti,
   quindi sostituibili da un CMS o da `GET /api/pages/:slug` in FASE 2.
   ========================================================================= */

export interface ContentItem {
  icon: LucideIcon;
  color: string;
  title: string;
  description: string;
}

export interface QrPageContent {
  /** Pagine senza testi propri: descrizione del tipo, per tradurre il sottotitolo a pezzi. */
  descrizioneTipo?: string;
  eyebrow?: string;
  heroTitle: string;
  heroAccent?: string;
  /**
   * Titolo e accento sulla stessa riga (es. "QR WhatsApp").
   * Se omesso vale la convenzione dei mockup: titolo brevissimo ⇒ una riga.
   */
  heroInline?: boolean;
  heroSubtitle: string;
  heroBullets?: { icon: LucideIcon; label: string; description?: string }[];
  heroVisual: 'phone' | 'browser' | 'card' | 'none';
  showSocials?: boolean;
  showChipRow?: boolean;
  showStepper?: boolean;
  builderColumns: 2 | 3;
  formTitle?: string;
  formSubtitle?: string;
  previewCaption?: string;
  featuresTitle: string;
  features: ContentItem[];
  stepsTitle?: string;
  steps?: { icon: LucideIcon; title: string; description: string }[];
  useCasesTitle?: string;
  useCases?: ContentItem[];
  showAnalytics?: boolean;
  analyticsTitle?: string;
  analyticsAccent?: string;
  analyticsDescription?: string;
  ctaTitle: string;
  ctaAccent?: string;
  ctaDescription?: string;
  ctaLabel: string;
}

const YELLOW = '#FDB312';
const RED = '#FD292C';
const INDIGO = '#3D5DF9';
const GREEN = '#22C55E';
const PURPLE = '#7C3AED';
const SKY = '#0EA5E9';
const PINK = '#E1306C';

/** Vantaggi ricorrenti nei mockup — riutilizzati quando la pagina non ne ha di propri. */
const BASE_FEATURES: ContentItem[] = [
  { icon: Zap, color: YELLOW, title: 'Condivisione Immediata', description: 'Condividi informazioni istantaneamente con un semplice scan.' },
  { icon: TrendingUp, color: INDIGO, title: 'Esperienza Migliorata', description: 'Offri ai tuoi utenti un accesso rapido e senza frizioni.' },
  { icon: BarChart3, color: RED, title: 'Tracciamento e Analisi', description: 'Monitora le scansioni e ottieni dati preziosi in tempo reale.' },
  { icon: Palette, color: RED, title: 'Personalizzazione', description: 'Crea QR Code unici con colori, logo e forme personalizzate.' },
  { icon: ShieldCheck, color: GREEN, title: 'Sicurezza', description: 'Proteggi i tuoi QR Code con password e controlli avanzati.' },
  { icon: RefreshCw, color: RED, title: 'Flessibilità', description: 'Modifica i contenuti anche dopo aver stampato o condiviso il QR Code.' },
];

const BASE_STEPS = [
  { icon: QrCode, title: 'Scegli', description: 'Scegli il tipo di QR Code che vuoi creare.' },
  { icon: PenLine, title: 'Personalizza', description: 'Aggiungi logo, colori, forma e dettagli.' },
  { icon: Download, title: 'Genera', description: 'Genera e scarica il tuo QR Code personalizzato.' },
];

const CONTENT: Record<string, QrPageContent> = {
  /* ------------------------------- Sito web ------------------------------- */
  'sito-web': {
    eyebrow: 'QR Sito Web',
    heroTitle: 'Crea il tuo QR Code',
    heroAccent: 'per Sito Web',
    heroSubtitle:
      'Trasforma il tuo sito web in un’esperienza immediata. Con un semplice scan, i tuoi utenti saranno già online.',
    heroBullets: [
      { icon: Zap, label: 'Attivazione immediata' },
      { icon: BarChart3, label: 'Scansioni illimitate' },
      { icon: RefreshCw, label: 'Modifica in qualsiasi momento' },
    ],
    heroVisual: 'browser',
    builderColumns: 2,
    formTitle: '1. Inserisci il tuo sito web',
    previewCaption: 'Scansiona per aprire il tuo sito.',
    featuresTitle: 'Perché usare un QR Code per il tuo sito web?',
    features: [
      { icon: Zap, color: RED, title: 'Accesso immediato', description: 'Porta i tuoi utenti sul tuo sito con un solo scan.' },
      { icon: TrendingUp, color: INDIGO, title: 'Più traffico', description: 'Aumenta le visite al tuo sito da qualunque canale.' },
      { icon: Palette, color: YELLOW, title: 'Branding', description: 'Personalizza il QR Code con i tuoi colori e il tuo logo.' },
      { icon: RefreshCw, color: SKY, title: 'Modificabile', description: 'Cambia URL in qualsiasi momento, senza ristampare.' },
      { icon: ShieldCheck, color: GREEN, title: 'Sicuro e affidabile', description: 'Connessioni protette per i tuoi utenti.' },
      { icon: BarChart3, color: PURPLE, title: 'Statistiche', description: 'Monitora le scansioni e comprendi il tuo pubblico.' },
    ],
    useCasesTitle: 'Dove puoi utilizzare il QR Code del tuo sito web?',
    useCases: [
      { icon: CreditCard, color: INDIGO, title: 'Biglietti da visita', description: 'Porta traffico al tuo sito.' },
      { icon: Printer, color: RED, title: 'Materiale stampato', description: 'Volantini, brochure, poster.' },
      { icon: Store, color: YELLOW, title: 'Confezioni prodotto', description: 'Collega i clienti al tuo sito.' },
      { icon: Ticket, color: PINK, title: 'Eventi e fiere', description: 'Promuovi il tuo sito dal vivo.' },
      { icon: Share2, color: SKY, title: 'Social media', description: 'Condividi il tuo sito facilmente.' },
      { icon: Mail, color: GREEN, title: 'Email signature', description: 'Aggiungi il QR alla tua firma.' },
      { icon: Megaphone, color: PURPLE, title: 'Presentazioni', description: 'Collega il pubblico al tuo sito.' },
      { icon: Megaphone, color: RED, title: 'Pubblicità', description: 'Campagne offline e online.' },
    ],
    ctaTitle: 'Pronto a portare più traffico',
    ctaAccent: 'al tuo sito web?',
    ctaDescription:
      'Crea ora il tuo QR Code per sito web e inizia a convertire ogni scan in una visita.',
    ctaLabel: 'Crea il tuo QR Code',
  },

  /* -------------------------------- WhatsApp ------------------------------ */
  whatsapp: {
    heroTitle: 'Crea un QR Code',
    heroAccent: 'per WhatsApp',
    heroSubtitle:
      'Chi inquadra il codice apre una chat WhatsApp con il tuo numero e, se vuoi, un messaggio già scritto: gli basta premere Invia. Per negozi, ristoranti e assistenza clienti.',
    heroBullets: [
      { icon: Zap, label: 'Connessione istantanea' },
      { icon: ShieldCheck, label: 'Sicuro e affidabile' },
      { icon: Palette, label: 'Personalizzabile al 100%' },
    ],
    heroVisual: 'phone',
    showStepper: true,
    builderColumns: 2,
    formTitle: 'Inserisci il tuo numero WhatsApp',
    formSubtitle: 'I clienti potranno avviare una chat con te in un solo tocco.',
    previewCaption: 'Chatta con noi su WhatsApp!',
    featuresTitle: 'Perché usare un QR WhatsApp?',
    features: [
      { icon: MessageSquare, color: GREEN, title: 'Avvio immediato', description: 'Permetti ai tuoi clienti di contattarti con un solo scan.' },
      { icon: Clock, color: SKY, title: 'Risposte più rapide', description: 'Riduci i tempi di attesa e migliora la soddisfazione dei clienti.' },
      { icon: TrendingUp, color: INDIGO, title: 'Più conversioni', description: 'Rendi facile il contatto e aumenta le opportunità di business.' },
      { icon: Palette, color: YELLOW, title: 'Personalizzabile', description: 'Aggiungi messaggi precompilati e nomi personalizzati.' },
      { icon: Lock, color: INDIGO, title: 'Sicuro e affidabile', description: 'I tuoi clienti sono protetti con la massima sicurezza.' },
    ],
    useCasesTitle: 'Dove puoi usare il tuo QR WhatsApp?',
    useCases: [
      { icon: CreditCard, color: INDIGO, title: 'Biglietti da visita', description: '' },
      { icon: Store, color: YELLOW, title: 'Vetrine e negozi', description: '' },
      { icon: Globe, color: SKY, title: 'Sito web', description: '' },
      { icon: Share2, color: PINK, title: 'Social media', description: '' },
      { icon: Ticket, color: RED, title: 'Eventi e fiere', description: '' },
      { icon: Store, color: PURPLE, title: 'Imballaggi prodotti', description: '' },
      { icon: UtensilsCrossed, color: GREEN, title: 'Menu ristoranti', description: '' },
    ],
    ctaTitle: 'Pronto a semplificare',
    ctaAccent: 'la comunicazione con i tuoi clienti?',
    ctaDescription:
      'Crea il tuo QR WhatsApp e trasforma ogni scansione in una conversazione.',
    ctaLabel: 'Crea il tuo QR WhatsApp',
  },

  /* -------------------------------- YouTube ------------------------------- */
  youtube: {
    heroTitle: 'QR YouTube',
    heroAccent: 'Genera e condividi',
    heroSubtitle:
      'Trasforma il tuo video o canale YouTube in un QR Code dinamico e tracciabile. Più visualizzazioni, più connessioni.',
    heroVisual: 'phone',
    showSocials: true,
    builderColumns: 2,
    formTitle: 'Genera il tuo QR Code YouTube',
    previewCaption: 'L’anteprima è indicativa e potrebbe variare.',
    featuresTitle: 'Perché scegliere DenQr?',
    features: [
      { icon: BarChart3, color: YELLOW, title: 'Tracciamento', description: 'Monitora scansioni, posizioni e dispositivi in tempo reale.' },
      { icon: RefreshCw, color: RED, title: 'Modifica Destinazione', description: 'Aggiorna il link del tuo QR Code senza doverlo ristampare.' },
      { icon: Palette, color: INDIGO, title: 'Personalizzazione Completa', description: 'Colori, logo, forma e call-to-action su misura per te.' },
      { icon: Smartphone, color: GREEN, title: 'Massima Compatibilità', description: 'Funziona perfettamente su ogni dispositivo e app.' },
      { icon: ShieldCheck, color: PURPLE, title: 'Sicurezza Garantita', description: 'Connessioni sicure e link protetti da copie indesiderate.' },
    ],
    stepsTitle: 'Come funziona?',
    steps: [
      { icon: Link2, title: 'Inserisci l’URL', description: 'Aggiungi il link del tuo video o canale YouTube.' },
      { icon: PenLine, title: 'Personalizza', description: 'Scegli colori, logo, forma e call-to-action.' },
      { icon: Download, title: 'Scarica e condividi', description: 'Scarica il tuo QR Code e condividilo ovunque.' },
    ],
    showAnalytics: true,
    analyticsTitle: 'Più scansioni, più',
    analyticsAccent: 'crescita',
    analyticsDescription:
      'I nostri QR Code dinamici ti aiutano a capire il tuo pubblico e ottimizzare ogni contenuto.',
    ctaTitle: 'Pronto a far',
    ctaAccent: 'crescere il tuo canale YouTube?',
    ctaDescription:
      'Crea ora il tuo QR Code dinamico e inizia a monitorare i risultati.',
    ctaLabel: 'Crea il tuo QR YouTube',
  },

  /* --------------------------------- File --------------------------------- */
  file: {
    heroTitle: 'Crea un QR Code',
    heroAccent: 'per il tuo PDF o file',
    heroSubtitle:
      'Carica un PDF, un’immagine, un Word o un Excel e ottieni un QR Code che lo apre direttamente. Utile per cataloghi, menu stampati, moduli e schede tecniche.',
    heroVisual: 'browser',
    builderColumns: 2,
    formTitle: 'Carica il tuo file',
    previewCaption: 'Scansiona per aprire il file.',
    featuresTitle: 'Perché usare un QR Code File?',
    features: [
      { icon: Share2, color: RED, title: 'Condividi ovunque', description: 'Un file, un solo QR Code: niente più link lunghi da ricopiare a mano.' },
      { icon: RefreshCw, color: INDIGO, title: 'Aggiornabile', description: 'Con il QR dinamico sostituisci il file quando vuoi: il QR Code stampato resta lo stesso.' },
      { icon: Lock, color: YELLOW, title: 'Ospitato da DenQr', description: 'Non serve un altro servizio: il file resta online 30 giorni sul piano Free, sempre con Starter e Pro.' },
      { icon: Palette, color: PURPLE, title: 'Personalizza', description: 'Aggiungi colori, forma e logo al tuo QR Code.' },
      { icon: Download, color: GREEN, title: 'Scarica subito', description: 'Genera e scarica il tuo QR Code in pochi secondi.' },
      { icon: BadgeCheck, color: YELLOW, title: 'Ideale per la stampa', description: 'Perfetto per volantini, packaging, cataloghi e documenti ufficiali.' },
    ],
    stepsTitle: 'Come funziona?',
    steps: [
      { icon: ImageIcon, title: 'Carica', description: 'Carica il tuo PDF, immagine, Word o Excel.' },
      { icon: PenLine, title: 'Personalizza', description: 'Scegli colori, forma e logo del tuo QR Code.' },
      { icon: Download, title: 'Scarica', description: 'Genera e scarica il tuo QR Code pronto all’uso.' },
    ],
    ctaTitle: 'Pronto a',
    ctaAccent: 'condividere il tuo primo file?',
    ctaDescription:
      'Carica il file, personalizza il QR Code e scaricalo: chi lo inquadra apre il documento dal telefono, senza app.',
    ctaLabel: 'Prova ora gratuitamente',
  },

  /* --------------------------------- Video -------------------------------- */
  video: {
    heroTitle: 'QR Video',
    heroAccent: 'Un video a portata di scansione',
    heroSubtitle:
      'Incolla il link di un video YouTube o Vimeo: chi scansiona apre una pagina col lettore, il tuo testo e un pulsante. Ideale per istruzioni, presentazioni di prodotto e packaging.',
    heroVisual: 'browser',
    builderColumns: 2,
    formTitle: 'Il tuo video',
    previewCaption: 'Scansiona per guardare il video.',
    featuresTitle: 'Perché usare un QR Code Video?',
    features: [
      { icon: Play, color: RED, title: 'Parte subito', description: 'Il lettore è già nella pagina: niente app da installare, niente link da copiare.' },
      { icon: RefreshCw, color: INDIGO, title: 'Sostituibile', description: 'Cambia il video quando vuoi: il QR Code stampato resta lo stesso.' },
      { icon: Link2, color: YELLOW, title: 'YouTube o Vimeo', description: 'Incorpora i video dai servizi che già usi: restano lì e non occupano spazio sul tuo piano.' },
      { icon: Palette, color: PURPLE, title: 'Personalizza', description: 'Titolo, descrizione e un pulsante verso il tuo sito o negozio.' },
      { icon: BarChart3, color: GREEN, title: 'Scansioni tracciate', description: 'Sai quante persone hanno guardato, da dove e con quale dispositivo.' },
      { icon: BadgeCheck, color: YELLOW, title: 'Ideale per la stampa', description: 'Manuali, etichette, vetrine, biglietti da visita.' },
    ],
    stepsTitle: 'Come funziona?',
    steps: [
      { icon: Link2, title: 'Incolla il link', description: 'Il link del video su YouTube o Vimeo.' },
      { icon: PenLine, title: 'Personalizza', description: 'Titolo, testo, pulsante e lo stile del QR Code.' },
      { icon: Download, title: 'Scarica', description: 'Genera e scarica il tuo QR Code pronto all’uso.' },
    ],
    ctaTitle: 'Pronto a',
    ctaAccent: 'far vedere il tuo video?',
    ctaDescription: 'Un QR Code, un lettore, nessuna frizione.',
    ctaLabel: 'Prova ora gratuitamente',
  },

  /* ------------------------------- Pinterest ------------------------------ */
  pinterest: {
    heroTitle: 'QR Code',
    heroAccent: 'Pinterest',
    heroSubtitle:
      'Trasforma il tuo profilo Pinterest in un QR Code scansionabile e condividi le tue bacheche ovunque, in modo semplice e professionale.',
    heroBullets: [
      { icon: Share2, label: 'Condividi il tuo profilo ovunque' },
      { icon: Zap, label: 'Scansione istantanea' },
      { icon: Users, label: 'Aumenta traffico e follower' },
    ],
    heroVisual: 'phone',
    builderColumns: 3,
    formTitle: 'Crea il tuo QR Pinterest',
    formSubtitle: 'Inserisci il link del tuo profilo Pinterest e genera il tuo QR Code personalizzato.',
    featuresTitle: 'Perché usare un QR Code Pinterest?',
    features: [
      { icon: TrendingUp, color: RED, title: 'Più Visibilità', description: 'Aumenta il traffico al tuo profilo Pinterest e fai crescere la tua community.' },
      { icon: Share2, color: INDIGO, title: 'Condividi Ovunque', description: 'Perfetto per biglietti da visita, packaging, eventi e materiali promozionali.' },
      { icon: Zap, color: YELLOW, title: 'Scansione Istantanea', description: 'I tuoi utenti arrivano al tuo profilo con un solo tap.' },
      { icon: BarChart3, color: GREEN, title: 'Dati e Statistiche', description: 'Monitora scansioni, provenienza e performance del tuo QR Code dinamico.' },
      { icon: Palette, color: PURPLE, title: 'Personalizzazione', description: 'Scegli colori, logo e stile per un QR Code unico e riconoscibile.' },
    ],
    stepsTitle: 'Come funziona',
    steps: [
      { icon: Link2, title: 'Inserisci il link', description: 'Aggiungi il link del tuo profilo Pinterest.' },
      { icon: Palette, title: 'Personalizza', description: 'Scegli colori, aggiungi logo e personalizza il design.' },
      { icon: QrCode, title: 'Genera QR Code', description: 'Il tuo QR Code è pronto in pochi secondi.' },
      { icon: Download, title: 'Scarica e Condividi', description: 'Scarica il tuo QR Code e condividilo ovunque.' },
    ],
    showAnalytics: true,
    analyticsTitle: 'Monitora le prestazioni del tuo QR Code',
    analyticsDescription:
      'Con i QR Code dinamici puoi tracciare ogni scansione e ottimizzare la tua strategia di condivisione.',
    ctaTitle: 'Pronto a far crescere il tuo profilo',
    ctaAccent: 'Pinterest?',
    ctaDescription: 'Crea ora il tuo QR Code e inizia a condividere in modo smart.',
    ctaLabel: 'Crea il tuo QR Pinterest',
  },

  /* ---------------------------------- SMS --------------------------------- */
  sms: {
    eyebrow: 'QR SMS',
    heroTitle: 'QR Code',
    heroAccent: 'SMS',
    heroSubtitle:
      'Crea QR code che aprono un SMS precompilato con un messaggio personalizzato e un numero di telefono. Più interazioni, meno barriere.',
    heroVisual: 'phone',
    showSocials: true,
    showChipRow: true,
    builderColumns: 3,
    formTitle: 'Genera il tuo QR SMS',
    previewCaption: 'Scansiona per inviare un SMS.',
    featuresTitle: 'Perché usare i QR SMS?',
    features: [
      { icon: TrendingUp, color: INDIGO, title: 'Più Conversioni', description: 'Riduci le frizioni e aumenta le interazioni dirette con i tuoi clienti.' },
      { icon: MessageSquare, color: SKY, title: 'Risposte Precompilate', description: 'Messaggi già pronti per essere inviati, nessuno sforzo per l’utente.' },
      { icon: BarChart3, color: GREEN, title: 'Tracciamento', description: 'Monitora scansioni, click e invii SMS in tempo reale con statistiche dettagliate.' },
      { icon: Palette, color: RED, title: 'Personalizzazione', description: 'Personalizza colori, logo e design del tuo QR Code.' },
      { icon: Zap, color: YELLOW, title: 'Semplice e Veloce', description: 'Crea e condividi il tuo QR SMS in pochi secondi, ovunque tu sia.' },
    ],
    stepsTitle: 'Come funziona?',
    steps: [
      { icon: PenLine, title: 'Inserisci i dati', description: 'Aggiungi il numero di telefono e il messaggio che vuoi precompilare.' },
      { icon: QrCode, title: 'Genera QR Code', description: 'Il sistema genera istantaneamente il tuo QR Code personalizzato.' },
      { icon: Smartphone, title: 'Scansiona il QR', description: 'Gli utenti scansionano il QR Code con la fotocamera del loro smartphone.' },
      { icon: Send, title: 'Invia SMS', description: 'Si apre automaticamente l’app SMS con il messaggio già pronto all’invio.' },
    ],
    ctaTitle: 'Pronto a semplificare',
    ctaAccent: 'la comunicazione via SMS?',
    ctaDescription:
      'Crea il tuo QR SMS e trasforma ogni scansione in una conversazione.',
    ctaLabel: 'Inizia subito',
  },

  /* ---------------------------------- Music --------------------------------- */
  musica: {
    heroTitle: 'QR Code',
    heroAccent: 'Music',
    heroSubtitle:
      'Carica un brano in MP3 o WAV e condividilo con un QR Code: chi scansiona lo ascolta subito, senza cercarlo altrove.',
    heroVisual: 'browser',
    builderColumns: 2,
    formTitle: 'Carica il tuo file audio',
    previewCaption: 'Scansiona per ascoltare il brano.',
    featuresTitle: 'Perché usare un QR Code Music?',
    features: [
      { icon: Music, color: INDIGO, title: 'Ascolto immediato', description: 'Chi scansiona sente subito il brano, senza app o account terzi.' },
      { icon: RefreshCw, color: GREEN, title: 'Sempre aggiornabile', description: 'Sostituisci il file quando vuoi, il QR Code stampato resta lo stesso.' },
      { icon: BarChart3, color: SKY, title: 'Statistiche avanzate', description: 'Monitora quante volte è stato ascoltato il tuo brano.' },
      { icon: Palette, color: PURPLE, title: 'Personalizza', description: 'Aggiungi colori, forma e logo al tuo QR Code.' },
      { icon: Share2, color: RED, title: 'Condivisione semplice e veloce', description: 'Perfetto per copertine, merchandising ed eventi live.' },
      { icon: Smartphone, color: INDIGO, title: 'Mobile first', description: 'Ottimizzato per ogni dispositivo, per un’esperienza sempre perfetta.' },
    ],
    ctaTitle: 'Pronto a',
    ctaAccent: 'far ascoltare la tua musica?',
    ctaDescription:
      'Carica ora il tuo brano e trasforma ogni scansione in un ascolto in più.',
    ctaLabel: 'Inizia gratuitamente',
  },

  /* ------------------------------- Posizione ------------------------------ */
  posizione: {
    heroTitle: 'QR Code',
    heroAccent: 'Posizione',
    heroSubtitle:
      'Genera un QR Code che apre direttamente una posizione su Google Maps.',
    heroBullets: [
      { icon: MapPin, label: 'Preciso', description: 'Indica esattamente dove vuoi.' },
      { icon: Zap, label: 'Istantaneo', description: 'Apre subito Google Maps.' },
      { icon: ShieldCheck, label: 'Affidabile', description: 'Funziona ovunque, sempre.' },
    ],
    heroVisual: 'phone',
    builderColumns: 2,
    formTitle: '1. Inserisci la posizione',
    previewCaption: 'Scansiona il QR Code per testare come appare sui dispositivi mobili.',
    featuresTitle: 'Perché usare un QR Code posizione?',
    features: [
      { icon: MapPin, color: YELLOW, title: 'Facile da trovare', description: 'I tuoi clienti raggiungono la posizione senza errori.' },
      { icon: Clock, color: YELLOW, title: 'Risparmia tempo', description: 'Evita spiegazioni e indicazioni complesse.' },
      { icon: Briefcase, color: YELLOW, title: 'Ideale per il business', description: 'Perfetto per negozi, uffici, eventi e consegne.' },
      { icon: Smartphone, color: YELLOW, title: 'Funziona ovunque', description: 'Compatibile con tutti i dispositivi e app.' },
      { icon: RefreshCw, color: YELLOW, title: 'Sempre aggiornabile', description: 'Modifica la posizione quando vuoi.' },
    ],
    ctaTitle: 'Pronto a semplificare le',
    ctaAccent: 'indicazioni?',
    ctaDescription:
      'Crea ora il tuo QR Code posizione e guida i tuoi clienti nel modo più semplice.',
    ctaLabel: 'Crea il tuo QR Code posizione',
  },

  /* ------------------------------- Immagine ------------------------------- */
  immagine: {
    heroTitle: 'QR CODE',
    heroAccent: 'DA IMMAGINE',
    heroSubtitle:
      'Trasforma qualsiasi immagine in un QR Code in pochi secondi. Perfetto per condividere contenuti visivi in modo innovativo e coinvolgente.',
    heroVisual: 'none',
    builderColumns: 2,
    formTitle: 'Crea QR Code da immagine',
    formSubtitle: 'Carica la tua immagine e genera il QR Code.',
    previewCaption: 'Il tuo QR Code apparirà qui.',
    featuresTitle: 'Perché crea QR Code da immagine?',
    features: [
      { icon: ImageIcon, color: RED, title: 'Condivisione Visiva', description: 'Trasforma immagini in QR Code per condividerle in modo innovativo.' },
      { icon: Palette, color: PURPLE, title: 'Personalizzazione', description: 'Rendi uniche le tue immagini QR con opzioni di personalizzazione.' },
      { icon: Megaphone, color: INDIGO, title: 'Marketing Creativo', description: 'Ideale per campagne marketing e materiale promozionale.' },
      { icon: BadgeCheck, color: GREEN, title: 'Alta Qualità', description: 'QR Code nitidi e leggibili in qualsiasi dimensione e formato.' },
      { icon: Zap, color: YELLOW, title: 'Generazione Rapida', description: 'Crea e scarica il tuo QR Code in pochi secondi senza attese.' },
    ],
    useCasesTitle: 'Best practices',
    useCases: [
      { icon: ImageIcon, color: INDIGO, title: 'Usa immagini di qualità', description: 'Utilizza immagini ad alta risoluzione per ottenere QR Code più nitidi.' },
      { icon: Sparkles, color: YELLOW, title: 'Contrasto adeguato', description: 'Assicurati che l’immagine abbia un buon contrasto per una scansione ottimale.' },
      { icon: Gauge, color: GREEN, title: 'Dimensioni corrette', description: 'Scegli la dimensione appropriata in base all’uso previsto del QR Code.' },
      { icon: Smartphone, color: RED, title: 'Testa sempre', description: 'Verifica che il QR Code funzioni correttamente prima di distribuirlo.' },
    ],
    ctaTitle: 'Pronto a creare',
    ctaAccent: 'il tuo QR Code da immagine?',
    ctaDescription:
      'Crea il QR Code, provalo con il telefono e scaricalo in PNG o SVG.',
    ctaLabel: 'Inizia ora gratuitamente',
  },

  /* ------------------------------- App Store ------------------------------ */
  'app-store': {
    heroTitle: 'QR App Store',
    // Accorciato: la versione lunga mandava il titolo su 3 righe ed era
    // l'unica pagina con l'hero più alto delle altre.
    heroAccent: 'La tua app in un QR.',
    heroSubtitle:
      'Crea il QR Code per scaricare la tua app e permetti ai tuoi utenti di installarla in un istante.',
    heroVisual: 'phone',
    showSocials: true,
    showChipRow: true,
    builderColumns: 2,
    formTitle: 'Genera il tuo QR Code per App',
    featuresTitle: 'Perché usare i QR App Store?',
    features: [
      { icon: Download, color: RED, title: 'Download Immediato', description: 'I tuoi utenti scaricano la tua app con un solo scan.' },
      { icon: TrendingUp, color: INDIGO, title: 'Più Conversioni', description: 'Riduci le barriere e aumenta i download della tua app.' },
      { icon: Smartphone, color: YELLOW, title: 'Funziona Sempre', description: 'Un solo QR Code per iOS e Android, sempre aggiornato.' },
      { icon: Palette, color: GREEN, title: 'Personalizzabile', description: 'Aggiungi il tuo logo e scegli i colori che rappresentano il tuo brand.' },
      { icon: BarChart3, color: INDIGO, title: 'Traccia le Performance', description: 'Monitora scansioni e conversioni direttamente dalla dashboard.' },
    ],
    ctaTitle: 'Pronto a far scaricare la tua app',
    ctaAccent: 'con un solo QR Code?',
    ctaDescription:
      'Crea ora il tuo QR Code App Store e semplifica l’accesso alla tua app.',
    ctaLabel: 'Inizia ora gratuitamente',
  },

  /* ------------------------------- Instagram ------------------------------ */
  instagram: {
    heroTitle: 'QR Code',
    heroAccent: 'Instagram',
    heroSubtitle:
      'Collega, condividi, fai crescere. Crea un QR Code per il tuo profilo Instagram in pochi secondi e semplifica la connessione con il tuo pubblico.',
    heroVisual: 'phone',
    showSocials: true,
    builderColumns: 2,
    formTitle: 'Configura il tuo QR Instagram',
    previewCaption: 'Scansiona per seguirmi',
    featuresTitle: 'Perché usare un QR Instagram?',
    features: [
      { icon: Users, color: INDIGO, title: 'Aumenta i Follower', description: 'Permetti alle persone di seguirti con un semplice scan.' },
      { icon: Link2, color: SKY, title: 'Condivisione Facile', description: 'Condividi il tuo QR ovunque: stampe, social, eventi.' },
      { icon: Palette, color: YELLOW, title: 'Personalizzazione', description: 'Scegli colori, logo e stile in linea con il tuo brand.' },
      { icon: BarChart3, color: INDIGO, title: 'Traccia le Scansioni', description: 'Con i QR dinamici monitora le performance nel tempo.' },
      { icon: RefreshCw, color: PURPLE, title: 'Modifica in Tempo Reale', description: 'Aggiorna il link senza rigenerare il QR Code.' },
      { icon: ShieldCheck, color: GREEN, title: 'Sicuro e Affidabile', description: 'Connessioni sicure e massima affidabilità.' },
    ],
    useCasesTitle: 'Dove puoi usarlo',
    useCases: [
      { icon: CreditCard, color: INDIGO, title: 'Biglietti da visita', description: 'Aggiungi il QR al tuo biglietto da visita.' },
      { icon: Printer, color: RED, title: 'Materiale promozionale', description: 'Flyer, brochure, poster.' },
      { icon: Store, color: YELLOW, title: 'Packaging prodotto', description: 'Invita i clienti a seguirti direttamente.' },
      { icon: Ticket, color: PINK, title: 'Eventi e fiere', description: 'Connettiti con i visitatori.' },
      { icon: UtensilsCrossed, color: GREEN, title: 'Menu e insegne', description: 'Perfetto per bar, ristoranti e negozi.' },
      { icon: Share2, color: SKY, title: 'Social media', description: 'Usa il QR nelle tue storie e nei post.' },
      { icon: Mail, color: PURPLE, title: 'Email signature', description: 'Aggiungi il QR alla tua firma email.' },
      { icon: Globe, color: RED, title: 'Siti web e blog', description: 'Inseriscilo nel tuo sito per più visibilità.' },
    ],
    ctaTitle: 'Pronto a far crescere il tuo',
    ctaAccent: 'profilo Instagram?',
    ctaDescription:
      'Crea il tuo QR Code personalizzato e inizia ad aumentare i tuoi follower oggi.',
    ctaLabel: 'Crea ora il tuo QR Instagram',
  },

  /* ------------------------------- Più Links ------------------------------ */
  'piu-links': {
    eyebrow: 'Nuovo',
    heroTitle: 'QR Code',
    heroAccent: 'Più Links',
    heroSubtitle:
      'Un solo QR Code, infiniti collegamenti. Condividi tutto ciò che conta in un solo scan.',
    heroBullets: [
      { icon: Link2, label: 'Raggruppa tutti i tuoi link in un unico QR Code' },
      { icon: PenLine, label: 'Personalizza design e contenuti' },
      { icon: BarChart3, label: 'Monitora scan e performance' },
    ],
    heroVisual: 'phone',
    builderColumns: 2,
    formTitle: 'Crea il tuo QR Più Links',
    formSubtitle: 'Aggiungi tutti i link che vuoi e condividili con un solo QR Code.',
    featuresTitle: 'Perché usare QR Più Links?',
    /* Tre ragioni, non sei: il resto lo dice già il builder. Niente fascia
       statistiche: i numeri di esempio non erano dati veri. */
    features: [
      { icon: Link2, color: RED, title: 'Tutti i link in uno', description: 'Sito web, social, contatti, cataloghi: tutto in un unico QR Code.' },
      { icon: RefreshCw, color: SKY, title: 'Lo modifichi quando vuoi', description: 'Aggiungi, togli o riordina i link senza cambiare il QR stampato.' },
      { icon: BarChart3, color: YELLOW, title: 'Vedi cosa funziona', description: 'Scansioni, dispositivi e paesi, giorno per giorno.' },
    ],
    ctaTitle: 'Pronto a mettere tutto',
    ctaAccent: 'in un solo QR Code?',
    ctaLabel: 'Inizia gratuitamente',
  },

  /* -------------------------------- Facebook ------------------------------ */
  facebook: {
    eyebrow: 'QR Code Dinamico',
    heroTitle: 'QR Code',
    heroAccent: 'Facebook',
    heroSubtitle:
      'Genera un QR Code personalizzato che porta direttamente alla tua pagina o al tuo profilo Facebook. Ideale per aumentare visibilità, engagement e follower.',
    heroBullets: [
      { icon: RefreshCw, label: 'Aggiornabile in qualsiasi momento' },
      { icon: BarChart3, label: 'Analisi scansioni in tempo reale' },
      { icon: Smartphone, label: 'Attivo su tutti i dispositivi' },
    ],
    heroVisual: 'phone',
    showStepper: true,
    builderColumns: 2,
    formTitle: 'Configura il tuo QR Facebook',
    formSubtitle:
      'Collega la tua pagina o profilo Facebook. Genereremo un QR Code che indirizza direttamente ai tuoi contenuti.',
    previewCaption: 'Scansiona per vedere l’anteprima',
    featuresTitle: 'Perché usare un QR Code Facebook?',
    features: [
      { icon: Users, color: RED, title: 'Più Follower', description: 'Fai crescere la tua pagina e aumenta la tua community.' },
      { icon: TrendingUp, color: INDIGO, title: 'Maggiore Visibilità', description: 'Porta la tua pagina ovunque: stampa, negozio, eventi e materiale promozionale.' },
      { icon: BarChart3, color: SKY, title: 'Statistiche Avanzate', description: 'Monitora scansioni, posizioni e dispositivi in tempo reale.' },
      { icon: RefreshCw, color: GREEN, title: 'Aggiornabile', description: 'Cambia la destinazione del QR Code senza doverne rigenerare uno nuovo.' },
      { icon: Smartphone, color: YELLOW, title: 'Multi-dispositivo', description: 'Funziona perfettamente su smartphone, tablet e computer.' },
      { icon: Sparkles, color: PURPLE, title: 'Design Personalizzato', description: 'Personalizza colori, loghi e stile del tuo QR Code Facebook.' },
    ],
    stepsTitle: 'Come funziona?',
    steps: [
      { icon: Link2, title: 'Inserisci l’URL', description: 'Aggiungi il link della tua pagina Facebook.' },
      { icon: Palette, title: 'Personalizza', description: 'Scegli colori, logo e stile per il tuo QR Code.' },
      { icon: QrCode, title: 'Genera', description: 'Crea il tuo QR Code dinamico in pochi secondi.' },
      { icon: Share2, title: 'Condividi', description: 'Scarica e condividi il tuo QR Code ovunque vuoi.' },
    ],
    ctaTitle: 'Pronto a far crescere la tua pagina Facebook?',
    ctaDescription:
      'Crea il tuo QR Code dinamico e inizia ad aumentare la tua visibilità in pochi secondi.',
    ctaLabel: 'Crea il tuo QR Facebook',
  },

  /* ---------------------------------- WiFi -------------------------------- */
  wifi: {
    heroTitle: 'Crea un QR Code',
    heroAccent: 'per la tua rete WiFi',
    heroSubtitle:
      'Inserisci nome della rete, password e tipo di protezione: gli ospiti inquadrano il codice e si collegano senza digitare la password. Funziona con la fotocamera di iPhone e Android, senza app.',
    heroVisual: 'phone',
    showChipRow: true,
    builderColumns: 3,
    formTitle: 'Genera il tuo QR WiFi',
    featuresTitle: 'Perché usare un QR WiFi?',
    features: [
      { icon: Wifi, color: INDIGO, title: 'Connessione Immediata', description: 'I tuoi ospiti si connettono istantaneamente senza digitare nulla.' },
      { icon: ShieldCheck, color: GREEN, title: 'Niente password da digitare', description: 'Gli ospiti non devono leggere né scrivere la password. Per più sicurezza usa una rete ospiti.' },
      { icon: Users, color: INDIGO, title: 'Perfetto per Ospiti', description: 'Ideale per hotel, uffici, ristoranti, eventi e spazi pubblici.' },
      { icon: BarChart3, color: INDIGO, title: 'Meno Errori', description: 'Elimina errori di battitura e richieste di assistenza tecnica.' },
      { icon: Palette, color: RED, title: 'Personalizzabile', description: 'Aggiungi il tuo logo, colori e CTA per un QR Code unico e professionale.' },
      { icon: Download, color: YELLOW, title: 'Sempre Disponibile', description: 'Scarica e stampa il tuo QR Code dove vuoi.' },
    ],
    useCasesTitle: 'Dove usare il tuo QR WiFi?',
    useCases: [
      { icon: Building2, color: INDIGO, title: 'Uffici e Aziende', description: 'Accogliere clienti e visitatori.' },
      { icon: UtensilsCrossed, color: YELLOW, title: 'Ristoranti e Bar', description: 'Menu digitali e connessione WiFi.' },
      { icon: Bookmark, color: SKY, title: 'Hotel e B&B', description: 'Informazioni e servizi per ospiti.' },
      { icon: Ticket, color: RED, title: 'Eventi e Fiere', description: 'Connessione rapida per i partecipanti.' },
      { icon: Store, color: GREEN, title: 'Negozi e Retail', description: 'Migliora l’esperienza in store.' },
    ],
    ctaTitle: 'Pronto a semplificare la',
    ctaAccent: 'connessione WiFi?',
    ctaDescription:
      'Crea ora il tuo QR Code WiFi personalizzato e offri un’esperienza senza frizioni ai tuoi ospiti.',
    ctaLabel: 'Crea il tuo QR WiFi',
  },

  /* --------------------------------- Email -------------------------------- */
  email: {
    heroTitle: 'QR Email',
    heroAccent: 'Genera il tuo QR Code',
    heroSubtitle:
      'Crea un QR Code per aprire automaticamente una email con destinatario, oggetto e messaggio preimpostati. Semplice, veloce e professionale.',
    heroVisual: 'phone',
    showSocials: true,
    showStepper: true,
    builderColumns: 2,
    formTitle: 'Configura la tua email',
    formSubtitle: 'Compila i campi per generare il QR Code della tua email.',
    previewCaption: 'Scansiona per testare la tua email.',
    featuresTitle: 'Perché usare i QR Email?',
    features: [
      { icon: Send, color: RED, title: 'Comunicazione Immediata', description: 'I tuoi contatti possono inviarti un’email con un solo scan.' },
      { icon: BadgeCheck, color: GREEN, title: 'Professionale', description: 'Mostra attenzione ai dettagli e semplifica la comunicazione.' },
      { icon: Clock, color: YELLOW, title: 'Risparmio di Tempo', description: 'Evita errori di battitura e compila automaticamente tutti i campi.' },
      { icon: BarChart3, color: INDIGO, title: 'Tracciabile', description: 'Monitora scansioni e interazioni con i tuoi QR Code.' },
      { icon: Palette, color: PURPLE, title: 'Personalizzabile', description: 'Personalizza stile, colori e aggiungi il tuo logo aziendale.' },
      { icon: Lock, color: YELLOW, title: 'Connessione protetta', description: 'Pagine e download passano sempre da una connessione cifrata (HTTPS).' },
    ],
    showAnalytics: true,
    analyticsTitle: 'Trasforma ogni scansione in un’',
    analyticsAccent: 'opportunità.',
    analyticsDescription:
      'I nostri QR Code dinamici ti aiutano a connetterti, monitorare e far crescere il tuo business.',
    ctaTitle: 'Pronto a creare il tuo',
    ctaAccent: 'QR Email?',
    ctaLabel: 'Vedi tutti i tipi di QR Code',
  },

  /* --------------------------------- TikTok ------------------------------- */
  tiktok: {
    heroTitle: 'QR Code',
    heroAccent: 'TikTok',
    heroSubtitle:
      'Trasforma il tuo profilo o video TikTok in un QR Code scansionabile in pochi secondi.',
    heroBullets: [
      { icon: Link2, label: 'Link diretti a profili, video e audio' },
      { icon: Zap, label: 'Scan rapido e affidabile' },
      { icon: BarChart3, label: 'Personalizza e traccia le scansioni' },
    ],
    heroVisual: 'phone',
    builderColumns: 2,
    formTitle: '1. Inserisci il link TikTok',
    formSubtitle: 'Aggiungi il link del profilo, video o audio TikTok che vuoi collegare.',
    previewCaption: 'Scansiona per vedere l’anteprima della destinazione.',
    featuresTitle: 'Perché usare QR TikTok?',
    features: [
      { icon: Link2, color: INDIGO, title: 'Collegamento Immediato', description: 'Porta utenti direttamente ai tuoi contenuti TikTok in un solo scan.' },
      { icon: BarChart3, color: YELLOW, title: 'Tracciamento Avanzato', description: 'Monitora scansioni, dispositivi e posizioni in tempo reale.' },
      { icon: Palette, color: RED, title: 'Personalizzazione Completa', description: 'Adatta colori, forme e testi al tuo brand.' },
      { icon: ShieldCheck, color: GREEN, title: 'Connessione protetta', description: 'Pagine e download passano sempre da una connessione cifrata (HTTPS).' },
      { icon: Smartphone, color: INDIGO, title: 'Compatibile con Tutti i Dispositivi', description: 'Funziona perfettamente su smartphone, tablet e desktop.' },
      { icon: Zap, color: YELLOW, title: 'Generazione Istantanea', description: 'Crea e scarica il tuo QR Code in pochi secondi.' },
    ],
    ctaTitle: 'Pronto a far crescere la tua presenza su',
    ctaAccent: 'TikTok?',
    ctaDescription: 'Crea il tuo QR Code e collega il tuo pubblico ai tuoi contenuti.',
    ctaLabel: 'Crea il tuo QR TikTok',
  },

  /* --------------------------------- vCard -------------------------------- */
  vcard: {
    eyebrow: 'QR vCard',
    heroTitle: 'Condividi i tuoi contatti',
    heroAccent: 'con un QR Code',
    heroSubtitle:
      'Nome, telefono, email e azienda in un QR Code: chi lo inquadra salva il tuo contatto in rubrica con un tocco. Il biglietto da visita digitale, senza carta.',
    heroVisual: 'card',
    showSocials: true,
    builderColumns: 2,
    formTitle: 'Crea la tua vCard',
    formSubtitle: 'Compila i campi e genera il QR Code in pochi secondi.',
    previewCaption: 'Ecco come apparirà la tua vCard.',
    featuresTitle: 'Perché scegliere la vCard di DenQr?',
    features: [
      { icon: Share2, color: INDIGO, title: 'Condivisione veloce', description: 'Condividi i tuoi contatti in un solo scan.' },
      { icon: RefreshCw, color: GREEN, title: 'Sempre aggiornata', description: 'Con la vCard dinamica modifichi i dati anche dopo la stampa.' },
      { icon: Award, color: PURPLE, title: 'Professionale e Moderna', description: 'Fai una grande impressione con un design elegante.' },
      { icon: ShieldCheck, color: RED, title: 'Salva in rubrica', description: 'Un tocco su «Salva contatto» e i dati finiscono nella rubrica del telefono.' },
      { icon: Heart, color: YELLOW, title: 'Niente carta', description: 'Un QR al posto di cento biglietti: sul banco, in vetrina o in firma email.' },
    ],
    ctaTitle: 'Pronto a creare la tua',
    ctaAccent: 'vCard?',
    ctaDescription:
      'Compila i tuoi dati, scegli lo stile e scarica il QR Code da mettere su biglietti, badge e firma email.',
    ctaLabel: 'Crea la tua vCard ora',
  },

  /* ------------------------------ X (Twitter) ----------------------------- */
  'x-twitter': {
    heroTitle: 'QR Code',
    heroAccent: 'X (Twitter)',
    heroSubtitle:
      'Porta chi ti incontra sul tuo profilo X con un solo scan. Niente handle da digitare, niente ricerche: la fotocamera basta.',
    heroVisual: 'phone',
    showSocials: true,
    builderColumns: 2,
    formTitle: 'Configura il tuo QR X',
    formSubtitle: 'Incolla il link del tuo profilo: va bene sia x.com sia twitter.com.',
    previewCaption: 'Scansiona per seguirmi su X',
    featuresTitle: 'Perché usare un QR per X?',
    features: [
      { icon: UserPlus, color: INDIGO, title: 'Più follower', description: 'Chi inquadra il codice arriva sul tuo profilo pronto per seguirti.' },
      { icon: Link2, color: SKY, title: 'Zero attriti', description: 'Nessun handle da ricordare o scrivere: un tocco e sei lì.' },
      { icon: Palette, color: YELLOW, title: 'In linea col brand', description: 'Colori, logo e forma del QR come li vuoi tu.' },
      { icon: BarChart3, color: RED, title: 'Scansioni tracciate', description: 'Con il QR dinamico vedi quante persone lo usano, quando e da dove.' },
      { icon: RefreshCw, color: PURPLE, title: 'Link modificabile', description: 'Cambi account o passi a un profilo aziendale? Aggiorni la destinazione senza rifare il codice.' },
      { icon: ShieldCheck, color: GREEN, title: 'Affidabile', description: 'Reindirizzamento sicuro e sempre funzionante.' },
    ],
    useCasesTitle: 'Dove metterlo',
    useCases: [
      { icon: CreditCard, color: INDIGO, title: 'Biglietti da visita', description: 'Aggiungi il QR accanto al tuo nome.' },
      { icon: Printer, color: RED, title: 'Volantini e poster', description: 'Fai crescere il seguito dal materiale stampato.' },
      { icon: Megaphone, color: PURPLE, title: 'Slide e conferenze', description: 'Chiudi l’intervento con il QR sul profilo.' },
      { icon: Ticket, color: PINK, title: 'Stand ed eventi', description: 'Chi passa dal tuo stand ti trova in un attimo.' },
      { icon: Store, color: YELLOW, title: 'Vetrina e negozio', description: 'Invita i clienti a seguirti per gli aggiornamenti.' },
      { icon: Mail, color: GREEN, title: 'Firma email', description: 'Un QR discreto sotto la firma.' },
      { icon: Share2, color: SKY, title: 'Altri social', description: 'Rimanda a X dalle storie e dai post degli altri canali.' },
      { icon: Globe, color: RED, title: 'Sito e blog', description: 'Nel footer o nella pagina contatti.' },
    ],
    ctaTitle: 'Pronto a far crescere il tuo',
    ctaAccent: 'profilo X?',
    ctaDescription: 'Crea il QR Code del tuo profilo e trasforma ogni incontro in un follower.',
    ctaLabel: 'Crea il tuo QR X',
  },

  /* ------------------------------ Google Form ---------------------------- */
  'google-form': {
    eyebrow: 'QR Google Form',
    heroTitle: 'QR Code',
    heroAccent: 'Google Form',
    heroSubtitle:
      'Fai aprire il tuo modulo o sondaggio Google con un solo scan. Nessun link lunghissimo da copiare: le risposte arrivano prima.',
    heroBullets: [
      { icon: MousePointerClick, label: 'Un tocco e il modulo è aperto' },
      { icon: BarChart3, label: 'Vedi quante scansioni riceve' },
      { icon: RefreshCw, label: 'Cambi il form senza rifare il QR' },
    ],
    heroVisual: 'phone',
    builderColumns: 2,
    formTitle: 'Inserisci il link del Google Form',
    formSubtitle: 'Su Google Form: pulsante “Invia” → icona del collegamento → copia il link.',
    previewCaption: 'Scansiona per compilare il modulo',
    featuresTitle: 'Perché usare un QR per il tuo Google Form?',
    features: [
      { icon: TrendingUp, color: INDIGO, title: 'Più risposte', description: 'Togli l’attrito del link da digitare e più persone completano il modulo.' },
      { icon: Printer, color: RED, title: 'Funziona sulla carta', description: 'Volantini, cartelli, ricevute: il QR porta al form senza scrivere nulla.' },
      { icon: BarChart3, color: YELLOW, title: 'Scansioni tracciate', description: 'Con il QR dinamico sai quante volte è stato inquadrato e da dove.' },
      { icon: RefreshCw, color: SKY, title: 'Modulo sostituibile', description: 'Nuova edizione del sondaggio? Aggiorni il link, il QR stampato resta valido.' },
      { icon: Palette, color: PURPLE, title: 'Personalizzabile', description: 'Adatta colori, logo e forma al tuo brand o all’evento.' },
      { icon: ShieldCheck, color: GREEN, title: 'Sicuro', description: 'Reindirizzamento affidabile verso il dominio ufficiale di Google.' },
    ],
    useCasesTitle: 'Dove usarlo',
    useCases: [
      { icon: Ticket, color: PINK, title: 'Feedback eventi', description: 'Un cartello all’uscita: com’è andata?' },
      { icon: UtensilsCrossed, color: GREEN, title: 'Recensioni al tavolo', description: 'Il QR sullo scontrino o sul segnaposto.' },
      { icon: UserPlus, color: INDIGO, title: 'Iscrizioni e liste d’attesa', description: 'Corsi, workshop, prove gratuite.' },
      { icon: Store, color: YELLOW, title: 'Sondaggi in negozio', description: 'Alla cassa o in vetrina.' },
      { icon: Briefcase, color: SKY, title: 'Onboarding e HR', description: 'Moduli per nuovi collaboratori o candidati.' },
      { icon: CalendarDays, color: RED, title: 'Prenotazioni', description: 'Richieste di appuntamento o partecipazione.' },
      { icon: Megaphone, color: PURPLE, title: 'Ricerche di mercato', description: 'Raccogli opinioni sul campo, in fiera o per strada.' },
      { icon: FileText, color: GREEN, title: 'Materiale formativo', description: 'Quiz e verifiche in aula.' },
    ],
    ctaTitle: 'Pronto a raccogliere',
    ctaAccent: 'più risposte?',
    ctaDescription: 'Crea il QR Code del tuo Google Form e mettilo dove i tuoi utenti lo trovano.',
    ctaLabel: 'Crea il tuo QR Google Form',
  },
};

/** Contenuto di default per i tipi non presenti nei mockup: stesso DS, stessi blocchi. */
function buildDefault(type: QrTypeDefinition): QrPageContent {
  return {
    heroTitle: 'QR Code',
    heroAccent: type.name,
    heroSubtitle: `${type.description}. Crea, personalizza e monitora il tuo QR Code in pochi secondi.`,
    descrizioneTipo: type.description,
    heroVisual: 'phone',
    showChipRow: type.inChipRow,
    builderColumns: 3,
    formTitle: `Genera il tuo QR ${type.name}`,
    featuresTitle: `Perché usare un QR ${type.name}?`,
    features: BASE_FEATURES,
    stepsTitle: 'Come funziona?',
    steps: BASE_STEPS,
    ctaTitle: 'Pronto a creare il tuo',
    ctaAccent: 'QR Code?',
    ctaDescription:
      'Crea, personalizza e traccia i tuoi QR Code in pochi secondi.',
    ctaLabel: 'Crea il tuo QR Code',
  };
}

export function getPageContent(slug: string): QrPageContent | null {
  const type = QR_TYPES_BY_SLUG.get(slug);
  if (!type) return null;
  const base = CONTENT[slug] ?? buildDefault(type);
  /* Menu: tre ragioni concrete al posto dei sei vantaggi generici, e niente
     "Come funziona": i tre passi li mostra già il builder. */
  if (slug === 'menu') {
    return {
      ...base,
      heroTitle: 'Condividi il tuo menu',
      heroAccent: 'con un QR Code',
      heroSubtitle: 'Piatti, foto e prezzi in un menu digitale che si apre dal telefono, senza app. Lo aggiorni quando vuoi e il QR sul tavolo resta lo stesso. Lo prepari gratis, lo pubblichi con Starter o Pro.',
      featuresTitle: 'Perché un menu digitale?',
      features: [
        { icon: RefreshCw, color: SKY, title: 'Prezzi sempre giusti', description: 'Cambi piatti e prezzi dal telefono: il QR sul tavolo resta lo stesso.' },
        { icon: Smartphone, color: INDIGO, title: 'Nessuna app', description: 'Si apre con la fotocamera, in un attimo, anche con poca rete.' },
        { icon: Palette, color: YELLOW, title: 'Il tuo stile', description: 'Sei disposizioni, foto, colori e caratteri del tuo locale.' },
      ],
      steps: undefined,
    };
  }
  return base;
}

/* ----------------------------- Contenuti home ----------------------------- */

export const HOME_FEATURES = BASE_FEATURES;

export const HOME_STEPS = BASE_STEPS.map((s, i) => ({
  ...s,
  title: ['Scegli', 'Personalizza', 'Genera'][i]!,
  description: [
    'Scegli il tipo di QR Code che vuoi creare.',
    'Aggiungi logo, colori, forma e dettagli.',
    'Genera e scarica il tuo QR Code personalizzato.',
  ][i]!,
}));

export const HOME_WHY = [
  { icon: Palette, color: RED, title: 'Completamente Personalizzabili', description: 'Personalizza colori, logo, forme e design del tuo QR Code.' },
  { icon: BarChart3, color: INDIGO, title: 'Statistiche Avanzate', description: 'Monitora scansioni, posizioni e dispositivi in tempo reale.' },
  { icon: Zap, color: YELLOW, title: 'Generazione Istantanea', description: 'Crea il tuo QR Code in pochi secondi, facile e veloce.' },
  { icon: RefreshCw, color: SKY, title: 'QR Code Dinamici', description: 'Modifica il contenuto senza cambiare il tuo QR Code.' },
  { icon: ShieldCheck, color: GREEN, title: 'Connessione protetta', description: 'Pagine e download passano sempre da una connessione cifrata (HTTPS).' },
  { icon: Smartphone, color: INDIGO, title: 'Compatibili con Tutti i Dispositivi', description: 'Funzionano perfettamente su smartphone, tablet e computer.' },
];

/**
 * VUOTO DI PROPOSITO. Le tre citazioni che c'erano prima ("Martina R., CEO,
 * Fashion Brand"...) non erano recensioni reali: lo diceva già il commento
 * qui sopra, ma finivano comunque in pagina con nome, ruolo e cinque
 * stelline come se lo fossero — trovato con `/impeccable critique`.
 *
 * Stessa regola di `HOME_CLIENT_LOGOS` in `content/home.ts`: la sezione
 * "Cosa dicono i nostri clienti" (`HomePage.tsx`) si mostra da sé solo
 * quando qui dentro ci sono citazioni vere e autorizzate. Finché l'array è
 * vuoto resta nascosta, invece di riempirla di nuovo con testimonianze
 * inventate.
 */
export const HOME_TESTIMONIALS: { quote: string; name: string; role: string; rating: number }[] =
  [];

/* Risposte verificate sul prodotto (piani in packages/db/src/plans.ts,
   formati in components/qr/DownloadDialog.tsx): se cambia un limite, va
   cambiato anche qui. */
export const HOME_FAQ = [
  { question: 'Che differenza c’è tra QR statico e dinamico?', answer: 'Lo statico ha il contenuto scritto dentro il codice: funziona per sempre, ma non si può più cambiare. Il dinamico punta a un indirizzo DenQr: la destinazione la cambi tu dalla dashboard e in più conta le scansioni.' },
  { question: 'Posso cambiare il link dopo aver stampato il QR?', answer: 'Sì, se il QR è dinamico: cambi la destinazione dalla dashboard e il codice già stampato porta subito al nuovo indirizzo. Niente ristampa.' },
  { question: 'Vedo quante persone scansionano il mio QR?', answer: 'Sì, per i QR dinamici: scansioni giorno per giorno, dispositivo e paese. Non raccogliamo nomi né contatti di chi scansiona.' },
  { question: 'I QR Code scadono?', answer: 'Gli statici mai: funzionano anche senza DenQr. I dinamici sul piano Free restano attivi 6 mesi, con un massimo di 500 scansioni ciascuno; con Starter e Pro non scadono e le scansioni sono illimitate. Un dinamico scaduto non viene cancellato: torna attivo passando a un piano a pagamento, senza ristampare.' },
  { question: 'Serve un account?', answer: 'No per i QR statici più comuni (link, WiFi, email, evento, posizione, testo, SMS e profili social): li crei e li scarichi subito in PNG o SVG. L’account, gratuito, serve per salvarli, creare QR dinamici e vedere le statistiche.' },
  { question: 'In che formati posso scaricarli?', answer: 'PNG e SVG su tutti i piani. Con Starter si aggiunge il PDF pronto da stampare, con Pro anche l’EPS per tipografie e Illustrator.' },
  /* Da qui in giù: le domande che si cercano su Google prima di creare un QR
     (le prime cinque le usa anche Contatti, quindi le nuove vanno in coda). */
  { question: 'Come si crea un QR Code gratis?', answer: 'Scegli il tipo di QR Code (link, WiFi, vCard, menu e altri), inserisci i dati, personalizza colori, logo e cornice e scaricalo. Per i QR statici non serve nemmeno un account.' },
  { question: 'Posso mettere il mio logo nel QR Code?', answer: 'Sì: carica il logo e scegli colori, forme e cornice. Tieni il logo piccolo e al centro, e prova sempre la scansione con un paio di telefoni prima di stampare.' },
  { question: 'Quanto deve essere grande un QR Code stampato?', answer: 'Almeno 2 × 2 cm su un biglietto da visita. Regola pratica: il lato del QR dovrebbe essere circa un decimo della distanza da cui verrà scansionato, quindi 30 cm per un cartello letto a 3 metri.' },
  { question: 'Il QR Code deve essere per forza bianco e nero?', answer: 'No. Puoi usare i colori del tuo brand purché il codice sia scuro su sfondo chiaro e ci sia un buon contrasto. Evita il codice chiaro su sfondo scuro: molti telefoni non lo leggono.' },
  { question: 'Serve un’app per scansionare un QR Code?', answer: 'No. La fotocamera di iPhone e della maggior parte degli Android legge i QR Code direttamente: basta inquadrarlo e toccare il link che compare.' },
  { question: 'Perché il mio QR Code non funziona?', answer: 'Le cause più comuni sono contrasto basso, stampa troppo piccola, margine bianco tagliato, logo troppo grande o link sbagliato. Con un QR dinamico il link si corregge senza ristampare.' },
];

export const CONTACT_CHANNELS: ContentItem[] = [
  { icon: MessageSquare, color: GREEN, title: 'WhatsApp', description: 'Chatta con noi su WhatsApp' },
  { icon: Smartphone, color: SKY, title: 'Chiamata', description: 'Parla direttamente con un operatore' },
  { icon: MessageSquare, color: INDIGO, title: 'Live Chat', description: 'Assistenza in tempo reale sul sito' },
  { icon: Bookmark, color: RED, title: 'FAQ', description: 'Trova risposte rapide alle domande comuni' },
];

export const ABOUT_VALUES: ContentItem[] = [
  { icon: Rocket, color: RED, title: 'Innovazione continua', description: 'Miglioriamo la piattaforma ogni settimana, ascoltando chi la usa ogni giorno.' },
  { icon: ShieldCheck, color: GREEN, title: 'Privacy prima di tutto', description: 'I dati dei tuoi utenti restano tuoi. Nessuna rivendita, nessuna sorpresa.' },
  { icon: Users, color: INDIGO, title: 'Supporto vero', description: 'Un team di persone, non un bot, pronto a risponderti in giornata.' },
];

export const RESOURCE_ITEMS: ContentItem[] = [
  { icon: FileText, color: INDIGO, title: 'Guide', description: 'Tutorial passo passo per ogni tipo di QR Code.' },
  { icon: Camera, color: RED, title: 'Casi d’uso', description: 'Come altri brand usano i QR Code nel mondo reale.' },
  { icon: Tags, color: YELLOW, title: 'Best practice', description: 'Dimensioni, contrasto e materiali per stampe perfette.' },
  { icon: CalendarDays, color: GREEN, title: 'Blog', description: 'Novità di prodotto e tendenze del settore.' },
  { icon: MousePointerClick, color: PURPLE, title: 'API e integrazioni', description: 'Collega DenQr ai tuoi strumenti preferiti.' },
  { icon: UserPlus, color: SKY, title: 'Community', description: 'Confrontati con altri utenti e con il nostro team.' },
];

/** Sottotitolo dell'hero tradotto: quello di default si traduce in due pezzi. */
export function sottotitoloHero(content: QrPageContent, tr: (testo: string, variabili?: Record<string, string | number>) => string): string {
  if (content.descrizioneTipo) {
    return tr('{descrizione}. Crea, personalizza e monitora il tuo QR Code in pochi secondi.', { descrizione: tr(content.descrizioneTipo) });
  }
  return tr(content.heroSubtitle);
}
