'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Gift, Search } from 'lucide-react';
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
  giftAdminOrgPlan,
  revokeAdminOrgGift,
  type AdminOrgRow,
  type AdminPlan,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';

const STATI_ABBONAMENTO = [
  { value: 'active', label: 'Attivo' },
  { value: 'trialing', label: 'In prova' },
  { value: 'past_due', label: 'Pagamento in ritardo' },
  { value: 'canceled', label: 'Annullato' },
  { value: 'unpaid', label: 'Non pagato' },
];

/** Durate proposte per il piano in regalo (giorni). */
const DURATE_REGALO = [
  { value: '7', label: '7 giorni' },
  { value: '14', label: '14 giorni' },
  { value: '30', label: '1 mese' },
  { value: '60', label: '2 mesi' },
  { value: '90', label: '3 mesi' },
  { value: '180', label: '6 mesi' },
  { value: '365', label: '1 anno' },
];

/** Elenco delle organizzazioni con cambio piano d'ufficio e piani in regalo. */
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
  const [regalo, setRegalo] = useState<AdminOrgRow | null>(null);
  const [pianoRegalo, setPianoRegalo] = useState('');
  const [giorniRegalo, setGiorniRegalo] = useState('30');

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

  async function inviaRegalo() {
    if (!regalo || !pianoRegalo) return;
    setSalvataggio(true);
    try {
      const r = await giftAdminOrgPlan(regalo.id, pianoRegalo, Number(giorniRegalo));
      setAvviso(
        `${regalo.name}: piano ${r.piano.name} in regalo fino al ${formatDate(r.piano.giftEndsAt)}. ` +
          (r.emailInviata ? `Email inviata a ${r.email}.` : `Email NON inviata a ${r.email}: avvisalo tu.`),
      );
      setErrore(null);
      setRegalo(null);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Regalo non riuscito.'));
    } finally {
      setSalvataggio(false);
    }
  }

  async function togliRegalo(o: AdminOrgRow) {
    if (!window.confirm(`Togliere il piano in regalo a ${o.name}? Torna subito al Free.`)) return;
    try {
      await revokeAdminOrgGift(o.id);
      setAvviso(`${o.name}: regalo tolto, ora è sul piano Free.`);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Non sono riuscito a togliere il regalo.'));
    }
  }

  const pianiAPagamento = piani.filter((p) => p.code !== 'free');

  const colonne: Column<AdminOrgRow>[] = [
    {
      key: 'org',
      header: 'Organizzazione',
      render: (o) => (
        <span className="block min-w-0">
          <span className="block break-words md:truncate text-body font-semibold text-ink">{o.name}</span>
          <span className="block truncate text-label text-ink-muted">/{o.slug}</span>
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
          <span className="block break-words md:truncate text-body text-ink">{o.proprietario.name}</span>
          <span className="block break-all md:truncate text-label text-ink-muted">{o.proprietario.email}</span>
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
            {o.piano.regaloFino ? (
              <span className="inline-flex items-center gap-1 text-label font-semibold text-ink-deep">
                <Gift size={12} aria-hidden />
                Regalo fino al {formatDate(o.piano.regaloFino)}
                {o.piano.regaloDa ? ` · da ${o.piano.regaloDa}` : ''}
              </span>
            ) : (
              <span className="text-label text-ink-muted">{o.piano.status}</span>
            )}
          </span>
        ) : (
          <span className="text-body text-ink-subtle">—</span>
        ),
    },
    {
      key: 'uso',
      header: 'Utilizzo',
      render: (o) => (
        <span className="text-label text-ink-muted">
          {formatNumber(o.qr)} QR · {formatNumber(o.membri)} membri · {formatNumber(o.scansioni)} scansioni
        </span>
      ),
    },
    {
      key: 'creata',
      header: 'Creata',
      render: (o) => <span className="text-label text-ink-muted">{formatDateTime(o.createdAt)}</span>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (o) => (
        <span className="flex flex-wrap justify-end gap-2">
          {o.piano?.regaloFino ? (
            <Button variant="ghost" size="sm" uppercase={false} onClick={() => void togliRegalo(o)}>
              Togli regalo
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              uppercase={false}
              iconLeft={<Gift size={14} aria-hidden />}
              onClick={() => {
                setRegalo(o);
                setPianoRegalo(
                  pianiAPagamento.find((p) => p.code === o.piano?.code)?.code ?? pianiAPagamento[0]?.code ?? '',
                );
                setGiorniRegalo('30');
              }}
            >
              Regala piano
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            uppercase={false}
            onClick={() => {
              setModifica(o);
              setNuovoPiano(o.piano?.code ?? piani[0]?.code ?? '');
              // Sempre "Attivo" di partenza: lo stato vecchio (es. "incompleto"
              // dopo un checkout abbandonato) lascerebbe l'utente sul Free anche
              // col piano nuovo, perché l'app conta solo attivo e in prova.
              setNuovoStato('active');
            }}
          >
            Cambia piano
          </Button>
        </span>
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
            hint="Il cambio è immediato, non passa da Stripe e non manda email. Con uno stato diverso da Attivo o In prova l'utente resta sui limiti del Free. Per un periodo gratuito con email usa Regala piano."
          />
        </div>
      </Modal>

      <Modal
        open={regalo !== null}
        onClose={() => setRegalo(null)}
        title="Regala un piano"
        description={regalo ? `${regalo.name} · ${regalo.proprietario.email}` : undefined}
        footer={
          <>
            <Button variant="ghost" size="md" uppercase={false} onClick={() => setRegalo(null)}>
              Annulla
            </Button>
            <Button
              variant="primary"
              size="md"
              uppercase={false}
              loading={salvataggio}
              iconLeft={<Gift size={16} aria-hidden />}
              onClick={() => void inviaRegalo()}
            >
              Regala e invia l'email
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Piano da regalare"
            value={pianoRegalo}
            onChange={(e) => setPianoRegalo(e.target.value)}
            options={pianiAPagamento.map((p) => ({ value: p.code, label: p.name }))}
          />
          <Select
            label="Per quanto tempo"
            value={giorniRegalo}
            onChange={(e) => setGiorniRegalo(e.target.value)}
            options={DURATE_REGALO}
          />
          <ul className="space-y-1.5 rounded-[12px] bg-canvas p-4 text-body leading-snug text-ink-muted">
            <li>Il piano è attivo subito, senza carta di credito.</li>
            <li>
              {regalo?.proprietario.email ? (
                <>
                  <b className="text-ink">{regalo.proprietario.email}</b> riceve un'email con il tuo nome come
                  autore del regalo.
                </>
              ) : (
                'Il proprietario riceve un\'email con il tuo nome come autore del regalo.'
              )}
            </li>
            <li>3 giorni prima della fine riceve un promemoria per scegliere un abbonamento.</li>
            <li>Alla scadenza, se non ha pagato, torna al piano Free: QR e dati restano.</li>
          </ul>
        </div>
      </Modal>
    </>
  );
}
