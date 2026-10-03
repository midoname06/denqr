import type { SeriesPoint } from '@/components/ui/Chart';

/* MOCK — in FASE 2: GET /api/analytics?range=30d */

export const SCANS_30D: SeriesPoint[] = [
  { label: '01 Ago', value: 640 },
  { label: '04 Ago', value: 720 },
  { label: '07 Ago', value: 690 },
  { label: '10 Ago', value: 880 },
  { label: '13 Ago', value: 1020 },
  { label: '16 Ago', value: 940 },
  { label: '19 Ago', value: 1180 },
  { label: '22 Ago', value: 1090 },
  { label: '25 Ago', value: 1340 },
  { label: '28 Ago', value: 1520 },
  { label: '31 Ago', value: 1460 },
];

export const SCANS_12M: SeriesPoint[] = [
  { label: 'Set', value: 8200 },
  { label: 'Ott', value: 9100 },
  { label: 'Nov', value: 11800 },
  { label: 'Dic', value: 14200 },
  { label: 'Gen', value: 12600 },
  { label: 'Feb', value: 13900 },
  { label: 'Mar', value: 15400 },
  { label: 'Apr', value: 16800 },
  { label: 'Mag', value: 18100 },
  { label: 'Giu', value: 19600 },
  { label: 'Lug', value: 21400 },
  { label: 'Ago', value: 24532 },
];

export const DEVICES = [
  { label: 'Mobile', value: 76, color: '#9FE870' },
  { label: 'Desktop', value: 18, color: '#163300' },
  { label: 'Tablet', value: 6, color: '#6B6E69' },
];

export const OS_SPLIT = [
  { label: 'iOS', value: 54, color: '#163300' },
  { label: 'Android', value: 39, color: '#9FE870' },
  { label: 'Altro', value: 7, color: '#6B6E69' },
];

export const TOP_COUNTRIES = [
  { country: 'Italia', scans: 18420, share: 75 },
  { country: 'Svizzera', scans: 2140, share: 9 },
  { country: 'Germania', scans: 1680, share: 7 },
  { country: 'Francia', scans: 1210, share: 5 },
  { country: 'Spagna', scans: 1082, share: 4 },
];

export const TOP_CITIES = [
  { city: 'Milano', scans: 7840 },
  { city: 'Roma', scans: 5210 },
  { city: 'Torino', scans: 2980 },
  { city: 'Bologna', scans: 2140 },
  { city: 'Napoli', scans: 1760 },
];

export const HOMEPAGE_STATS = {
  generated: 24532,
  scans: 245123,
  activeUsers: 8421,
  scanRate: 87.3,
};

export const DASHBOARD_TOTALS = [
  { label: 'Scansioni totali', value: 24532, delta: 12.5 },
  { label: 'Utenti unici', value: 8421, delta: 8.7 },
  { label: 'Paesi', value: 42, delta: 5.3 },
];

export const RECENT_SCANS = [
  { id: 's1', qr: 'Menu Trattoria Roma', city: 'Milano', device: 'iPhone 15', at: '2026-09-02T09:41:00.000Z' },
  { id: 's2', qr: 'Recensioni Google Bar Centrale', city: 'Roma', device: 'Pixel 8', at: '2026-09-02T09:36:00.000Z' },
  { id: 's3', qr: 'Link Social Olivia Bennett', city: 'Torino', device: 'iPad Air', at: '2026-09-02T09:22:00.000Z' },
  { id: 's4', qr: 'WhatsApp assistenza clienti', city: 'Bologna', device: 'Galaxy S24', at: '2026-09-02T08:58:00.000Z' },
  { id: 's5', qr: 'Campagna Instagram estate', city: 'Napoli', device: 'iPhone 14', at: '2026-09-02T08:31:00.000Z' },
];

export const SMS_CAMPAIGNS = [
  { id: 'c1', name: 'SMS Info Prodotti', sent: 1248, delivered: 892, ctr: 71 },
  { id: 'c2', name: 'Assistenza Clienti', sent: 963, delivered: 654, ctr: 68 },
  { id: 'c3', name: 'Promozione Estiva', sent: 2156, delivered: 1432, ctr: 66 },
];
