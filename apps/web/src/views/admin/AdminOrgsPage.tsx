'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Search } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import {
  listAdminOrgs,
  listAdminPlans,
  setAdminOrgPlan,
  type AdminOrgRow,
  type AdminPlan,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime, formatNumber } from '@/utils/format';

const STATI_ABBONAMENTO = [
  { value: 'active', label: 'Attivo' },
  { value: 'trialing', label: 'In prova' },
  { value: 'past_due', label: 'Pagamento in ritardo' },
  { value: 'canceled', label: 'Annullato' },
  { value: 'unpaid', label: 'Non pagato' },
];

/** Elenco delle organizzazioni con cambio piano d'ufficio. */
export function AdminOrgsPage() {
  const [page, setPage] = useState(1);
  const [ricerca, setRicerca] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [planCode, setPlanCode] = useState('tutti');
  const [dati, setDati] = useState<{ totale: number; righe: AdminOrgRow[] } | null>(null);
  const [piani, setPiani] = useState<AdminPlan[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [modifica, setModifica] = useState<AdminOrgRow | null>(null);
  const [nuovoPiano, setNuovoPiano] = useState('');
  const [nuovoStato, setNuovoStato] = useState('active');
  const [salvataggio, setSalvataggio] = useState(false);

  useEffect(() => {
    listAdminPlans()
      .then((res) => setPiani(res.piani))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(ricerca || undefined);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [ricerca]);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminOrgs({ page, perPage: 25, search, planCode })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le organizzazioni.')))
      .finally(() => setCaricamento(false));
  }, [page, search, planCode]);

  useEffect(carica, [carica]);

  async function salvaPiano() {
    if (!modifica || !nuovoPiano) return;
    setSalvataggio(true);
    try {
      await setAdminOrgPlan(modifica.id, nuovoPiano, nuovoStato);
      setAvviso(`Piano di ${modifica.name} aggiornato.`);
      setModifica(null);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Cambio piano non riuscito.'));
    } finally {
      setSalvataggio(false);
    }
  }

  const colonne: Column<AdminOrgRow>[] = [
    {
      key: 'org',
      header: 'Organizzazione',
      render: (o) => (
        <span className="block min-w-0">
          <span className="block truncate text-[13px] font-semibold text-ink">{o.name}</span>
          <span className="block truncate text-[11.5px] text-ink-muted">/{o.slug}</span>
        </span>
      ),
    },
    {
      key: 'owner',
      header: 'Proprietario',
      render: (o) => (
        <Link
          href={`/admin/utenti/${o.proprietario.id}`}
          className="block min-w-0 hover:text-indigo-500"
        >
          <span className="block truncate text-[13px] text-ink">{o.proprietario.name}</span>
          <span className="block truncate text-[11.5px] text-ink-muted">{o.proprietario.email}</span>
        </Link>
      ),
    },
    {
      key: 'piano',
      header: 'Piano',
      render: (o) =>
        o.piano ? (
          <span className="flex flex-col items-start gap-1">
            <Badge tone={['active', 'trialing'].includes(o.piano.status) ? 'indigo' : 'neutral'}>
              {o.piano.name}
            </Badge>
            <span className="text-[11px] text-ink-muted">{o.piano.status}</span>
          </span>
        ) : (
          <span className="text-[13px] text-ink-subtle">—</span>
        ),
    },
    {
      key: 'uso',
      header: 'Utilizzo',
      render: (o) => (
        <span className="text-[12.5px] text-ink-muted">
          {formatNumber(o.qr)} QR · {formatNumber(o.membri)} membri · {formatNumber(o.scansioni)} scansioni
        </span>
      ),
    },
    {
      key: 'creata',
      header: 'Creata',
      render: (o) => <span className="text-[12.5px] text-ink-muted">{formatDateTime(o.createdAt)}</span>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (o) => (
        <Button
          variant="outline"
          size="sm"
          uppercase={false}
          onClick={() => {
            setModifica(o);
            setNuovoPiano(o.piano?.code ?? piani[0]?.code ?? '');
            setNuovoStato(o.piano?.status ?? 'active');
          }}
        >
          Cambia piano
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Organizzazioni"
        description="Ogni account cliente lavora dentro un'organizzazione: qui le vedi tutte."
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
            placeholder="Cerca organizzazione…"
            iconLeft={<Search size={15} />}
            containerClassName="min-w-[220px] flex-1"
          />
          <Select
            value={planCode}
            onChange={(e) => {
              setPlanCode(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'tutti', label: 'Tutti i piani' },
              ...piani.map((p) => ({ value: p.code, label: p.name })),
            ]}
            containerClassName="min-w-[170px]"
          />
        </div>

        <Table
          columns={colonne}
          rows={dati?.righe ?? []}
          loading={caricamento && !dati}
          empty={
            <EmptyState
              icon={Building2}
              title="Nessuna organizzazione"
              description="Prova a cambiare la ricerca o il filtro sul piano."
              className="py-14"
            />
          }
        />

        {dati && dati.totale > 0 && (
          <Paginazione page={page} perPage={25} totale={dati.totale} onChange={setPage} />
        )}
      </Card>

      <Modal
        open={modifica !== null}
        onClose={() => setModifica(null)}
        title="Cambia piano"
        description={modifica?.name}
        footer={
          <>
            <Button variant="ghost" size="md" uppercase={false} onClick={() => setModifica(null)}>
              Annulla
            </Button>
            <Button
              variant="primary"
              size="md"
              uppercase={false}
              loading={salvataggio}
              onClick={() => void salvaPiano()}
            >
              Salva
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Piano"
            value={nuovoPiano}
            onChange={(e) => setNuovoPiano(e.target.value)}
            options={piani.map((p) => ({ value: p.code, label: p.name }))}
          />
          <Select
            label="Stato abbonamento"
            value={nuovoStato}
            onChange={(e) => setNuovoStato(e.target.value)}
            options={STATI_ABBONAMENTO}
            hint="Il cambio è immediato e non passa da Stripe: usalo per upgrade di cortesia o correzioni."
          />
        </div>
      </Modal>
    </>
  );
}
