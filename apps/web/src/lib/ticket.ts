/** Etichette e colori dei ticket di supporto, condivisi tra pannello staff e dashboard cliente. */
import type { BadgeTone } from '@/components/ui/Badge';

export const STATO_TICKET: Record<string, { label: string; tone: BadgeTone }> = {
  aperto: { label: 'Aperto', tone: 'yellow' },
  in_lavorazione: { label: 'In lavorazione', tone: 'indigo' },
  in_attesa_cliente: { label: 'In attesa del cliente', tone: 'neutral' },
  risolto: { label: 'Risolto', tone: 'green' },
};

export const PRIORITA_TICKET: Record<string, { label: string; tone: BadgeTone }> = {
  urgente: { label: 'Urgente', tone: 'red' },
  alta: { label: 'Alta', tone: 'yellow' },
  normale: { label: 'Normale', tone: 'neutral' },
  bassa: { label: 'Bassa', tone: 'neutral' },
};

export const CATEGORIA_TICKET: Record<string, string> = {
  generale: 'Generale',
  qr: 'QR Code',
  pagamento: 'Pagamenti',
  account: 'Account',
};

export const OPZIONI_STATO = Object.entries(STATO_TICKET).map(([value, v]) => ({ value, label: v.label }));
export const OPZIONI_PRIORITA = Object.entries(PRIORITA_TICKET).map(([value, v]) => ({ value, label: v.label }));
export const OPZIONI_CATEGORIA = Object.entries(CATEGORIA_TICKET).map(([value, label]) => ({ value, label }));
