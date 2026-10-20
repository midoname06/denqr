'use client';

import { segnalaAcquistoRicordato } from '@/lib/googleAds';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { useSession } from '@/hooks/useSession';
import { getBilling, openPortal, type BillingSnapshot } from '@/services/billingService';
import { friendlyError } from '@/lib/api';
import { formatDate } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';

const STATUS_LABEL: Record<string, string> = {
  paid: 'Pagata',
  open: 'In attesa',
  draft: 'Bozza',
  uncollectible: 'Insoluta',
  void: 'Annullata',
};

/** Fatturazione — piano, quote reali e storico fatture dell'organizzazione. */
export function FatturazionePage() {
  const tr = useT();
  const { me, refresh } = useSession();
  const params = useSearchParams();
  const pagatoOra = params.get('checkout') === 'success';
  const [billing, setBilling] = useState<BillingSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);

  useEffect(() => {
    if (pagatoOra) segnalaAcquistoRicordato();
  }, [pagatoOra]);

  useEffect(() => {
    let active = true;
    const carica = () =>
      getBilling()
        .then((res) => {
          if (active) setBilling(res);
        })
        .catch((err) => {
          if (active) setError(friendlyError(err, 'Impossibile caricare la fatturazione.'));
        });
    void carica();
    // Dopo un pagamento il piano arriva dal webhook Stripe, di solito entro
    // pochi secondi: si ricarica un paio di volte senza far fare nulla all'utente.
    if (!pagatoOra) return () => void (active = false);
    const timer1 = setTimeout(() => {
      void carica();
      void refresh();
    }, 3000);
    const timer2 = setTimeout(() => {
      void carica();
      void refresh();
    }, 8000);
    return () => {
      active = false;
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [pagatoOra, refresh]);

  async function handlePortal() {
    setOpeningPortal(true);
    setError(null);
    try {
      const { url } = await openPortal();
      window.location.href = url;
    } catch (err) {
      setError(friendlyError(err, 'Portale pagamenti non disponibile.'));
    } finally {
      setOpeningPortal(false);
    }
  }

  const planName = billing?.subscription?.plan.name ?? me?.entitlements.planName ?? '—';
  const periodEnd = billing?.subscription?.currentPeriodEnd;
  const regaloFino = billing?.subscription?.giftEndsAt ?? null;
  const quotas = me?.entitlements.quotas;

  return (
    <>
      <PageHeader
        title={tr("Fatturazione")}
        description={tr("Gestisci il tuo piano e scarica le fatture.")}
      />

      {pagatoOra && (
        <Alert tone="success" className="mb-4">
          {tr("Pagamento riuscito. Il nuovo piano è attivo: se non lo vedi ancora qui, aspetta qualche secondo.")}
        </Alert>
      )}

      {error && (
        <Alert tone="error" className="mb-4">
          {tr(error)}
        </Alert>
      )}

      {regaloFino && (
        <Alert tone="success" className="mb-4">
          {tr("Il piano")}{' '}{tr(planName)}{' '}{tr("ti è stato regalato")}
          {billing?.subscription?.giftedByName ? tr(" da {v1} del team DenQr", { v1: billing.subscription.giftedByName }) : tr(" dal team DenQr")}{' '}{tr("ed è attivo fino al")}{' '}{formatDate(regaloFino)}{tr(". Dopo quella data, per continuare scegli un abbonamento; altrimenti l’account torna al piano Free e i tuoi QR Code restano dove sono.")}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Card padding="lg">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone="yellow" uppercase>
                {tr("Piano attivo")}
              </Badge>
              <h2 className="mt-3 text-display-card text-ink">{tr(planName)}</h2>
              <p className="mt-1 text-body text-ink-muted">
                {regaloFino
                  ? tr("In regalo fino al {v1}", { v1: formatDate(regaloFino) })
                  : periodEnd
                  ? tr("Rinnovo il {v1}", { v1: formatDate(periodEnd) })
                  : billing?.subscription
                    ? tr("Stato: {v1}", { v1: billing.subscription.status })
                    : tr("Nessun rinnovo programmato")}
              </p>
            </div>
            <ButtonLink to="/prezzi" variant="primary" size="md">
              {tr("Cambia piano")}
            </ButtonLink>
          </div>

          <div className="mt-7 space-y-5">
            {quotas ? (
              <>
                <Usage
                  label={tr("QR Code dinamici")}
                  used={quotas.dynamic_qr.used}
                  total={quotas.dynamic_qr.limit}
                />
                <Usage
                  label={tr("Spazio di archiviazione")}
                  used={quotas.storage.used}
                  total={quotas.storage.limit}
                  format={formatBytes}
                />
                <Usage label={tr("Membri del team")} used={quotas.team.used} total={quotas.team.limit} />
              </>
            ) : (
              <>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </>
            )}
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader title={tr("Metodo di pagamento")} />
          {billing?.stripeConfigured ? (
            <>
              <p className="text-body text-ink-muted">
                {tr("Gestisci carta e metodo di pagamento dal portale sicuro di Stripe.")}
              </p>
              <Button
                variant="outline"
                size="md"
                fullWidth
                className="mt-4"
                loading={openingPortal}
                onClick={handlePortal}
              >
                {tr("Apri portale pagamenti")}
              </Button>
            </>
          ) : (
            <p className="text-label leading-relaxed text-ink-subtle">
              {tr("Il billing gira in modalità locale: nessuna chiave Stripe è configurata sul server. I cambi di piano vengono applicati subito, senza un pagamento reale — utile per sviluppare e provare le quote. Configurando Stripe, questa sezione userà il portale pagamenti reale.")}
            </p>
          )}
        </Card>
      </div>

      <Card padding="none" className="mt-4">
        <div className="p-5 pb-0">
          <CardHeader title={tr("Storico fatture")} />
        </div>
        {!billing ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : billing.invoices.length === 0 ? (
          <p className="px-5 pb-5 text-body text-ink-muted">
            {tr("Nessuna fattura ancora emessa.")}
          </p>
        ) : (
          <Table
            columns={[
              {
                key: 'number',
                header: 'Numero',
                render: (r) => <span className="font-semibold">{r.number}</span>,
              },
              { key: 'date', header: 'Data', render: (r) => formatDate(r.issuedAt) },
              {
                key: 'amount',
                header: 'Importo',
                render: (r) =>
                  new Intl.NumberFormat('it-IT', { style: 'currency', currency: r.currency }).format(
                    r.amountPaid / 100,
                  ),
              },
              {
                key: 'status',
                header: 'Stato',
                render: (r) => (
                  <Badge tone={r.status === 'paid' ? 'green' : 'yellow'}>
                    {STATUS_LABEL[r.status] ?? r.status}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                header: <span className="sr-only">{tr("Azioni")}</span>,
                align: 'right',
                render: (r) =>
                  r.hostedInvoiceUrl ? (
                    <a
                      href={r.hostedInvoiceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-label font-semibold text-indigo-500 hover:bg-canvas"
                    >
                      <Download size={14} />{' '}{tr("PDF")}
                    </a>
                  ) : null,
              },
            ]}
            rows={billing.invoices}
          />
        )}
      </Card>
    </>
  );
}

function Usage({
  label,
  used,
  total,
  format = (n: number) => n.toLocaleString('it-IT'),
}: {
  label: string;
  used: number;
  total: number | null;
  format?: (n: number) => string;
}) {
  const tr = useT();
  const pct = total ? Math.min(100, Math.round((used / total) * 100)) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-body font-medium text-ink">{tr(label)}</span>
        <span className="text-label text-ink-muted">
          {format(used)} / {total === null ? tr("illimitato") : format(total)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-pill bg-canvas">
        <div className="h-full rounded-pill bg-yellow-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 1024) return `${mb.toFixed(0)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}
