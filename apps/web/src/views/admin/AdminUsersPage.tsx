'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Users } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { listAdminUsers, type AdminUserRow, type AdminUsersQuery } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime } from '@/utils/format';

const STATI = [
  { value: 'tutti', label: 'Tutti gli stati' },
  { value: 'verificati', label: 'Email verificata' },
  { value: 'non_verificati', label: 'Non verificati' },
  { value: 'sospesi', label: 'Sospesi' },
  { value: 'staff', label: 'Staff' },
];

const ORDINI = [
  { value: 'recenti', label: 'Più recenti' },
  { value: 'vecchi', label: 'Più vecchi' },
  { value: 'accesso', label: 'Ultimo accesso' },
];

/** Elenco di tutti gli account registrati, con ricerca e filtri. */
export function AdminUsersPage() {
  const [query, setQuery] = useState<AdminUsersQuery>({ page: 1, perPage: 25, stato: 'tutti', sort: 'recenti' });
  const [ricerca, setRicerca] = useState('');
  const [dati, setDati] = useState<{ totale: number; righe: AdminUserRow[] } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);

  // La ricerca parte dopo una pausa di digitazione, non a ogni tasto.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery((q) => ({ ...q, search: ricerca || undefined, page: 1 }));
    }, 350);
    return () => clearTimeout(t);
  }, [ricerca]);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminUsers(query)
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare gli utenti.')))
      .finally(() => setCaricamento(false));
  }, [query]);

  useEffect(carica, [carica]);

  const colonne: Column<AdminUserRow>[] = [
    {
      key: 'utente',
      header: 'Utente',
      render: (u) => (
        <Link href={`/admin/utenti/${u.id}`} className="group block min-w-0">
          <span className="block truncate text-body font-semibold text-ink group-hover:text-indigo-500">
            {u.name}
          </span>
          <span className="block text-label break-all text-ink-muted md:truncate">{u.email}</span>
        </Link>
      ),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (u) => (
        <span className="flex flex-wrap gap-1">
          {u.sospeso && <Badge tone="red">Sospeso</Badge>}
          {u.isAdmin && <Badge tone="dark">Staff</Badge>}
          {u.verificato ? <Badge tone="green">Verificato</Badge> : <Badge tone="yellow">Da verificare</Badge>}
        </span>
      ),
    },
    {
      key: 'org',
      header: 'Organizzazione',
      render: (u) =>
        u.organizzazione ? (
          <span className="block min-w-0">
            <span className="block text-body break-words text-ink md:truncate">{u.organizzazione.name}</span>
            <span className="block text-label text-ink-muted">{u.organizzazione.qr} QR Code</span>
          </span>
        ) : (
          <span className="text-body text-ink-subtle">—</span>
        ),
    },
    {
      key: 'piano',
      header: 'Piano',
      render: (u) =>
        u.piano ? (
          <Badge tone={u.piano.status === 'active' || u.piano.status === 'trialing' ? 'indigo' : 'neutral'}>
            {u.piano.name}
          </Badge>
        ) : (
          <span className="text-body text-ink-subtle">—</span>
        ),
    },
    {
      key: 'accesso',
      header: 'Ultimo accesso',
      render: (u) => (
        <span className="text-label text-ink-muted">
          {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'mai'}
        </span>
      ),
    },
    {
      key: 'iscritto',
      header: 'Iscritto',
      align: 'right',
      render: (u) => <span className="text-label text-ink-muted">{formatDateTime(u.createdAt)}</span>,
    },
  ];

  return (
    <>
      <PageHeader title="Utenti" description="Tutti gli account registrati sulla piattaforma." />

      {errore && (
        <Alert tone="error" className="mb-6">
          {errore}
        </Alert>
      )}

      <Card padding="none">
        <div className="flex flex-wrap items-end gap-3 border-b border-line p-5">
          <Input
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Cerca per nome o email…"
            iconLeft={<Search size={15} />}
            containerClassName="min-w-[220px] flex-1"
          />
          <Select
            value={query.stato ?? 'tutti'}
            onChange={(e) =>
              setQuery((q) => ({ ...q, stato: e.target.value as AdminUsersQuery['stato'], page: 1 }))
            }
            options={STATI}
            containerClassName="min-w-[170px]"
          />
          <Select
            value={query.sort ?? 'recenti'}
            onChange={(e) =>
              setQuery((q) => ({ ...q, sort: e.target.value as AdminUsersQuery['sort'], page: 1 }))
            }
            options={ORDINI}
            containerClassName="min-w-[160px]"
          />
        </div>

        <Table
          columns={colonne}
          rows={dati?.righe ?? []}
          loading={caricamento && !dati}
          empty={
            <EmptyState
              icon={Users}
              title="Nessun utente trovato"
              description="Prova a cambiare la ricerca o i filtri."
              className="py-14"
            />
          }
        />

        {dati && dati.totale > 0 && (
          <Paginazione
            page={query.page ?? 1}
            perPage={query.perPage ?? 25}
            totale={dati.totale}
            onChange={(page) => setQuery((q) => ({ ...q, page }))}
          />
        )}
      </Card>
    </>
  );
}
