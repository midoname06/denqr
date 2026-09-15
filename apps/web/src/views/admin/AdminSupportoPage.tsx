'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { LifeBuoy, MessageSquare, Search } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { Tabs } from '@/components/ui/Tabs';
import {
  listAdminTickets,
  type AdminStaffLite,
  type AdminTicketCounters,
  type AdminTicketRow,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { CATEGORIA_TICKET, OPZIONI_PRIORITA, PRIORITA_TICKET, STATO_TICKET } from '@/lib/ticket';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';

/** Support → Supporto: la coda dei ticket. */
export function AdminSupportoPage() {
  const params = useSearchParams();
  const [page, setPage] = useState(1);
  const [stato, setStato] = useState('aperti');
  const [priorita, setPriorita] = useState(params.get('priorita') ?? 'tutte');
  const [assegnatoA, setAssegnatoA] = useState('tutti');
  const [ricerca, setRicerca] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [dati, setDati] = useState<{ totale: number; righe: AdminTicketRow[] } | null>(null);
  const [contatori, setContatori] = useState<AdminTicketCounters | null>(null);
  const [staff, setStaff] = useState<AdminStaffLite[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(ricerca || undefined);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [ricerca]);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminTickets({ page, perPage: 25, stato, priorita, assegnatoA, search })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setContatori(res.contatori);
        setStaff(res.staff);
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i ticket.')))
      .finally(() => setCaricamento(false));
  }, [page, stato, priorita, assegnatoA, search]);

  useEffect(carica, [carica]);

  const colonne: Column<AdminTicketRow>[] = [
    {
      key: 'ticket',
      header: 'Ticket',
      render: (t) => (
        <Link href={`/admin/supporto/${t.id}`} className="block min-w-0 hover:text-indigo-500">
          <span className="block truncate text-[13px] font-semibold text-ink">
            <span className="mr-1.5 font-mono text-[11.5px] text-ink-subtle">#{t.numero}</span>
            {t.oggetto}
          </span>
          <span className="block truncate text-[11.5px] text-ink-muted">
            {t.nome} · {t.email}
            {t.org && ` · ${t.org.name}`}
          </span>
        </Link>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoria',
      render: (t) => (
        <span className="block text-[12.5px] text-ink">
          {CATEGORIA_TICKET[t.categoria] ?? t.categoria}
          <span className="block text-[11px] text-ink-subtle">{t.origine === 'contatti' ? 'dal modulo contatti' : 'dalla dashboard'}</span>
        </span>
      ),
    },
    {
      key: 'priorita',
      header: 'Priorità',
      render: (t) => {
        const p = PRIORITA_TICKET[t.priorita] ?? { label: t.priorita, tone: 'neutral' as const };
        return <Badge tone={p.tone}>{p.label}</Badge>;
      },
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (t) => {
        const s = STATO_TICKET[t.stato] ?? { label: t.stato, tone: 'neutral' as const };
        return <Badge tone={s.tone}>{s.label}</Badge>;
      },
    },
    {
      key: 'assegnato',
      header: 'Assegnato a',
      render: (t) => (
        <span className={cn('text-[12.5px]', t.assegnato ? 'text-ink' : 'text-ink-subtle')}>
          {t.assegnato?.name ?? 'Nessuno'}
        </span>
      ),
    },
    {
      key: 'messaggi',
      header: '',
      align: 'right',
      render: (t) => (
        <span className="inline-flex items-center gap-1 text-[12px] text-ink-muted">
          <MessageSquare size={13} aria-hidden /> {t.messaggi}
        </span>
      ),
    },
    {
      key: 'updated',
      header: 'Ultimo aggiornamento',
      render: (t) => <span className="text-[12px] text-ink-muted">{formatDateTime(t.updatedAt)}</span>,
    },
  ];

  const filtriStato = [
    { id: 'aperti', label: 'Da lavorare', badge: contatori?.aperti },
    { id: 'aperto', label: 'Nuovi', badge: contatori?.perStato.aperto },
    { id: 'in_lavorazione', label: 'In lavorazione', badge: contatori?.perStato.in_lavorazione },
    { id: 'in_attesa_cliente', label: 'In attesa cliente', badge: contatori?.perStato.in_attesa_cliente },
    { id: 'risolto', label: 'Risolti' },
    { id: 'tutti', label: 'Tutti' },
  ];

  return (
    <>
      <PageHeader
        title="Supporto"
        description="Richieste dal modulo contatti e dalla dashboard dei clienti. Rispondi da qui: il cliente riceve un'email."
      />

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-[11px] font-bold tracking-[0.08em] text-ink-subtle uppercase">Da lavorare</p>
          <p className="mt-1 text-[24px] font-black text-ink">{contatori ? contatori.aperti : '—'}</p>
          <p className="text-[12px] text-ink-muted">ticket non risolti</p>
        </Card>
        <Card padding="md">
          <p className="text-[11px] font-bold tracking-[0.08em] text-ink-subtle uppercase">Urgenti</p>
          <p className={cn('mt-1 text-[24px] font-black', contatori?.perPriorita.urgente ? 'text-red-500' : 'text-ink')}>
            {contatori ? (contatori.perPriorita.urgente ?? 0) : '—'}
          </p>
          <p className="text-[12px] text-ink-muted">aperti con priorità urgente</p>
        </Card>
        <Card padding="md">
          <p className="text-[11px] font-bold tracking-[0.08em] text-ink-subtle uppercase">Non assegnati</p>
          <p className="mt-1 text-[24px] font-black text-ink">{contatori ? contatori.nonAssegnati : '—'}</p>
          <p className="text-[12px] text-ink-muted">nessuno se ne sta occupando</p>
        </Card>
      </div>

      <Card padding="none">
        <div className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-center xl:justify-between">
          <Tabs items={filtriStato} value={stato} onChange={(v) => { setStato(v); setPage(1); }} />
          <div className="flex flex-wrap gap-2">
            <Select
              value={priorita}
              onChange={(e) => { setPriorita(e.target.value); setPage(1); }}
              options={[{ value: 'tutte', label: 'Ogni priorità' }, ...OPZIONI_PRIORITA]}
              containerClassName="w-40"
            />
            <Select
              value={assegnatoA}
              onChange={(e) => { setAssegnatoA(e.target.value); setPage(1); }}
              options={[
                { value: 'tutti', label: 'Chiunque' },
                { value: 'nessuno', label: 'Non assegnati' },
                ...staff.map((s) => ({ value: s.id, label: s.name })),
              ]}
              containerClassName="w-44"
            />
            <Input
              value={ricerca}
              onChange={(e) => setRicerca(e.target.value)}
              placeholder="Oggetto, email, numero…"
              iconLeft={<Search size={15} />}
              containerClassName="w-56"
            />
          </div>
        </div>
        {caricamento && !dati ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className={cn(caricamento && 'opacity-60')}>
            <Table
              columns={colonne}
              rows={dati?.righe ?? []}
              empty={<EmptyState icon={LifeBuoy} title="Nessun ticket" description="Tutto tranquillo: nessuna richiesta corrisponde ai filtri." />}
            />
            {dati && dati.totale > 25 && (
              <div className="border-t border-line p-4">
                <Paginazione page={page} perPage={25} totale={dati.totale} onChange={setPage} />
              </div>
            )}
          </div>
        )}
      </Card>
    </>
  );
}
