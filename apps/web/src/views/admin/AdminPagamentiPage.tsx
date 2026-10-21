'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CreditCard, ExternalLink, FileText, Receipt, Search, Webhook } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card, CardHeader } from '@/components/ui/Card';
import { LineChart } from '@/components/ui/Chart';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Field';
import { Tabs } from '@/components/ui/Tabs';
import {
  getAdminPaymentsSummary,
  listAdminInvoices,
  listAdminStripeEvents,
  type AdminInvoiceRow,
  type AdminPaymentsSummary,
  type AdminStripeEvent,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

function euro(cents: number): string {
  return `€${(cents / 100).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const STATO_FATTURA: Record<string, { tone: 'green' | 'yellow' | 'red' | 'neutral'; label: string }> = {
  paid: { tone: 'green', label: 'Pagata' },
  open: { tone: 'yellow', label: 'Da pagare' },
  uncollectible: { tone: 'red', label: 'Non riscuotibile' },
  void: { tone: 'neutral', label: 'Annullata' },
  draft: { tone: 'neutral', label: 'Bozza' },
};

const TABS = [
  { id: 'transazioni', label: 'Transazioni', icon: <CreditCard size={14} /> },
  { id: 'fatture', label: 'Fatture', icon: <FileText size={14} /> },
  { id: 'eventi', label: 'Eventi Stripe', icon: <Webhook size={14} /> },
];

/** Business → Pagamenti: incassi, fatture, e cosa dice Stripe ai nostri webhook. */
export function AdminPagamentiPage() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get('tab') ?? 'transazioni';
  const [riepilogo, setRiepilogo] = useState<AdminPaymentsSummary | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    getAdminPaymentsSummary()
      .then(setRiepilogo)
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare il riepilogo pagamenti.')));
  }, []);

  function cambiaTab(id: string) {
    router.replace(id === 'transazioni' ? '/admin/pagamenti' : `/admin/pagamenti?tab=${id}`);
  }

  return (
    <>
      <PageHeader
        title="Pagamenti"
        description="Incassi, fatture emesse e webhook ricevuti da Stripe. Rimborsi e coupon si fanno su Stripe."
      />

      {errore && (
        <Alert tone="error" className="mb-4">
          {errore}
        </Alert>
      )}

      {riepilogo && !riepilogo.stripeConfigurato && (
        <Alert tone="info" className="mb-4">
          Stripe non è configurato: i dati mostrati vengono solo dal database.
        </Alert>
      )}

      <Tabs items={TABS} value={tab} onChange={cambiaTab} variant="underline" className="mb-5" />

      {tab === 'transazioni' && <Transazioni riepilogo={riepilogo} />}
      {tab === 'fatture' && <Fatture />}
      {tab === 'eventi' && <EventiStripe />}
    </>
  );
}

/* ----------------------------------------------------------- transazioni -- */

function Transazioni({ riepilogo }: { riepilogo: AdminPaymentsSummary | null }) {
  if (!riepilogo) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[96px]" />
        ))}
      </div>
    );
  }
  const serie = riepilogo.serieMensile.map((m) => ({ label: m.mese.slice(5), value: m.importo / 100 }));
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Numero etichetta="MRR" valore={euro(riepilogo.mrr)} nota={`ARR ${euro(riepilogo.arr)}`} />
        <Numero etichetta="Incassato 30 giorni" valore={euro(riepilogo.incassato30)} nota={`${formatNumber(riepilogo.riuscite)} pagamenti riusciti in totale`} />
        <Numero etichetta="Totale incassato" valore={euro(riepilogo.totaleIncassato)} nota={`${formatNumber(riepilogo.clientiPaganti)} clienti paganti`} />
        <Numero etichetta="LTV medio" valore={euro(riepilogo.ltv)} nota="incasso medio per cliente pagante" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card padding="md" className="lg:col-span-2">
          <CardHeader title="Entrate — ultimi 12 mesi" subtitle="Somma delle fatture pagate, per mese di emissione." />
          {serie.some((s) => s.value > 0) ? (
            <LineChart data={serie} tone="light" height={220} />
          ) : (
            <p className="py-10 text-center text-body text-ink-muted">Nessun incasso nel periodo.</p>
          )}
        </Card>

        <Card padding="md">
          <CardHeader title="Pagamenti" />
          <ul className="space-y-2.5 text-body">
            <li className="flex items-center justify-between">
              <span className="text-ink">Riusciti</span>
              <b className="text-green-500">{formatNumber(riepilogo.riuscite)}</b>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink">Falliti / in sospeso</span>
              <b className={riepilogo.fallite > 0 ? 'text-red-500' : ''}>{formatNumber(riepilogo.fallite)}</b>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink">Rimborsi</span>
              <b>
                {formatNumber(riepilogo.rimborsi.totale)}
                {riepilogo.rimborsi.importo > 0 && <span className="ml-1 font-normal text-ink-muted">({euro(riepilogo.rimborsi.importo)})</span>}
              </b>
            </li>
          </ul>
          {riepilogo.rimborsi.ultimi.length > 0 && (
            <ul className="mt-4 divide-y divide-line border-t border-line text-label">
              {riepilogo.rimborsi.ultimi.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2">
                  <span className="text-ink-muted">{formatDate(r.data)}</span>
                  <span className="font-semibold text-ink">{euro(r.importo)}</span>
                  <Badge tone={r.stato === 'succeeded' ? 'green' : 'yellow'}>{r.stato === 'succeeded' ? 'Fatto' : r.stato}</Badge>
                </li>
              ))}
            </ul>
          )}
          <a
            href="https://dashboard.stripe.com/payments"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-label font-semibold text-indigo-500 hover:underline"
          >
            Apri i pagamenti su Stripe <ExternalLink size={12} aria-hidden />
          </a>
        </Card>
      </div>
    </>
  );
}

function Numero({ etichetta, valore, nota }: { etichetta: string; valore: string; nota?: string }) {
  return (
    <Card padding="md">
      <p className="text-label font-bold tracking-[0.08em] text-ink-subtle uppercase">{etichetta}</p>
      <p className="mt-1 text-[24px] font-black text-ink">{valore}</p>
      {nota && <p className="text-label text-ink-muted">{nota}</p>}
    </Card>
  );
}

/* --------------------------------------------------------------- fatture -- */

function Fatture() {
  const [page, setPage] = useState(1);
  const [stato, setStato] = useState('tutte');
  const [ricerca, setRicerca] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [dati, setDati] = useState<{ totale: number; righe: AdminInvoiceRow[] } | null>(null);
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
    listAdminInvoices({ page, perPage: 25, stato, search })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le fatture.')))
      .finally(() => setCaricamento(false));
  }, [page, stato, search]);

  useEffect(carica, [carica]);

  const colonne: Column<AdminInvoiceRow>[] = [
    {
      key: 'numero',
      header: 'Fattura',
      render: (f) => (
        <span className="block">
          <span className="block font-mono text-label font-semibold text-ink">{f.numero}</span>
          <span className="block text-label text-ink-muted">{formatDate(f.issuedAt)}</span>
        </span>
      ),
    },
    {
      key: 'cliente',
      header: 'Cliente',
      render: (f) => (
        <span className="block min-w-0">
          <span className="block break-words md:truncate text-body font-semibold text-ink">{f.org.name}</span>
          <span className="block break-all md:truncate text-label text-ink-muted">{f.cliente.email}</span>
        </span>
      ),
    },
    {
      key: 'importo',
      header: 'Importo',
      align: 'right',
      render: (f) => (
        <span className="block text-right">
          <span className="block text-body font-semibold text-ink">{euro(f.amountPaid || f.amountDue)}</span>
          {f.status !== 'paid' && f.amountDue > 0 && (
            <span className="block text-label text-ink-muted">dovuti {euro(f.amountDue)}</span>
          )}
        </span>
      ),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (f) => {
        const b = STATO_FATTURA[f.status] ?? { tone: 'neutral' as const, label: f.status };
        return <Badge tone={b.tone}>{b.label}</Badge>;
      },
    },
    {
      key: 'link',
      header: '',
      align: 'right',
      render: (f) => (
        <span className="inline-flex gap-3">
          {f.pdfUrl && (
            <a href={f.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-label font-semibold text-indigo-500 hover:underline">
              PDF
            </a>
          )}
          {f.hostedInvoiceUrl && (
            <a href={f.hostedInvoiceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-label font-semibold text-indigo-500 hover:underline">
              Stripe <ExternalLink size={12} aria-hidden />
            </a>
          )}
        </span>
      ),
    },
  ];

  return (
    <Card padding="none">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          items={[
            { id: 'tutte', label: 'Tutte' },
            { id: 'paid', label: 'Pagate' },
            { id: 'open', label: 'Da pagare' },
            { id: 'fallite', label: 'Fallite' },
          ]}
          value={stato}
          onChange={(v) => { setStato(v); setPage(1); }}
        />
        <Input
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Numero, cliente, email…"
          iconLeft={<Search size={15} />}
          containerClassName="w-64"
        />
      </div>
      {errore && <Alert tone="error" className="m-4">{errore}</Alert>}
      {caricamento && !dati ? (
        <div className="space-y-3 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <div className={cn(caricamento && 'opacity-60')}>
          <Table
            columns={colonne}
            rows={dati?.righe ?? []}
            empty={<EmptyState icon={Receipt} title="Nessuna fattura" description="Le fatture compaiono qui dopo il primo pagamento." />}
          />
          {dati && dati.totale > 25 && (
            <div className="border-t border-line p-4">
              <Paginazione page={page} perPage={25} totale={dati.totale} onChange={setPage} />
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

/* ---------------------------------------------------------- eventi stripe -- */

function EventiStripe() {
  const [esito, setEsito] = useState('tutti');
  const [dati, setDati] = useState<{ eventi: AdminStripeEvent[]; errori24h: number } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    setDati(null);
    listAdminStripeEvents(esito)
      .then(setDati)
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare gli eventi Stripe.')));
  }, [esito]);

  const colonne: Column<AdminStripeEvent>[] = [
    {
      key: 'quando',
      header: 'Ricevuto',
      width: '180px',
      render: (e) => <span className="text-label text-ink">{formatDateTime(e.createdAt)}</span>,
    },
    {
      key: 'type',
      header: 'Evento',
      render: (e) => (
        <span className="block">
          <span className="block font-mono text-label text-ink">{e.type}</span>
          <span className="block font-mono text-label text-ink-subtle">{e.id}</span>
        </span>
      ),
    },
    {
      key: 'esito',
      header: 'Esito',
      render: (e) => (
        <span className="block">
          <Badge tone={e.esito === 'ok' ? 'green' : 'red'}>{e.esito === 'ok' ? 'Elaborato' : 'Errore'}</Badge>
          {e.errore && <span className="mt-1 block max-w-md text-label text-red-500">{e.errore}</span>}
        </span>
      ),
    },
  ];

  return (
    <>
      {dati && dati.errori24h > 0 && (
        <Alert tone="error" className="mb-4">
          {dati.errori24h} webhook falliti nelle ultime 24 ore. Un pagamento potrebbe non aver attivato il piano: controlla
          l&apos;errore e, se serve, rimanda l&apos;evento da Stripe (Sviluppatori → Webhook → Reinvia).
        </Alert>
      )}
      <Card padding="none">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            items={[
              { id: 'tutti', label: 'Tutti' },
              { id: 'ok', label: 'Elaborati' },
              { id: 'errore', label: 'Con errore' },
            ]}
            value={esito}
            onChange={setEsito}
          />
          <Link href="/admin/monitoraggio" className="text-label font-semibold text-indigo-500 hover:underline">
            Vai al monitoraggio
          </Link>
        </div>
        {errore && <Alert tone="error" className="m-4">{errore}</Alert>}
        {!dati ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table
            columns={colonne}
            rows={dati.eventi}
            empty={<EmptyState icon={Webhook} title="Nessun evento" description="I webhook Stripe compaiono qui appena arrivano." />}
          />
        )}
      </Card>
    </>
  );
}
