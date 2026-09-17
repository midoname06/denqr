/**
 * Ruoli e aree del pannello staff: copia della matrice in
 * apps/api/src/lib/context.ts. Il server è l'unico giudice; qui serve solo
 * a non mostrare voci che poi darebbero 403.
 */
export type StaffRole = 'super_admin' | 'admin' | 'support' | 'editor';

export type AreaStaff =
  | 'panoramica'
  | 'clienti'
  | 'clienti.scrivi'
  | 'qr'
  | 'qr.scrivi'
  | 'abbonamenti'
  | 'pagamenti'
  | 'coupon'
  | 'piani'
  | 'supporto'
  | 'supporto.scrivi'
  | 'newsletter'
  | 'audit'
  | 'monitoraggio'
  | 'backup'
  | 'manutenzione'
  | 'staff'
  | 'impostazioni';

const PERMESSI: Record<Exclude<StaffRole, 'super_admin'>, AreaStaff[]> = {
  admin: [
    'panoramica', 'clienti', 'clienti.scrivi', 'qr', 'qr.scrivi', 'abbonamenti', 'pagamenti', 'coupon',
    'supporto', 'supporto.scrivi', 'newsletter', 'audit', 'monitoraggio', 'backup', 'manutenzione',
  ],
  support: ['panoramica', 'clienti', 'qr', 'supporto', 'supporto.scrivi', 'monitoraggio'],
  editor: ['panoramica', 'newsletter', 'supporto'],
};

export function puoStaff(role: StaffRole | null | undefined, area: AreaStaff): boolean {
  if (!role) return false;
  if (role === 'super_admin') return true;
  return PERMESSI[role].includes(area);
}

export const RUOLI_STAFF: { value: StaffRole; label: string; descrizione: string }[] = [
  { value: 'super_admin', label: 'Super Admin', descrizione: 'Può fare tutto, compresi piani, impostazioni e ruoli dello staff.' },
  { value: 'admin', label: 'Admin', descrizione: 'Utenti, organizzazioni, QR, abbonamenti e pagamenti. Non tocca piani, staff e impostazioni.' },
  { value: 'support', label: 'Support', descrizione: 'Vede utenti e QR, lavora i ticket. Non modifica pagamenti.' },
  { value: 'editor', label: 'Editor', descrizione: 'Newsletter e lettura dei ticket.' },
];

export function nomeRuolo(role: StaffRole | null | undefined): string {
  return RUOLI_STAFF.find((r) => r.value === role)?.label ?? '—';
}
