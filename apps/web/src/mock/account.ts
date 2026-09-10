/* MOCK — utente, piani e fatturazione. FASE 2: /api/me, /api/billing */

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  plan: 'free' | 'pro' | 'business';
  avatarInitials: string;
}

export const CURRENT_USER: User = {
  id: 'u_001',
  firstName: 'Mario',
  lastName: 'Rossi',
  email: 'mario.rossi@denqr.com',
  company: 'DenQr Srl',
  role: 'Marketing Manager',
  plan: 'pro',
  avatarInitials: 'MR',
};

export interface Plan {
  id: 'free' | 'pro' | 'business';
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'per sempre',
    description: 'Per iniziare a creare QR Code statici senza limiti di tempo.',
    features: [
      'QR Code statici illimitati',
      'Download PNG e SVG',
      'Personalizzazione colori e forma',
      '3 tipi di contenuto',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19,
    period: 'al mese',
    description: 'Per professionisti che vogliono tracciare ogni scansione.',
    features: [
      'Tutto del piano Free',
      '50 QR Code dinamici',
      'Statistiche avanzate in tempo reale',
      'Logo e cornici personalizzate',
      'Download PDF ed EPS',
      'Cartelle e organizzazione',
    ],
    highlighted: true,
  },
  {
    id: 'business',
    name: 'Business',
    price: 49,
    period: 'al mese',
    description: 'Per team e aziende con volumi elevati e più utenti.',
    features: [
      'Tutto del piano Pro',
      'QR Code dinamici illimitati',
      'Generazione bulk da CSV',
      'Template condivisi del team',
      'Utenti multipli e permessi',
      'Assistenza prioritaria',
    ],
  },
];

export const INVOICES = [
  { id: 'INV-2026-08', date: '2026-08-01T00:00:00.000Z', amount: 19, status: 'Pagata' },
  { id: 'INV-2026-07', date: '2026-07-01T00:00:00.000Z', amount: 19, status: 'Pagata' },
  { id: 'INV-2026-06', date: '2026-06-01T00:00:00.000Z', amount: 19, status: 'Pagata' },
  { id: 'INV-2026-05', date: '2026-05-01T00:00:00.000Z', amount: 19, status: 'Pagata' },
];

export interface Template {
  id: string;
  name: string;
  description: string;
  foreground: string;
  gradient: string | null;
  pattern: 'square' | 'dots' | 'rounded' | 'classy' | 'bars';
  eyeStyle: 'square' | 'rounded' | 'circle' | 'leaf';
}

/** Template dei mockup: Elegante · Minimal · Creativo · Aziendale · Colorato */
export const TEMPLATES: Template[] = [
  { id: 't1', name: 'Elegante', description: 'Nero pieno, occhi arrotondati', foreground: '#0C1B29', gradient: null, pattern: 'classy', eyeStyle: 'rounded' },
  { id: 't2', name: 'Minimal', description: 'Moduli quadrati, massima leggibilità', foreground: '#0C1B29', gradient: null, pattern: 'square', eyeStyle: 'square' },
  { id: 't3', name: 'Creativo', description: 'Punti e gradiente indigo', foreground: '#3D5DF9', gradient: '#E1306C', pattern: 'dots', eyeStyle: 'circle' },
  { id: 't4', name: 'Aziendale', description: 'Blu corporate con occhi netti', foreground: '#0A66C2', gradient: null, pattern: 'rounded', eyeStyle: 'square' },
  { id: 't5', name: 'Colorato', description: 'Giallo brand con occhi a foglia', foreground: '#FDB312', gradient: '#FD292C', pattern: 'rounded', eyeStyle: 'leaf' },
];

export const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Nuovo picco di scansioni',
    body: '“Menu Trattoria Roma” ha superato 8.000 scansioni.',
    at: '2026-09-02T08:10:00.000Z',
    unread: true,
  },
  {
    id: 'n2',
    title: 'QR Code in scadenza',
    body: '“Landing Black Friday” è scaduto il 01/12/2025.',
    at: '2026-09-01T18:40:00.000Z',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Fattura disponibile',
    body: 'La fattura INV-2026-08 è pronta per il download.',
    at: '2026-08-01T09:00:00.000Z',
    unread: false,
  },
];
