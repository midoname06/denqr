export interface Folder {
  id: string;
  name: string;
  color: string;
  count: number;
}

/** MOCK — in FASE 2: GET /api/folders */
export const FOLDERS: Folder[] = [
  { id: 'f_all', name: 'Tutti i QR Code', color: '#0C1B29', count: 24 },
  { id: 'f_marketing', name: 'Marketing', color: '#FD292C', count: 9 },
  { id: 'f_eventi', name: 'Eventi 2026', color: '#FDB312', count: 6 },
  { id: 'f_punti', name: 'Punti vendita', color: '#3D5DF9', count: 5 },
  { id: 'f_social', name: 'Social', color: '#22C55E', count: 4 },
];
