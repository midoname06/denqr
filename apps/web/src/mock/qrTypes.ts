import {
  AppWindow,
  AtSign,
  Bitcoin,
  Building2,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileText,
  Film,
  Globe,
  IdCard,
  Image,
  Instagram,
  Lightbulb,
  CircleHelp,
  KeyRound,
  Vote,
  Link2,
  Linkedin,
  MapPin,
  MessageCircle,
  MessageSquare,
  Music,
  Phone,
  Play,
  Share2,
  Star,
  Store,
  Twitter,
  Type,
  UtensilsCrossed,
  Video,
  Wifi,
  Smartphone,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { DEFAULT_CARD_COLOR } from '@/components/qr/vcardColors';

/* =========================================================================
   REGISTRO DEI TIPI DI QR CODE
   Unica sorgente di verità per icone, colori, slug e schema del form.
   In FASE 2 questo file può essere alimentato da `GET /api/qr-types`.
   ========================================================================= */

export type FieldKind =
  | 'text'
  | 'url'
  | 'email'
  | 'tel'
  | 'textarea'
  | 'select'
  | 'password'
  | 'file'
  | 'color'
  | 'toggle'
  | 'radio'
  | 'linklist'
  | 'card-template'
  | 'map'
  | 'file-upload-card'
  | 'hidden'
  | 'datetime'
  | 'smart-url'
  /** Banner che porta a DenQr Form: non ha un valore da salvare. */
  | 'promo-denqr-form';

export interface QrFieldSchema {
  name: string;
  label: string;
  kind: FieldKind;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  maxLength?: number;
  /** Larghezza nella griglia del form (default: intera). */
  span?: 'full' | 'half';
  /** Radio compatti in linea (pallino + etichetta), come nel builder della home. */
  inline?: boolean;
  options?: { value: string; label: string; description?: string }[];
  defaultValue?: string;
  accept?: string;
  /** Raggruppa i campi in sezioni collassabili (vCard). */
  group?: string;
}

export interface QrTypeDefinition {
  id: string;
  /** Segmento URL: /genera/<slug> */
  slug: string;
  name: string;
  /** Etichetta breve usata nella riga di chip del builder. */
  chipLabel: string;
  description: string;
  icon: LucideIcon;
  /** Colore proprietario del tipo, come nei mockup. */
  color: string;
  category: 'base' | 'social' | 'business' | 'media';
  /** Tag mostrato sulla card nella pagina "Cosa vuoi creare?". */
  tag?: string;
  /** Mostrato nella prima riga del menu dei tipi, quando è chiuso. */
  inChipRow?: boolean;
  /**
   * Tipo non offerto: sparisce dal menu, dalla home e dalle categorie, e la
   * sua pagina /genera/<slug> risponde 404. La definizione resta qui perché
   * rimetterlo in catalogo sia solo questione di togliere la riga.
   */
  ritirato?: boolean;
  /** Supporta il QR dinamico (tracciabile). */
  dynamic: boolean;
  fields: QrFieldSchema[];
}

/**
 * Scelta Statico/Dinamico mostrata all'utente.
 *
 * Va solo sui tipi in cui entrambe le versioni hanno senso: il contenuto sta
 * dentro il QR (statico) **oppure** dietro un nostro short link (dinamico,
 * modificabile e tracciabile). Tipicamente i tipi "un link e basta".
 */
const DYNAMIC_CHOICE: QrFieldSchema = {
  name: 'mode',
  label: 'Tipo di QR Code',
  kind: 'radio',
  defaultValue: 'static',
  options: [
    {
      value: 'static',
      label: 'Statico',
      description: 'Link fisso e permanente, senza scadenza.',
    },
    {
      value: 'dynamic',
      label: 'Dinamico',
      description: 'Modificabile e tracciabile in qualsiasi momento.',
    },
  ],
};

/**
 * Nessuna scelta: il tipo esiste **solo** in versione dinamica.
 *
 * Serve quando il contenuto vive sui nostri server e va riletto da un id
 * (pagina ospitata, file caricato, regole Smart URL): un QR statico non
 * potrebbe contenerlo. Campo nascosto e non un default implicito perché
 * `useQrBuilder` altrimenti manderebbe `mode: 'static'` e il server lo
 * rifiuterebbe.
 */
const SOLO_DINAMICO: QrFieldSchema = {
  name: 'mode',
  label: 'Tipo di QR Code',
  kind: 'hidden',
  defaultValue: 'dynamic',
};

export const QR_TYPES: QrTypeDefinition[] = [
  {
    id: 'website',
    slug: 'sito-web',
    name: 'Sito web',
    chipLabel: 'Website URL',
    description: 'Collega un sito web o una landing page',
    icon: Link2,
    color: '#6366F1',
    category: 'base',
    tag: 'Più usati',
    inChipRow: true,
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'URL del sito web',
        kind: 'url',
        placeholder: 'https://www.esempio.it',
        hint: 'Assicurati che il tuo URL sia corretto.',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'wifi',
    slug: 'wifi',
    name: 'WiFi',
    chipLabel: 'WiFi',
    description: 'Connetti alla tua rete WiFi',
    icon: Wifi,
    color: '#3D5DF9',
    category: 'base',
    tag: 'Accesso rapido',
    inChipRow: true,
    dynamic: false,
    fields: [
      {
        name: 'ssid',
        label: 'Nome della rete WiFi (SSID)',
        kind: 'text',
        placeholder: 'Es. Ufficio_Principale',
        required: true,
      },
      {
        name: 'security',
        label: 'Tipo di sicurezza',
        kind: 'select',
        defaultValue: 'wpa',
        required: true,
        options: [
          { value: 'wpa', label: 'WPA/WPA2/WPA3' },
          { value: 'wep', label: 'WEP' },
          { value: 'none', label: 'Nessuna password' },
        ],
      },
      {
        name: 'password',
        label: 'Password della rete',
        kind: 'password',
        placeholder: 'Inserisci la password',
      },
    ],
  },
  {
    id: 'vcard',
    slug: 'vcard',
    name: 'vCard',
    chipLabel: 'vCard',
    description: 'Condividi un biglietto da visita digitale',
    icon: IdCard,
    color: '#7C3AED',
    category: 'business',
    tag: 'Networking',
    inChipRow: true,
    dynamic: true,
    /* Il form vero è `VCardBuilder`, non `QrForm`: questi campi restano la
       descrizione dello schema (gruppi compresi), non ciò che viene reso. */
    fields: [
      { name: 'firstName', label: 'Nome', kind: 'text', placeholder: 'Mario', required: true, span: 'half', group: 'Informazioni personali' },
      { name: 'lastName', label: 'Cognome', kind: 'text', placeholder: 'Rossi', required: true, span: 'half', group: 'Informazioni personali' },
      { name: 'role', label: 'Titolo professionale', kind: 'text', placeholder: 'Marketing Manager', group: 'Informazioni personali' },
      { name: 'company', label: 'Azienda', kind: 'text', placeholder: 'DenQr Srl', group: 'Informazioni personali' },
      { name: 'photo', label: 'Foto profilo', kind: 'file', accept: 'image/*', group: 'Informazioni personali' },
      { name: 'phone', label: 'Telefono', kind: 'tel', placeholder: '+39 345 678 9012', span: 'half', group: 'Contatti' },
      { name: 'email', label: 'Email', kind: 'email', placeholder: 'nome@esempio.it', span: 'half', group: 'Contatti' },
      { name: 'website', label: 'Sito web', kind: 'url', placeholder: 'https://www.esempio.it', group: 'Contatti' },
      { name: 'address', label: 'Indirizzo', kind: 'text', placeholder: 'Via Roma 10, Milano', group: 'Indirizzo' },
      { name: 'linkedin', label: 'LinkedIn', kind: 'url', placeholder: 'https://linkedin.com/in/…', group: 'Social & Web' },
      /* Colore della card scritto esplicitamente: senza, il backend
         applicherebbe il suo default storico (indaco). */
      { name: 'cardColor', label: 'Colore della card', kind: 'hidden', defaultValue: DEFAULT_CARD_COLOR },
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'menu',
    slug: 'menu',
    name: 'Menu',
    chipLabel: 'Menu',
    description: 'Menu digitale con sezioni, piatti, prezzi e foto',
    icon: UtensilsCrossed,
    color: '#FDB312',
    category: 'business',
    tag: 'Ristorazione',
    dynamic: true,
    inChipRow: true,
    fields: [
      { name: 'venue', label: 'Nome del locale', kind: 'text', placeholder: 'Es. Pizzeria Vesuvio', required: true },
      /* Sezioni e piatti li gestisce MenuBuilder: qui serve solo il default `[]`. */
      { name: 'sections', label: 'Sezioni', kind: 'linklist' },
      /* Pagina ospitata: esiste solo come QR dinamico. Senza questo campo
         useQrBuilder manda `mode: 'static'` di default e il server lo rifiuta. */
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'email',
    slug: 'email',
    name: 'Email',
    chipLabel: 'Email',
    description: 'Apri un’email precompilata',
    icon: AtSign,
    color: '#EF4444',
    category: 'base',
    tag: 'Comunicazione',
    inChipRow: true,
    dynamic: false,
    fields: [
      {
        name: 'to',
        label: 'Email del destinatario',
        kind: 'email',
        placeholder: 'nome@esempio.com',
        required: true,
      },
      {
        name: 'subject',
        label: 'Oggetto dell’email',
        kind: 'text',
        placeholder: 'Oggetto del messaggio',
      },
      {
        name: 'body',
        label: 'Messaggio',
        kind: 'textarea',
        placeholder: 'Scrivi il tuo messaggio…',
        maxLength: 500,
      },
    ],
  },
  {
    id: 'phone',
    slug: 'telefono',
    name: 'Telefono',
    chipLabel: 'Phone Line',
    description: 'Avvia una chiamata con un tap',
    icon: Phone,
    color: '#0EA5E9',
    category: 'base',
    inChipRow: true,
    dynamic: true,
    fields: [
      {
        name: 'phone',
        label: 'Numero di telefono',
        kind: 'tel',
        placeholder: '+39 333 123 4567',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'whatsapp',
    slug: 'whatsapp',
    name: 'WhatsApp',
    chipLabel: 'WhatsApp',
    description: 'Avvia una chat WhatsApp all’istante',
    icon: MessageCircle,
    color: '#22C55E',
    category: 'social',
    tag: 'Comunicazione',
    inChipRow: true,
    dynamic: true,
    fields: [
      {
        name: 'phone',
        label: 'Numero WhatsApp',
        kind: 'tel',
        placeholder: '+39 331 123 4567',
        required: true,
      },
      {
        name: 'message',
        label: 'Messaggio precompilato (opzionale)',
        kind: 'textarea',
        placeholder: 'Ciao! Vorrei ricevere maggiori informazioni.',
        maxLength: 150,
      },
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'location',
    slug: 'posizione',
    name: 'Posizione',
    chipLabel: 'Posizione',
    description: 'Apri una posizione in Google Maps',
    icon: MapPin,
    color: '#D946EF',
    category: 'business',
    tag: 'Navigazione',
    inChipRow: true,
    dynamic: false,
    fields: [
      {
        name: 'address',
        label: 'Indirizzo',
        kind: 'map',
        placeholder: 'Es. Via Roma, 10, Milano',
        hint: 'Inserisci un indirizzo o trascina il pin sulla mappa.',
        required: true,
      },
    ],
  },
  {
    id: 'sms',
    slug: 'sms',
    name: 'SMS',
    chipLabel: 'SMS',
    description: 'Invia un SMS precompilato',
    icon: MessageSquare,
    color: '#3B82F6',
    category: 'base',
    inChipRow: true,
    dynamic: false,
    fields: [
      {
        name: 'phone',
        label: 'Numero di telefono',
        kind: 'tel',
        placeholder: 'Es. 333 123 4567',
        required: true,
      },
      {
        name: 'message',
        label: 'Messaggio precompilato (facoltativo)',
        kind: 'textarea',
        placeholder:
          'Es. Ciao! Ho scansionato il tuo QR code e vorrei ricevere maggiori informazioni.',
        maxLength: 160,
      },
    ],
  },
  {
    id: 'bitcoin',
    slug: 'bitcoin',
    ritirato: true,
    name: 'Bitcoin',
    chipLabel: 'Bitcoin',
    description: 'Ricevi pagamenti in criptovaluta',
    icon: Bitcoin,
    color: '#F97316',
    category: 'business',
    inChipRow: true,
    dynamic: false,
    fields: [
      {
        name: 'address',
        label: 'Indirizzo del wallet',
        kind: 'text',
        placeholder: 'bc1q…',
        required: true,
      },
      { name: 'amount', label: 'Importo (opzionale)', kind: 'text', placeholder: '0.005', span: 'half' },
      { name: 'label', label: 'Etichetta', kind: 'text', placeholder: 'Pagamento ordine', span: 'half' },
    ],
  },
  {
    id: 'appstore',
    slug: 'app-store',
    name: 'App Store',
    chipLabel: 'App Store',
    description: 'Reindirizza ai diversi App Store',
    icon: AppWindow,
    color: '#3D5DF9',
    category: 'media',
    tag: 'Download App',
    inChipRow: true,
    dynamic: true,
    fields: [
      {
        name: 'appName',
        label: 'Nome della tua app',
        kind: 'text',
        placeholder: 'Es. MyAwesomeApp',
        required: true,
      },
      {
        name: 'ios',
        label: 'Link App Store (iOS)',
        kind: 'url',
        placeholder: 'https://apps.apple.com/app/your-app',
      },
      {
        name: 'android',
        label: 'Link Google Play (Android)',
        kind: 'url',
        placeholder: 'https://play.google.com/store/apps/details?id=your-app',
      },
      { name: 'logo', label: 'Aggiungi logo (opzionale)', kind: 'file', accept: 'image/png,image/jpeg' },
      SOLO_DINAMICO,
    ],
  },
  {
    /* Diventata "File" (vedi sotto, slug "file"): questo blocco resta solo
       perché un QR "PDF" esistente in dashboard deve continuare a trovare
       il proprio tipo. Nessuna pagina nuova la propone più. */
    id: 'pdf',
    slug: 'pdf',
    ritirato: true,
    name: 'PDF',
    chipLabel: 'PDF',
    description: 'Apri un documento PDF',
    icon: FileText,
    color: '#EF4444',
    category: 'media',
    dynamic: true,
    fields: [
      { name: 'file', label: 'Carica il tuo documento', kind: 'file', accept: '.pdf,image/*', required: true },
    ],
  },
  {
    /* Assorbita da "File" (slug "file"), che carica già qualsiasi file,
       immagini comprese. Il blocco resta `ritirato` così un QR "Immagine"
       già creato continua a trovare il proprio nome in dashboard; chi apre
       /genera/immagine viene reindirizzato a /genera/file (SLUG_ALIASES). */
    id: 'image',
    slug: 'immagine',
    ritirato: true,
    name: 'Immagine',
    chipLabel: 'Immagine',
    description: 'Mostra un’immagine o una foto',
    icon: Image,
    color: '#3B82F6',
    category: 'media',
    dynamic: true,
    fields: [
      {
        name: 'file',
        label: 'Carica la tua immagine',
        kind: 'file',
        accept: 'image/*',
        required: true,
      },
    ],
  },
  {
    id: 'video',
    slug: 'video',
    name: 'Video',
    chipLabel: 'Video',
    description: 'Una pagina col tuo video, da YouTube o Vimeo',
    icon: Video,
    color: '#EC4899',
    category: 'media',
    tag: 'Lettore video',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'Link del video',
        kind: 'url',
        placeholder: 'https://www.youtube.com/watch?v=…',
        hint: 'YouTube, Vimeo o il link diretto a un file .mp4/.webm già online. Il video resta dov’è: qui non occupa spazio.',
        required: true,
      },
      { name: 'title', label: 'Titolo', kind: 'text', placeholder: 'Es. Come si monta il prodotto', maxLength: 120 },
      { name: 'description', label: 'Descrizione (opzionale)', kind: 'textarea', placeholder: 'Due righe su cosa mostra il video…', maxLength: 600 },
      { name: 'buttonLabel', label: 'Testo del pulsante (opzionale)', kind: 'text', placeholder: 'Es. Acquista ora', maxLength: 40, span: 'half' },
      { name: 'buttonUrl', label: 'Link del pulsante', kind: 'url', placeholder: 'https://…', span: 'half' },
      { name: 'autoplay', label: 'Avvia da solo', kind: 'toggle', hint: 'Parte in automatico (senza audio, come richiedono i telefoni).' },
      /* Pagina ospitata con il lettore: esiste solo in versione dinamica. */
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'mp3',
    slug: 'mp3',
    ritirato: true,
    name: 'MP3',
    chipLabel: 'MP3',
    description: 'Condividi un file audio',
    icon: Music,
    color: '#8B5CF6',
    category: 'media',
    dynamic: true,
    fields: [
      { name: 'file', label: 'Carica il file audio', kind: 'file', accept: 'audio/*', required: true },
    ],
  },
  {
    id: 'file',
    slug: 'file',
    name: 'File',
    chipLabel: 'File',
    description: 'Condividi un documento, un’immagine, un PDF o un file da scaricare',
    icon: FileText,
    color: '#EF4444',
    category: 'media',
    tag: 'Documenti e immagini',
    dynamic: true,
    fields: [
      { name: 'fileId', label: 'Carica il tuo file', kind: 'file-upload-card', required: true },
      /* Nessuna scelta Statico/Dinamico: il file vive sui nostri server
         (serve un id da rileggere), quindi il QR "File" esiste solo in
         versione dinamica — come per vCard e Più Links. */
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'review',
    slug: 'recensioni',
    name: 'Recensioni',
    chipLabel: 'Recensioni',
    description: 'Richiedi una recensione ai tuoi clienti',
    icon: Star,
    color: '#EF4444',
    category: 'business',
    tag: 'Fiducia e credibilità',
    dynamic: true,
    fields: [
      {
        name: 'placeUrl',
        label: 'Link della scheda Google',
        kind: 'url',
        placeholder: 'https://g.page/r/…',
        required: true,
      },
      { name: 'business', label: 'Nome attività', kind: 'text', placeholder: 'Es. Bar Centrale' },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'event',
    slug: 'evento',
    name: 'Evento',
    chipLabel: 'Evento',
    description: 'Aggiungi un evento al calendario',
    icon: CalendarDays,
    color: '#0EA5E9',
    category: 'business',
    dynamic: false,
    fields: [
      { name: 'title', label: 'Titolo evento', kind: 'text', placeholder: 'Es. Open Day', required: true },
      { name: 'start', label: 'Inizio', kind: 'datetime', span: 'half', required: true },
      { name: 'end', label: 'Fine', kind: 'datetime', span: 'half' },
      { name: 'place', label: 'Luogo', kind: 'text', placeholder: 'Via Roma 10, Milano' },
    ],
  },
  {
    id: 'landing',
    slug: 'landing-page',
    ritirato: true,
    name: 'Landing Page',
    chipLabel: 'Landing',
    description: 'Crea una pagina dedicata al volo',
    icon: Globe,
    color: '#14B8A6',
    category: 'business',
    dynamic: true,
    fields: [
      { name: 'title', label: 'Titolo della pagina', kind: 'text', placeholder: 'La mia attività', required: true },
      { name: 'subtitle', label: 'Sottotitolo', kind: 'text', placeholder: 'Tutti i miei link in un unico posto' },
      { name: 'body', label: 'Descrizione', kind: 'textarea', maxLength: 300 },
    ],
  },
  {
    /* DenQr Page: il builder vive in /dashboard/pagine (editor + anteprima
       live), non in /genera. `ritirato` la tiene fuori dal catalogo dei
       tipi, ma la definizione serve a useQrBuilder e alla lista dei QR. */
    id: 'denqrpage',
    slug: 'denqr-page',
    ritirato: true,
    name: 'DenQr Page',
    chipLabel: 'DenQr Page',
    description: 'La tua pagina con link, social e contatti in un solo QR',
    icon: Smartphone,
    color: '#9FE870',
    category: 'social',
    tag: 'Pagina online',
    dynamic: true,
    fields: [
      { name: 'name', label: 'Nome', kind: 'text', required: true },
      SOLO_DINAMICO,
    ],
  },
  {
    /* DenQr Page: il builder vive in /dashboard/pagine (editor + anteprima
       live), non in /genera. `ritirato` la tiene fuori dal catalogo dei
       tipi, ma la definizione serve a useQrBuilder e alla lista dei QR. */
    id: 'denqrform',
    slug: 'denqr-form',
    ritirato: true,
    name: 'DenQr Form',
    chipLabel: 'DenQr Form',
    description: 'Un modulo da compilare dal telefono, con le risposte in dashboard',
    icon: ClipboardList,
    color: '#9FE870',
    category: 'business',
    tag: 'Moduli e quiz',
    dynamic: true,
    fields: [
      { name: 'title', label: 'Titolo', kind: 'text', required: true },
      SOLO_DINAMICO,
    ],
  },
  {
    /* DenQr IdeaLab: si crea e si gestisce in /dashboard/idealab. `ritirato`
       lo tiene fuori dal catalogo dei tipi; la definizione serve alla lista dei QR. */
    id: 'idealab',
    slug: 'idealab',
    ritirato: true,
    name: 'DenQr IdeaLab',
    chipLabel: 'IdeaLab',
    description: 'Un laboratorio per raccogliere idee tramite QR Code',
    icon: Lightbulb,
    color: '#9FE870',
    category: 'business',
    tag: 'Raccolta idee',
    dynamic: true,
    fields: [
      { name: 'title', label: 'Titolo', kind: 'text', required: true },
      { name: 'description', label: 'Descrizione', kind: 'textarea' },
      SOLO_DINAMICO,
    ],
  },
  {
    /* DenQr Quiz: si crea e si gestisce in /dashboard/quiz. `ritirato` lo
       tiene fuori dal catalogo dei tipi; la definizione serve alla lista dei QR. */
    id: 'denqrquiz',
    slug: 'denqrquiz',
    ritirato: true,
    name: 'DenQr Quiz',
    chipLabel: 'Quiz',
    description: 'Un quiz con punteggio e classifica tramite QR Code',
    icon: CircleHelp,
    color: '#9FE870',
    category: 'business',
    tag: 'Quiz',
    dynamic: true,
    fields: [
      { name: 'title', label: 'Titolo', kind: 'text', required: true },
      { name: 'description', label: 'Descrizione', kind: 'textarea' },
      SOLO_DINAMICO,
    ],
  },
  {
    /* DenQr Vote: si crea e si gestisce in /dashboard/vote. `ritirato` lo
       tiene fuori dal catalogo dei tipi; la definizione serve alla lista dei QR. */
    id: 'denqrvote',
    slug: 'denqrvote',
    ritirato: true,
    name: 'DenQr Vote',
    chipLabel: 'Vote',
    description: 'Votazioni live con QR Code e risultati in tempo reale',
    icon: Vote,
    color: '#9FE870',
    category: 'business',
    tag: 'Vote',
    dynamic: true,
    fields: [
      { name: 'titolo', label: 'Titolo', kind: 'text', required: true },
      { name: 'domanda', label: 'Domanda', kind: 'text', required: true },
      SOLO_DINAMICO,
    ],
  },
  {
    /* DenQr Lost: si crea e si gestisce in /dashboard/lost. `ritirato` lo
       tiene fuori dal catalogo dei tipi; la definizione serve alla lista dei QR. */
    id: 'denqrlost',
    slug: 'denqrlost',
    ritirato: true,
    name: 'DenQr Lost',
    chipLabel: 'Lost',
    description: 'Un QR per ritrovare i tuoi oggetti: chi li trova ti scrive senza vedere i tuoi dati',
    icon: KeyRound,
    color: '#9FE870',
    category: 'business',
    tag: 'Lost',
    dynamic: true,
    fields: [
      { name: 'nome', label: 'Nome dell’oggetto', kind: 'text', required: true },
      { name: 'descrizione', label: 'Descrizione', kind: 'textarea' },
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'multilink',
    slug: 'piu-links',
    name: 'Più Links',
    chipLabel: 'Più Links',
    description: 'Promuovi la tua attività, servizio o profilo',
    icon: Share2,
    color: '#FDB312',
    category: 'social',
    tag: 'Tutto-in-uno',
    dynamic: true,
    fields: [
      { name: 'title', label: 'Titolo', kind: 'text', placeholder: 'es. La mia attività', required: true, group: 'Informazioni generali' },
      { name: 'subtitle', label: 'Sottotitolo', kind: 'text', placeholder: 'es. Tutti i miei link in un unico posto', group: 'Informazioni generali' },
      { name: 'links', label: 'La tua lista di link', kind: 'linklist', group: 'Link' },
      /* Pagina ospitata sui nostri server (serve un id da rileggere): solo
         QR dinamico, come "File" e "Music". Senza questo campo useQrBuilder
         manda `mode: 'static'` di default e il server lo rifiuta. */
      SOLO_DINAMICO,
    ],
  },
  {
    /* Backend: `mp3` (packages/core/src/registry/plugins-hosted.ts), la
       variante di "File" con `kind` fisso a 'audio' — vedi TYPE_ID_ALIAS in
       qrService.ts. Passo 1 identico a "File": si carica un vero file
       audio, non si compila una lista di link (prima versione di questo
       tipo, sostituita su richiesta per essere uguale al generatore MP3
       di riferimento). */
    id: 'music',
    slug: 'musica',
    /* Non offerto (richiesta dell'utente, 9 ott 2026): sparisce dal catalogo
       e /genera/musica risponde 404. I QR Music già creati continuano ad
       aprirsi: il backend (tipo `mp3`) non cambia. */
    ritirato: true,
    name: 'Music',
    chipLabel: 'Music',
    description: 'Condividi un brano MP3 o WAV con un QR Code',
    icon: Music,
    color: '#8B5CF6',
    category: 'social',
    tag: 'Audio',
    dynamic: true,
    fields: [
      {
        name: 'fileId',
        label: 'Carica File',
        kind: 'file-upload-card',
        required: true,
        accept: '.mp3,.wav,audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/wave',
        hint: 'Il QR Code MP3 è disponibile solo in versione dinamica: il file audio resta sui nostri server e il codice continua a puntarci anche se lo sostituisci.',
      },
      SOLO_DINAMICO,
    ],
  },
  {
    id: 'instagram',
    slug: 'instagram',
    name: 'Instagram',
    chipLabel: 'Instagram',
    description: 'Collega il tuo profilo Instagram',
    icon: Instagram,
    color: '#E1306C',
    category: 'social',
    tag: 'Social',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'URL Instagram',
        kind: 'url',
        placeholder: 'https://instagram.com/tuonome',
        hint: 'Inserisci il link del tuo profilo Instagram.',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'facebook',
    slug: 'facebook',
    name: 'Facebook',
    chipLabel: 'Facebook',
    description: 'Aumenta i follower della tua pagina',
    icon: MessageCircle,
    color: '#1877F2',
    category: 'social',
    tag: 'Social',
    dynamic: true,
    fields: [
      {
        name: 'kind',
        label: 'Tipo di collegamento',
        kind: 'radio',
        defaultValue: 'page',
        options: [
          { value: 'page', label: 'Pagina Facebook', description: 'Ideale per business e brand' },
          { value: 'profile', label: 'Profilo Facebook', description: 'Ideale per profili personali' },
        ],
      },
      {
        name: 'url',
        label: 'URL della tua pagina Facebook',
        kind: 'url',
        placeholder: 'https://facebook.com/tuapagina',
        hint: 'Inserisci l’URL completo della tua pagina Facebook.',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'text',
    slug: 'testo',
    name: 'Testo',
    chipLabel: 'Testo',
    description: 'Mostra un messaggio di testo semplice',
    icon: Type,
    color: '#F59E0B',
    category: 'base',
    dynamic: false,
    fields: [
      {
        name: 'text',
        label: 'Il tuo testo',
        kind: 'textarea',
        placeholder: 'Scrivi qui il testo da mostrare…',
        maxLength: 300,
        required: true,
      },
    ],
  },
  {
    id: 'youtube',
    slug: 'youtube',
    name: 'YouTube',
    chipLabel: 'YouTube',
    description: 'Condividi un video o un canale',
    icon: Play,
    color: '#FF0000',
    category: 'social',
    tag: 'Video',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'Inserisci l’URL di YouTube',
        kind: 'url',
        placeholder: 'https://www.youtube.com/watch?v=…',
        hint: 'Supporta URL di video, Shorts o canali YouTube.',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'tiktok',
    slug: 'tiktok',
    name: 'TikTok',
    chipLabel: 'TikTok',
    description: 'Promuovi i tuoi video e il tuo profilo',
    icon: Film,
    color: '#0C1B29',
    category: 'social',
    tag: 'Social Video',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'Link TikTok',
        kind: 'url',
        placeholder: 'https://www.tiktok.com/@username/video/1234567890',
        hint: 'Aggiungi il link del profilo, video o audio TikTok che vuoi collegare.',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'pinterest',
    slug: 'pinterest',
    name: 'Pinterest',
    chipLabel: 'Pinterest',
    description: 'Condividi le tue bacheche e i tuoi pin',
    icon: Store,
    color: '#E60023',
    category: 'social',
    tag: 'Ispirazione',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'Link profilo Pinterest',
        kind: 'url',
        placeholder: 'https://pinterest.com/tuo-username',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'linkedin',
    slug: 'linkedin',
    name: 'LinkedIn',
    chipLabel: 'LinkedIn',
    description: 'Il tuo profilo professionale',
    icon: Linkedin,
    color: '#0A66C2',
    category: 'social',
    tag: 'Networking',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'URL del profilo LinkedIn',
        kind: 'url',
        placeholder: 'https://linkedin.com/in/tuonome',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'x-twitter',
    slug: 'x-twitter',
    name: 'X (Twitter)',
    chipLabel: 'X',
    description: 'Collega il tuo profilo X',
    icon: Twitter,
    color: '#0C1B29',
    category: 'social',
    tag: 'Social',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'URL del profilo X',
        kind: 'url',
        placeholder: 'https://x.com/tuonome',
        hint: 'Va bene sia x.com sia twitter.com.',
        required: true,
      },
      DYNAMIC_CHOICE,
    ],
  },
  {
    id: 'google-form',
    slug: 'google-form',
    name: 'Google Form',
    chipLabel: 'Google Form',
    description: 'Apri un modulo o un sondaggio Google',
    icon: ClipboardList,
    color: '#7248B9',
    category: 'business',
    tag: 'Moduli e sondaggi',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'Link del Google Form',
        kind: 'url',
        placeholder: 'https://docs.google.com/forms/d/e/…/viewform',
        hint: 'Incolla il link che ottieni dal pulsante “Invia” → icona del collegamento.',
        required: true,
      },
      DYNAMIC_CHOICE,
      { name: 'promoDenqrForm', label: 'DenQr Form', kind: 'promo-denqr-form' },
    ],
  },
  {
    id: 'business',
    slug: 'business-page',
    ritirato: true,
    name: 'Business Page',
    chipLabel: 'Business',
    description: 'La vetrina digitale della tua azienda',
    icon: Building2,
    color: '#0EA5E9',
    category: 'business',
    dynamic: true,
    fields: [
      { name: 'company', label: 'Nome azienda', kind: 'text', placeholder: 'DenQr Srl', required: true },
      { name: 'claim', label: 'Claim', kind: 'text', placeholder: 'La soluzione completa per i tuoi QR Code' },
      { name: 'website', label: 'Sito web', kind: 'url', placeholder: 'https://www.denqr.com' },
    ],
  },
  {
    /* Sostituito da "Smart URL" (vedi sotto) su richiesta: il blocco resta
       solo per i coupon già salvati in dashboard. */
    id: 'coupon',
    slug: 'coupon',
    ritirato: true,
    name: 'Coupon',
    chipLabel: 'Coupon',
    description: 'Distribuisci sconti e promozioni',
    icon: CreditCard,
    color: '#22C55E',
    category: 'business',
    dynamic: true,
    fields: [
      { name: 'title', label: 'Titolo del coupon', kind: 'text', placeholder: 'Es. -20% su tutto', required: true },
      { name: 'code', label: 'Codice sconto', kind: 'text', placeholder: 'PRIMAVERA20', span: 'half' },
      { name: 'expiry', label: 'Valido fino al', kind: 'text', placeholder: 'gg/mm/aaaa', span: 'half' },
      SOLO_DINAMICO,
    ],
  },
  {
    /* Backend: `url` (lo stesso di "Sito web") — uno Smart URL è un URL
       normale più delle regole (`rules`), un campo a parte dal payload del
       tipo che il rules engine già reale valuta a ogni scansione (vedi
       `apps/redirect/src/resolver.ts` e `packages/core/src/rules.ts`, non
       scritti oggi: c'erano già, solo senza un modo per compilarli dal
       sito). Qui si copre il caso d'uso più comune — destinazione diversa
       per iOS/Android — non l'intero motore (paese, orario, ecc.), che
       resta raggiungibile solo via API. */
    id: 'smarturl',
    slug: 'smart-url',
    name: 'Smart URL',
    chipLabel: 'Smart URL',
    description: 'Un link che cambia destinazione per paese, lingua, orario o area',
    icon: Share2,
    color: '#22C55E',
    category: 'business',
    dynamic: true,
    fields: [
      {
        name: 'url',
        label: 'URL predefinito',
        kind: 'smart-url',
        placeholder: 'https://www.esempio.it',
        hint: 'La destinazione usata quando nessuna regola per dispositivo corrisponde.',
        required: true,
      },
      SOLO_DINAMICO,
    ],
  },
];

/* ------------------------------ Lookup helpers ---------------------------- */

/** I tipi effettivamente offerti: è questa la lista che vede tutta la UI. */
export const QR_TYPES_ATTIVI = QR_TYPES.filter((t) => !t.ritirato);

/**
 * La vetrina dei tipi: i tipi del generatore più DenQr Page e DenQr Form, che
 * non si creano in /genera (hanno un editor dedicato in dashboard) ma devono
 * comparire accanto agli altri, nella pagina Genera, nella riga dei tipi e nel
 * menu della home. Il collegamento giusto lo dà `hrefTipo`.
 */
export const QR_TYPES_VETRINA = (() => {
  const lista = [...QR_TYPES_ATTIVI];
  const extra = ['denqrpage', 'denqrform']
    .map((id) => QR_TYPES.find((t) => t.id === id))
    .filter((t): t is QrTypeDefinition => Boolean(t));
  const dopo = lista.findIndex((t) => t.slug === 'piu-links');
  lista.splice(dopo >= 0 ? dopo + 1 : lista.length, 0, ...extra);
  return lista;
})();

/** Dove porta un tipo: il builder di /genera, oppure la pagina del prodotto per Page e Form. */
export const hrefTipo = (slug: string): string =>
  slug === 'denqr-page' ? '/denqr-page' : slug === 'denqr-form' ? '/denqr-form' : `/genera/${slug}`;

/**
 * Come `hrefTipo`, ma per i menu dei tipi: si arriva già sul builder
 * (`#builder`), non in cima alla pagina. Page e Form restano sulla pagina
 * del prodotto, che non ha un builder.
 */
export const hrefBuilderTipo = (slug: string): string => {
  const href = hrefTipo(slug);
  return href.startsWith('/genera/') ? `${href}#builder` : href;
};

export const QR_TYPES_BY_SLUG = new Map(QR_TYPES_ATTIVI.map((t) => [t.slug, t]));
/* Include anche i tipi ritirati: la dashboard deve poter dare un nome a un QR
   creato quando quel tipo era ancora offerto (es. "Immagine", "PDF"). */
export const QR_TYPES_BY_ID = new Map(QR_TYPES.map((t) => [t.id, t]));

/** Vecchi slug che ora puntano a un tipo più generico. */
export const SLUG_ALIASES: Record<string, string> = {
  immagine: 'file',
  pdf: 'file',
};

export function getQrType(slug: string): QrTypeDefinition | undefined {
  return QR_TYPES_BY_SLUG.get(slug);
}

/**
 * Menu dei tipi in cima al builder. Chiuso mostra `CHIP_ROW_TYPES` su una
 * riga sola; aperto mostra tutto il catalogo, come nel riferimento.
 */
export const CHIP_ROW_TYPES = QR_TYPES_ATTIVI.filter((t) => t.inChipRow);

export const QR_CATEGORIES: { id: QrTypeDefinition['category']; label: string }[] = [
  { id: 'base', label: 'Essenziali' },
  { id: 'social', label: 'Social' },
  { id: 'business', label: 'Business' },
  { id: 'media', label: 'Media e file' },
];
