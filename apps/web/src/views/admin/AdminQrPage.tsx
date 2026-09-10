'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { QrCode, Search } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { Dropdown } from '@/components/ui/Dropdown';
import { listAdminQr, setAdminQrStatus, type AdminQrRow } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime, formatNumber } from '@/utils/format';

const MODI = [
  { value: 'tutti', label: 'Tutti i tipi' },
  { value: 'dynamic', label: 'Solo dinamici' },
  { value: 'static', label: 'Solo statici' },
];

const STATI = [
  { value: 'tutti', label: 'Tutti gli stati' },
  { value: 'active', label: 'Attivi' },
  { value: 'paused', label: 'In pausa' },
  { value: 'expired', label: 'Scaduti' },
  { value: 'archived', label: 'Archiviati' },
];

const ORDINI = [
  { value: 'recenti', label: 'Più recenti' },
  { value: 'scansioni', label: 'Più scansionati' },
];

type Modo = 'tutti' | 'static' | 'dynamic';
type Stato = 'tutti' | 'active' | 'paused' | 'expired' | 'archived';

/** Tutti i QR Code della piattaforma, con moderazione (pausa/archiviazione). */
export function AdminQrPage() {
  const [page, setPage] = useState(1);
  const [ricerca, setRicerca] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [mode, setMode] = useState<Modo>('tutti');
  const [status, setStatus] = useState<Stato>('tutti');
  const [sort, setSort] = useState<'recenti' | 'scansioni'>('recenti');
  const [dati, setDati] = useState<{ totale: number; righe: AdminQrRow[] } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(ricerca || undefined);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [ricerca]);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminQr({ page, perPage: 25, search, mode, status, sort })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i QR Code.')))
      .finally(() => setCaricamento(false));
  }, [page, search, mode, status, sort]);

  useEffect(carica, [carica]);

  async function cambiaStato(qr: AdminQrRow, nuovo: 'active' | 'paused' | 'archived') {
    try {
      await setAdminQrStatus(qr.id, nuovo);
      setAvviso(`"${qr.name}" è ora ${nuovo === 'active' ? 'attivo' : nuovo === 'paused' ? 'in pausa' : 'archiviato'}.`);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Cambio stato non riuscito.'));
    }
  }

  const colonne: Column<AdminQrRow>[] = [
    {
      key: 'qr',
      header: 'QR Code',
      render: (q) => (
        <span className="block min-w-0">
          <span className="block truncate text-[13px] font-semibold text-ink">{q.name}</span>
          <span className="block truncate text-[11.5px] text-ink-muted">
            {q.type} · {q.mode === 'dynamic' ? 'dinamico' : 'statico'}
            {q.shortCode && ` · /${q.shortCode}`}
          </span>
        </span>
      ),
    },
    {
      key: 'org',
      header: 'Organizzazione',
      render: (q) => (
        <Link
          href={`/admin/organizzazioni?search=${encodeURIComponent(q.organizzazione.name)}`}
          className="block truncate text-[13px] text-ink hover:text-indigo-500"
        >
          {q.organizzazione.name}
        </Link>
      ),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (q) => (
        <Badge
          tone={
            q.status === 'active'
              ? 'green'
              : q.status === 'paused'
                ? 'yellow'
                : q.status === 'archived'
                  ? 'neutral'
                  : 'red'
          }
        >
          {q.status}
        </Badge>
      ),
    },
    {
      key: 'scans',
      header: 'Scansioni',
      align: 'right',
      render: (q) => (
        <span className="text-[13px]">
          <b className="text-ink">{formatNumber(q.scans)}</b>
          <span className="ml-1 text-ink-muted">({formatNumber(q.uniques)} uniche)</span>
        </span>
      ),
    },
    {
      key: 'creato',
      header: 'Creato',
      render: (q) => <span className="text-[12.5px] text-ink-muted">{formatDateTime(q.createdAt)}</span>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (q) => (
        <Dropdown
          align="right"
          trigger={() => (
            // Il Dropdown avvolge già il trigger in un <button>: qui serve uno
            // <span> con l'aspetto del bottone, non un <Button> annidato.
            <span className="inline-flex h-9 items-center rounded-pill border border-line-strong px-4 text-[12px] font-bold text-ink transition-colors hover:border-navy-900">
              Azioni
            </span>
          )}
          items={[
            { label: 'Attiva', onSelect: () => void cambiaStato(q, 'active') },
            { label: 'Metti in pausa', onSelect: () => void cambiaStato(q, 'paused') },
            {
              label: 'Archivia',
              tone: 'danger',
              divider: true,
              onSelect: () => void cambiaStato(q, 'archived'),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="QR Code"
        description="Tutti i QR Code creati sulla piattaforma. Puoi metterli in pausa o archiviarli."
      />

      {avviso && (
        <Alert tone="success" className="mb-5">
          {avviso}
        </Alert>
      )}
      {errore && (
        <Alert tone="error" className="mb-5">
          {errore}
        </Alert>
      )}

      <Card padding="none">
        <div className="flex flex-wrap items-end gap-3 border-b border-line p-5">
          <Input
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Cerca per nome o codice…"
            iconLeft={<Search size={15} />}
            containerClassName="min-w-[220px] flex-1"
          />
          <Select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as Modo);
              setPage(1);
            }}
            options={MODI}
            containerClassName="min-w-[150px]"
          />
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as Stato);
              setPage(1);
            }}
            options={STATI}
            containerClassName="min-w-[150px]"
          />
          <Select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as 'recenti' | 'scansioni');
              setPage(1);
            }}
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
              icon={QrCode}
              title="Nessun QR Code"
              description="Prova a cambiare la ricerca o i filtri."
              className="py-14"
            />
          }
        />

        {dati && dati.totale > 0 && (
          <Paginazione page={page} perPage={25} totale={dati.totale} onChange={setPage} />
        )}
      </Card>
    </>
  );
}
