'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ScrollText } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Field';
import { listAdminAudit, type AdminAuditRow } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime } from '@/utils/format';

const AZIONI = [
  { value: 'tutti', label: 'Tutte le azioni' },
  { value: 'auth.login', label: 'Accessi' },
  { value: 'auth.password_changed', label: 'Password cambiate' },
  { value: 'qr.created', label: 'QR creati' },
  { value: 'qr.updated', label: 'QR modificati' },
  { value: 'qr.destination_changed', label: 'Destinazioni cambiate' },
  { value: 'qr.deleted', label: 'QR eliminati' },
  { value: 'subscription.changed', label: 'Abbonamenti cambiati' },
  { value: 'member.invited', label: 'Inviti' },
  { value: 'api_key.created', label: 'Chiavi API create' },
  { value: 'platform.user_deleted', label: 'Utenti eliminati dallo staff' },
  { value: 'platform.user_updated', label: 'Utenti modificati dallo staff' },
];

const CAMPI: Record<string, string> = { nome: 'nome', verificato: 'verificato', sospeso: 'sospeso', staff: 'staff' };

/**
 * Riassunto leggibile per le azioni dello staff sugli utenti: l'utente
 * eliminato non esiste più, quindi email e conteggi vengono dai metadati.
 */
function dettagli(a: AdminAuditRow): string | null {
  const m = a.metadata;
  if (!m) return null;
  const email = typeof m.email === 'string' ? m.email : null;
  if (a.action === 'platform.user_deleted') {
    const qr = typeof m.qr === 'number' ? m.qr : 0;
    const file = typeof m.file === 'number' ? m.file : 0;
    return [email, `${qr} QR`, `${file} file`].filter(Boolean).join(' · ');
  }
  if (a.action === 'platform.user_updated' && m.cambi && typeof m.cambi === 'object') {
    const cambi = Object.entries(m.cambi as Record<string, { a: unknown }>).map(([campo, v]) =>
      typeof v.a === 'boolean' ? `${CAMPI[campo] ?? campo}: ${v.a ? 'sì' : 'no'}` : `${CAMPI[campo] ?? campo}: ${String(v.a)}`,
    );
    return [email, ...cambi].filter(Boolean).join(' · ');
  }
  return null;
}

/** Registro attività di tutta la piattaforma: chi ha fatto cosa e quando. */
export function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('tutti');
  const [dati, setDati] = useState<{ totale: number; righe: AdminAuditRow[] } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminAudit({ page, perPage: 50, action })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare il registro.')))
      .finally(() => setCaricamento(false));
  }, [page, action]);

  useEffect(carica, [carica]);

  const colonne: Column<AdminAuditRow>[] = [
    {
      key: 'quando',
      header: 'Quando',
      render: (a) => <span className="text-label text-ink">{formatDateTime(a.createdAt)}</span>,
    },
    {
      key: 'azione',
      header: 'Azione',
      render: (a) => <span className="font-mono text-label font-semibold text-ink">{a.action}</span>,
    },
    {
      key: 'utente',
      header: 'Utente',
      render: (a) =>
        a.utente ? (
          <Link
            href={`/admin/utenti/${a.utente.id}`}
            className="block min-w-0 hover:text-indigo-500"
          >
            <span className="block truncate text-body text-ink">{a.utente.name}</span>
            <span className="block truncate text-label text-ink-muted">{a.utente.email}</span>
          </Link>
        ) : (
          <span className="text-body text-ink-subtle">sistema</span>
        ),
    },
    {
      key: 'org',
      header: 'Organizzazione',
      render: (a) => <span className="block truncate text-body text-ink-muted">{a.organizzazione.name}</span>,
    },
    {
      key: 'target',
      header: 'Oggetto',
      render: (a) => {
        const testo = dettagli(a);
        return (
          <span className="text-label text-ink-muted">
            {testo ?? (a.targetType ? `${a.targetType}${a.targetId ? ` · ${a.targetId.slice(0, 8)}…` : ''}` : '—')}
          </span>
        );
      },
    },
    {
      key: 'ip',
      header: 'IP',
      align: 'right',
      render: (a) => <span className="font-mono text-label text-ink-muted">{a.ip ?? '—'}</span>,
    },
  ];

  return (
    <>
      <PageHeader
        title="Registro attività"
        description="Traccia delle azioni importanti fatte dagli utenti su tutte le organizzazioni."
      />

      {errore && (
        <Alert tone="error" className="mb-5">
          {errore}
        </Alert>
      )}

      <Card padding="none">
        <div className="flex flex-wrap items-end gap-3 border-b border-line p-5">
          <Select
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
            options={AZIONI}
            containerClassName="min-w-[220px]"
          />
        </div>

        <Table
          columns={colonne}
          rows={dati?.righe ?? []}
          loading={caricamento && !dati}
          empty={
            <EmptyState
              icon={ScrollText}
              title="Nessuna attività"
              description="Il registro si riempie man mano che gli utenti usano la piattaforma."
              className="py-14"
            />
          }
        />

        {dati && dati.totale > 0 && (
          <Paginazione page={page} perPage={50} totale={dati.totale} onChange={setPage} />
        )}
      </Card>
    </>
  );
}
