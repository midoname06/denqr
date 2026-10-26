'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Power, Send } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { Checkbox } from '@/components/ui/RadioCard';
import { Modal } from '@/components/ui/Modal';
import {
  createAdminCoupon,
  listAdminCoupons,
  listAdminPlansFull,
  listCouponRecipients,
  sendAdminCoupon,
  setAdminCouponActive,
  type AdminCoupon,
  type CouponDestinatario,
  type NuovoCoupon,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDate, formatDateTime } from '@/utils/format';

const DURATA: Record<AdminCoupon['durata'], string> = {
  once: 'Primo pagamento',
  repeating: 'Per alcuni mesi',
  forever: 'Per sempre',
};

/** Admin → Coupon: codici sconto su Stripe, creati e spenti da qui. */
export function AdminCouponPage() {
  const [dati, setDati] = useState<{ coupon: AdminCoupon[]; stripeConfigurato: boolean } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [daInviare, setDaInviare] = useState<AdminCoupon | null>(null);
  const [inCorso, setInCorso] = useState<string | null>(null);

  const carica = useCallback(
    () =>
      listAdminCoupons()
        .then(setDati)
        .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i coupon.'))),
    [],
  );
  useEffect(() => {
    void carica();
  }, [carica]);

  async function cambiaStato(c: AdminCoupon) {
    setInCorso(c.id);
    setErrore(null);
    try {
      await setAdminCouponActive(c.id, !c.attivo);
      setAvviso(c.attivo ? `Coupon ${c.codice} spento.` : `Coupon ${c.codice} riattivato.`);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Operazione non riuscita.'));
    } finally {
      setInCorso(null);
    }
  }

  const colonne: Column<AdminCoupon>[] = [
    {
      key: 'codice',
      header: 'Codice',
      render: (c) => (
        <span className="font-mono text-body font-bold tracking-[0.06em] text-ink">{c.codice}</span>
      ),
    },
    { key: 'sconto', header: 'Sconto', render: (c) => <span className="font-semibold text-ink">{c.sconto}</span> },
    {
      key: 'durata',
      header: 'Durata',
      render: (c) => (c.durata === 'repeating' ? `${c.mesi} mesi` : DURATA[c.durata]),
    },
    {
      key: 'utilizzi',
      header: 'Utilizzi',
      align: 'right',
      render: (c) => (
        <span className="tabular-nums">
          {c.utilizzi}
          {c.maxUtilizzi !== null && <span className="text-ink-subtle"> / {c.maxUtilizzi}</span>}
        </span>
      ),
    },
    {
      key: 'scadenza',
      header: 'Scadenza',
      render: (c) => (c.scadenza ? formatDateTime(c.scadenza) : <span className="text-ink-subtle">Nessuna</span>),
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (c) => <Badge tone={c.attivo ? 'green' : 'neutral'}>{c.attivo ? 'Attivo' : 'Spento'}</Badge>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (c) => (
        <div className="flex flex-wrap justify-end gap-2">
          {c.attivo && (
            <Button
              variant="primary"
              size="sm"
              uppercase={false}
              iconLeft={<Send size={13} />}
              className="whitespace-nowrap"
              onClick={() => setDaInviare(c)}
            >
              Invia via email
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            uppercase={false}
            iconLeft={<Power size={13} />}
            loading={inCorso === c.id}
            onClick={() => void cambiaStato(c)}
          >
            {c.attivo ? 'Spegni' : 'Riattiva'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Coupon"
        description="Codici sconto che i clienti inseriscono nel checkout. Vivono su Stripe: lo sconto lo applica lui e compare in fattura."
        actions={
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Plus size={14} />}
            disabled={!dati?.stripeConfigurato}
            onClick={() => setNuovo(true)}
          >
            Nuovo coupon
          </Button>
        }
      />

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{avviso}</Alert>}
      {dati && !dati.stripeConfigurato && (
        <Alert tone="info" className="mb-4">
          Stripe non è configurato: i coupon si potranno creare quando ci sarà la chiave segreta su Railway.
        </Alert>
      )}

      <Card padding="none">
        {!dati ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : (
          <Table
            columns={colonne}
            rows={dati.coupon}
            empty={<p className="p-6 text-center text-body text-ink-muted">Nessun coupon ancora. Creane uno con il pulsante in alto.</p>}
          />
        )}
      </Card>

      <p className="mt-4 text-label text-ink-muted">
        Un coupon spento non si può più usare nel checkout, ma chi l’ha già applicato continua ad averlo. Con
        “Invia via email” scegli tu a chi mandarlo; per un invio automatico periodico ai piani gratuiti c’è la
        campagna in Impostazioni.
      </p>

      {daInviare && (
        <ModaleInvio
          coupon={daInviare}
          onClose={() => setDaInviare(null)}
          onInviato={(n, saltate) => {
            setDaInviare(null);
            setAvviso(
              `Coupon ${daInviare.codice} inviato a ${n} ${n === 1 ? 'persona' : 'persone'}.${
                saltate.length ? ` Saltate ${saltate.length} (email non verificata o invio fallito).` : ''
              }`,
            );
          }}
        />
      )}

      {nuovo && (
        <ModaleNuovoCoupon
          onClose={() => setNuovo(false)}
          onCreato={(c) => {
            setNuovo(false);
            setAvviso(`Coupon ${c.codice} creato: ${c.sconto} di sconto.`);
            void carica();
          }}
        />
      )}
    </>
  );
}

function ModaleNuovoCoupon({ onClose, onCreato }: { onClose: () => void; onCreato: (c: AdminCoupon) => void }) {
  const [form, setForm] = useState<NuovoCoupon>({ codice: '', tipo: 'percent', valore: 20, durata: 'once' });
  const [errore, setErrore] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);

  const set = <K extends keyof NuovoCoupon>(k: K, v: NuovoCoupon[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function salva() {
    setSalvo(true);
    setErrore(null);
    try {
      const c = await createAdminCoupon({
        ...form,
        codice: form.codice.trim().toUpperCase(),
        mesi: form.durata === 'repeating' ? form.mesi : undefined,
        maxUtilizzi: form.maxUtilizzi || undefined,
        scadenza: form.scadenza ? new Date(form.scadenza).toISOString() : undefined,
      });
      onCreato(c);
    } catch (err) {
      setErrore(friendlyError(err, 'Creazione non riuscita. Controlla i campi.'));
    } finally {
      setSalvo(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Nuovo coupon"
      description="Il codice è quello che il cliente scrive nel checkout. Una volta creato, lo sconto non si cambia: se serve diverso, spegnilo e creane un altro."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="primary" loading={salvo} disabled={form.codice.trim().length < 3} onClick={() => void salva()}>
            Crea coupon
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{errore}</Alert>}
        <Input
          label="Codice"
          value={form.codice}
          onChange={(e) => set('codice', e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
          placeholder="Es. BENVENUTO20"
          maxLength={30}
          hint="Solo lettere, numeri, trattino e underscore. Da 3 a 30 caratteri."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Tipo di sconto"
            value={form.tipo}
            onChange={(e) => set('tipo', e.target.value as NuovoCoupon['tipo'])}
            options={[
              { value: 'percent', label: 'Percentuale' },
              { value: 'amount', label: 'Importo fisso (€)' },
            ]}
          />
          <Input
            label={form.tipo === 'percent' ? 'Percentuale' : 'Importo in euro'}
            inputMode="decimal"
            value={String(form.valore)}
            onChange={(e) => set('valore', Number(e.target.value.replace(',', '.')) || 0)}
            hint={form.tipo === 'percent' ? 'Da 1 a 100.' : 'Es. 5 per 5,00 €.'}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Durata"
            value={form.durata}
            onChange={(e) => set('durata', e.target.value as NuovoCoupon['durata'])}
            options={[
              { value: 'once', label: 'Solo il primo pagamento' },
              { value: 'repeating', label: 'Per alcuni mesi' },
              { value: 'forever', label: 'Per sempre' },
            ]}
            hint="Sul piano annuale il primo pagamento è già l’anno intero."
          />
          {form.durata === 'repeating' && (
            <Input
              label="Mesi"
              inputMode="numeric"
              value={String(form.mesi ?? 3)}
              onChange={(e) => set('mesi', Number(e.target.value) || 1)}
            />
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Utilizzi massimi (opzionale)"
            inputMode="numeric"
            value={form.maxUtilizzi ? String(form.maxUtilizzi) : ''}
            onChange={(e) => set('maxUtilizzi', Number(e.target.value) || undefined)}
            placeholder="Illimitati"
          />
          <Input
            label="Scade il (opzionale)"
            type="date"
            value={form.scadenza ?? ''}
            onChange={(e) => set('scadenza', e.target.value || undefined)}
          />
        </div>
      </div>
    </Modal>
  );
}

/** Scelta dei destinatari: filtro per piano, ricerca, spunte. */
function ModaleInvio({
  coupon,
  onClose,
  onInviato,
}: {
  coupon: AdminCoupon;
  onClose: () => void;
  onInviato: (inviate: number, saltate: string[]) => void;
}) {
  const [piani, setPiani] = useState<{ code: string; name: string }[]>([]);
  const [piano, setPiano] = useState('free');
  const [ricerca, setRicerca] = useState('');
  const [lista, setLista] = useState<CouponDestinatario[] | null>(null);
  const [scelti, setScelti] = useState<Set<string>>(new Set());
  const [errore, setErrore] = useState<string | null>(null);
  const [invio, setInvio] = useState(false);

  useEffect(() => {
    listAdminPlansFull()
      .then((r) => setPiani(r.piani.map((p) => ({ code: p.code, name: p.name }))))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let attivo = true;
    setLista(null);
    const t = setTimeout(() => {
      listCouponRecipients({ piano, q: ricerca || undefined })
        .then((r) => attivo && setLista(r.destinatari))
        .catch((err) => attivo && setErrore(friendlyError(err, 'Impossibile caricare gli utenti.')));
    }, 250);
    return () => {
      attivo = false;
      clearTimeout(t);
    };
  }, [piano, ricerca]);

  const selezionabili = useMemo(() => (lista ?? []).filter((d) => d.verificato), [lista]);
  const tuttiScelti = selezionabili.length > 0 && selezionabili.every((d) => scelti.has(d.id));

  function toggle(id: string, on: boolean) {
    setScelti((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function invia() {
    setInvio(true);
    setErrore(null);
    try {
      const r = await sendAdminCoupon(coupon.id, [...scelti]);
      onInviato(r.inviate, r.saltate);
    } catch (err) {
      setErrore(friendlyError(err, 'Invio non riuscito.'));
    } finally {
      setInvio(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`Invia ${coupon.codice} via email`}
      description={`${coupon.sconto} di sconto. Ogni persona scelta riceve l’email con il codice e il link ai prezzi. Chi non ha l’email verificata non si può selezionare.`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="primary" loading={invio} disabled={scelti.size === 0} onClick={() => void invia()} iconLeft={<Send size={14} />}>
            Invia a {scelti.size} {scelti.size === 1 ? 'persona' : 'persone'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{errore}</Alert>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
          <Select
            label="Piano"
            value={piano}
            onChange={(e) => {
              setPiano(e.target.value);
              setScelti(new Set());
            }}
            options={[{ value: 'tutti', label: 'Tutti i piani' }, ...piani.map((p) => ({ value: p.code, label: p.name }))]}
          />
          <Input
            label="Cerca"
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Nome, email o organizzazione"
          />
        </div>

        <div className="rounded-input border border-line">
          <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
            <Checkbox
              checked={tuttiScelti}
              onChange={(on) => setScelti(on ? new Set(selezionabili.map((d) => d.id)) : new Set())}
              label={<span className="text-body font-semibold text-ink">Seleziona tutti ({selezionabili.length})</span>}
            />
            <span className="text-label text-ink-muted">{scelti.size} scelti</span>
          </div>
          <div className="max-h-[360px] divide-y divide-line overflow-y-auto">
            {!lista ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-3/5" />
              </div>
            ) : lista.length === 0 ? (
              <p className="p-5 text-center text-body text-ink-muted">Nessun utente con questi filtri.</p>
            ) : (
              lista.map((d) => (
                <label
                  key={d.id}
                  className={`flex cursor-pointer items-center gap-3 px-3.5 py-2.5 ${d.verificato ? 'hover:bg-canvas' : 'opacity-50'}`}
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-indigo-500"
                    disabled={!d.verificato}
                    checked={scelti.has(d.id)}
                    onChange={(e) => toggle(d.id, e.target.checked)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-semibold text-ink">
                      {d.nome} <span className="font-normal text-ink-muted">· {d.email}</span>
                    </span>
                    <span className="block truncate text-label text-ink-subtle">
                      {d.organizzazione} · {d.piano} · iscritto il {formatDate(d.createdAt)}
                      {!d.verificato && ' · email non verificata'}
                    </span>
                  </span>
                  {d.ultimoInvio && (
                    <Badge tone="neutral">promo {formatDate(d.ultimoInvio)}</Badge>
                  )}
                </label>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
