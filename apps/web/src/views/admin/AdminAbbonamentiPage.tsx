'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Gem, Search } from 'lucide-react';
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
  listAdminSubscriptions,
  type AdminSubscriptionCounters,
  type AdminSubscriptionRow,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

const STATO_BADGE: Record<string, { tone: 'green' | 'yellow' | 'red' | 'neutral' | 'indigo'; label: string }> = {
  active: { tone: 'green', label: 'Attivo' },
  trialing: { tone: 'indigo', label: 'In prova' },
  past_due: { tone: 'red', label: 'In ritardo' },
  unpaid: { tone: 'red', label: 'Non pagato' },
  incomplete: { tone: 'yellow', label: 'Incompleto' },
  canceled: { tone: 'neutral', label: 'Annullato' },
};

function euro(cents: number): string {
  return `€${(cents / 100).toFixed(2).replace('.', ',')}`;
}

/** Business → Abbonamenti: chi paga cosa, chi scade, chi ha problemi. */
export function AdminAbbonamentiPage() {
  const [page, setPage] = useState(1);
  const [ricerca, setRicerca] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [stato, setStato] = useState('tutti');
  const [piano, setPiano] = useState('tutti');
  const [dati, setDati] = useState<{ totale: number; righe: AdminSubscriptionRow[] } | null>(null);
  const [contatori, setContatori] = useState<AdminSubscriptionCounters | null>(null);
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
    listAdminSubscriptions({ page, perPage: 25, stato, piano, search })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setContatori(res.contatori);
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare gli abbonamenti.')))
      .finally(() => setCaricamento(false));
  }, [page, stato, piano, search]);

  useEffect(carica, [carica]);

  const colonne: Column<AdminSubscriptionRow>[] = [
    {
      key: 'org',
      header: 'Cliente',
      render: (s) => (
        <Link href={`/admin/utenti/${s.proprietario.id}`} className="block min-w-0 hover:text-indigo-500">
          <span className="block truncate text-[13px] font-semibold text-ink">{s.org.name}</span>
          <span className="block truncate text-[11.5px] text-ink-muted">{s.proprietario.email}</span>
        </Link>
      ),
    },
    {
      key: 'piano',
      header: 'Piano',
      render: (s) => (
        <span className="block">
          <Badge tone={s.piano.priceMonthly > 0 ? 'yellow' : 'neutral'}>{s.piano.name}</Badge>
          <span className="mt-1 block text-[11.5px] text-ink-muted">
            {s.interval === 'year' ? 'annuale' : 'mensile'}
            {s.mrr > 0 && ` · ${euro(s.mrr)}/mese`}
          </span>
        </span>
      ),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (s) => {
        const b = STATO_BADGE[s.status] ?? { tone: 'neutral' as const, label: s.status };
        return (
          <span className="block">
            <Badge tone={b.tone}>{b.label}</Badge>
            {s.cancelAtPeriodEnd && (
              <span className="mt-1 block text-[11px] text-red-500">disdetto a fine periodo</span>
            )}
            {s.fattureInsolute > 0 && (
              <span className="mt-1 block text-[11px] text-red-500">
                {s.fattureInsolute} {s.fattureInsolute === 1 ? 'fattura insoluta' : 'fatture insolute'}
              </span>
            )}
          </span>
        );
      },
    },
    {
      key: 'rinnovo',
      header: 'Rinnovo',
      render: (s) => (
        <span className="text-[13px] text-ink">{s.currentPeriodEnd ? formatDate(s.currentPeriodEnd) : '—'}</span>
      ),
    },
    {
      key: 'aggiornato',
      header: 'Aggiornato',
      render: (s) => <span className="text-[12px] text-ink-muted">{formatDateTime(s.updatedAt)}</span>,
    },
    {
      key: 'stripe',
      header: '',
      align: 'right',
      render: (s) =>
        s.stripeCustomerId ? (
          <a
            href={`https://dashboard.stripe.com/customers/${s.stripeCustomerId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-indigo-500 hover:underline"
          >
            Stripe <ExternalLink size={12} aria-hidden />
          </a>
        ) : null,
    },
  ];

  const filtri = [
    { id: 'tutti', label: 'Tutti' },
    { id: 'paganti', label: 'Paganti', badge: contatori ? contatori.perPiano.filter((p) => p.code !== 'free').reduce((a, p) => a + p.attivi, 0) : undefined },
    { id: 'trial', label: 'In prova', badge: contatori?.trial },
    { id: 'rinnovo', label: 'In rinnovo (30 gg)', badge: contatori?.rinnovo },
    { id: 'scaduti', label: 'Scaduti', badge: contatori?.scaduti },
    { id: 'falliti', label: 'Pagamenti falliti', badge: contatori?.falliti },
    { id: 'annullati', label: 'Cancellazioni', badge: contatori?.annullati },
  ];

  return (
    <>
      <PageHeader
        title="Abbonamenti"
        description="Chi ha quale piano, chi rinnova, chi ha smesso di pagare. Coupon e crediti si gestiscono su Stripe."
      />

      {errore && (
        <Alert tone="error" className="mb-4">
          {errore}
        </Alert>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {contatori ? (
          <>
            {contatori.perPiano.map((p) => (
              <Card key={p.code} padding="md">
                <p className="text-[11px] font-bold tracking-[0.08em] text-ink-subtle uppercase">Piano {p.name}</p>
                <p className="mt-1 text-[24px] font-black text-ink">{formatNumber(p.attivi)}</p>
                <p className="text-[12px] text-ink-muted">clienti attivi</p>
              </Card>
            ))}
            <Card padding="md">
              <p className="text-[11px] font-bold tracking-[0.08em] text-ink-subtle uppercase">Ultimi 30 giorni</p>
              <p className="mt-1 text-[24px] font-black text-ink">
                +{formatNumber(contatori.nuovi30)}
                <span className="ml-2 text-[14px] font-semibold text-red-500">−{formatNumber(contatori.cancellati30)}</span>
              </p>
              <p className="text-[12px] text-ink-muted">nuovi abbonamenti · cancellazioni</p>
            </Card>
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[96px]" />)
        )}
      </div>

      <Card padding="none">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs items={filtri} value={stato} onChange={(v) => { setStato(v); setPage(1); }} variant="pill" />
          <div className="flex gap-2">
            <Select
              value={piano}
              onChange={(e) => { setPiano(e.target.value); setPage(1); }}
              options={[{ value: 'tutti', label: 'Tutti i piani' }, ...(contatori?.perPiano.map((p) => ({ value: p.code, label: p.name })) ?? [])]}
              containerClassName="w-44"
            />
            <Input
              value={ricerca}
              onChange={(e) => setRicerca(e.target.value)}
              placeholder="Cerca cliente…"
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
              empty={<EmptyState icon={Gem} title="Nessun abbonamento" description="Nessun cliente corrisponde ai filtri." />}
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
