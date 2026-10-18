import type { AspettoPagina } from './LinkPagePreview';

/**
 * Modelli pronti per la pagina "Più Links": uno sfondo (foto generata con
 * Higgsfield, in `public/multilink/modelli`), i colori dei testi e lo stile
 * dei pulsanti. Applicarne uno non tocca i link, il titolo né la foto profilo.
 *
 * Sugli sfondi scuri i pulsanti sono "contorno" (bianchi): quelli pieni usano
 * il colore della rete o, per un link qualunque, il blu notte, che sul nero
 * sparirebbe.
 */
export interface ModelloLink {
  id: string;
  nome: string;
  /** File in `/multilink/modelli/<id>.webp`. */
  foto: string;
  headingColor: string;
  descriptionColor: string;
  theme: AspettoPagina['theme'];
  /** Colore dei pulsanti nell'anteprima della miniatura. */
  pulsante: string;
  /** Testo dei pulsanti nella miniatura (solo per "contorno"). */
  pulsanteTesto: string;
}

const CHIARO = { headingColor: '#FFFFFF', descriptionColor: '#FFFFFFE6' };

export const MODELLI_LINK: ModelloLink[] = [
  { id: 'aurora', nome: 'Aurora', foto: 'aurora', ...CHIARO, descriptionColor: '#E4E1FF', theme: 'contorno', pulsante: '#FFFFFF', pulsanteTesto: '#3B2FA8' },
  { id: 'marmo', nome: 'Marmo', foto: 'marmo', headingColor: '#0C1B29', descriptionColor: '#4A5563', theme: 'pieno', pulsante: '#0C1B29', pulsanteTesto: '#FFFFFF' },
  { id: 'tramonto', nome: 'Tramonto', foto: 'tramonto', ...CHIARO, theme: 'contorno', pulsante: '#FFFFFF', pulsanteTesto: '#C2255C' },
  { id: 'oceano', nome: 'Oceano', foto: 'oceano', ...CHIARO, theme: 'pieno', pulsante: '#0C1B29', pulsanteTesto: '#FFFFFF' },
  { id: 'neon', nome: 'Neon', foto: 'neon', ...CHIARO, theme: 'contorno', pulsante: '#FFFFFF', pulsanteTesto: '#4C1D95' },
  { id: 'pastello', nome: 'Pastello', foto: 'pastello', headingColor: '#2B2350', descriptionColor: '#4B4474', theme: 'pieno', pulsante: '#2B2350', pulsanteTesto: '#FFFFFF' },
  { id: 'foresta', nome: 'Foresta', foto: 'foresta', ...CHIARO, theme: 'compatto', pulsante: '#FFFFFF', pulsanteTesto: '#14532D' },
  { id: 'sabbia', nome: 'Sabbia', foto: 'sabbia', headingColor: '#3B2A1A', descriptionColor: '#6B5440', theme: 'pieno', pulsante: '#3B2A1A', pulsanteTesto: '#FFFFFF' },
  { id: 'lime', nome: 'Lime', foto: 'lime', ...CHIARO, theme: 'contorno', pulsante: '#FFFFFF', pulsanteTesto: '#163300' },
  { id: 'citta', nome: 'Notte', foto: 'citta', ...CHIARO, theme: 'griglia', pulsante: '#FFFFFF', pulsanteTesto: '#0C1B29' },
  { id: 'terracotta', nome: 'Terracotta', foto: 'terracotta', headingColor: '#4A2417', descriptionColor: '#7A4A38', theme: 'pieno', pulsante: '#4A2417', pulsanteTesto: '#FFFFFF' },
  { id: 'carbone', nome: 'Carbone', foto: 'carbone', ...CHIARO, theme: 'contorno', pulsante: '#FFFFFF', pulsanteTesto: '#111111' },
];

/** Indirizzo assoluto dello sfondo: la pagina pubblica sta su un altro dominio. */
export const fotoModello = (m: ModelloLink, origine: string) => `${origine}/multilink/modelli/${m.foto}.webp`;
