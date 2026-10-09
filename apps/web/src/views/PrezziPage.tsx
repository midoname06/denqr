'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, CloudOff, CreditCard, Minus, RefreshCw, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PageHero } from '@/components/site/PageHero';
import { CtaBand, Section } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useSession } from '@/hooks/useSession';
import { getPublicPlans, startCheckout, type ApiPlan } from '@/services/billingService';
import { friendlyError } from '@/lib/api';
import { PUNTI, euro } from '@/lib/piani';
import { HOME_FAQ } from '@/mock/pageContent';
import { cn } from '@/utils/cn';

type Intervallo = 'month' | 'year';

/** Il piano messo in evidenza: quello giusto per chi stampa davvero. */
const CONSIGLIATO = 'starter';

const MB = 1024 * 1024;
const GB = 1024 * MB;

function spazio(bytes: number): string {
  return bytes >= GB ? `${Math.round(bytes / GB)} GB` : `${Math.round(bytes / MB)} MB`;
}

/**
 * Righe della tabella di confronto. Ogni cella è derivata dalle `features`
 * vere del piano: se un limite cambia in `plans.ts`, cambia anche qui.
 */
type Cella = boolean | string;
const RIGHE: { etichetta: string; valore: (f: Record<string, unknown>, p: ApiPlan) => Cella }[] = [
  { etichetta: 'QR Code statici', valore: () => 'Illimitati' },
  { etichetta: 'QR Code dinamici', valore: (f) => String(f.dynamic_qr_limit ?? '∞') },
  {
    etichetta: 'Scansioni per QR dinamico',
    valore: (f) => (f.scans_per_dynamic_qr == null ? 'Illimitate' : `${f.scans_per_dynamic_qr}`),
  },
  { etichetta: 'Spazio per i file', valore: (f) => spazio(Number(f.storage_bytes)) },
  { etichetta: 'File singolo (PDF, immagini, MP3)', valore: (f) => `fino a ${spazio(Number(f.file_upload_max_bytes))}` },
  { etichetta: 'Conservazione dei file', valore: (f) => (typeof f.file_retention_days === 'number' ? `${f.file_retention_days} giorni` : 'Per sempre') },
  { etichetta: 'MP3 e audio', valore: () => true },
  { etichetta: 'Modifica destinazione', valore: () => true },
  { etichetta: 'Menu digitale per ristoranti', valore: (f) => f.menu === true },
  { etichetta: 'QR personalizzato (logo, colori, cornici)', valore: () => true },
  {
    etichetta: 'Statistiche scansioni',
    valore: (f) =>
      Number(f.analytics_retention_days) <= 30
        ? 'Base · 30 giorni'
        : `Avanzate · ${Number(f.analytics_retention_days) >= 365 ? '1 anno' : `${f.analytics_retention_days} giorni`}`,
  },
  { etichetta: 'Scadenza programmata', valore: (f) => f.expiration === true },
  { etichetta: 'Password sul QR', valore: (f) => f.password_protection === true },
  { etichetta: 'Regole per paese e città', valore: (f) => f.geofencing === true },
  {
    etichetta: 'Bulk QR (codici alla volta)',
    valore: (f) => (f.bulk === true ? Number(f.bulk_batch_limit).toLocaleString('it-IT') : false),
  },
  { etichetta: 'API', valore: (f) => f.api === true },
  {
    etichetta: 'Cartelle',
    valore: (f) => (f.folders !== true ? false : f.folder_limit == null ? 'Illimitate' : String(f.folder_limit)),
  },
  {
    etichetta: 'Formati di download',
    valore: (f) => (f.download_formats as string[]).map((x) => x.toUpperCase()).join(', '),
  },
  { etichetta: 'Supporto', valore: (_f, p) => (p.priceMonthly === 0 ? 'Standard' : 'Prioritario') },
];

/** Pagina Prezzi: piani reali dal database, checkout reale se autenticati. */
export function PrezziPage() {
  const router = useRouter();
  const { status, me } = useSession({ redirect: false });
  const [plans, setPlans] = useState<ApiPlan[] | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [intervallo, setIntervallo] = useState<Intervallo>('year');
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const caricaPiani = () => {
    setPlans(null);
    getPublicPlans()
      .then((res) => {
        setPlans(res.plans.filter((p) => p.isPublic).sort((a, b) => a.sortOrder - b.sortOrder));
        setStripeConfigured(res.stripeConfigured);
      })
      .catch(() => setPlans([]));
  };

  useEffect(caricaPiani, []);

  const currentPlanCode = me?.entitlements.planCode;

  async function handleSelect(plan: ApiPlan) {
    setError(null);
    if (status !== 'authenticated') {
      router.push('/registrati');
      return;
    }
    if (plan.code === currentPlanCode) return;
    // Con Stripe il pagamento avviene nella nostra pagina; senza (modalità
    // locale) il piano si applica subito.
    if (stripeConfigured && plan.priceMonthly > 0) {
      // Il coupon arrivato via link (es. dall'email della campagna) segue
      // l'utente fino al checkout, dove compare già inserito.
      const coupon = new URLSearchParams(window.location.search).get('coupon');
      const extra = coupon ? `&coupon=${encodeURIComponent(coupon)}` : '';
      router.push(`/checkout?piano=${plan.code}&intervallo=${intervallo}${extra}`);
      return;
    }
    setPendingPlan(plan.code);
    try {
      const { url } = await startCheckout({ planCode: plan.code, interval: intervallo });
      window.location.href = url;
    } catch (err) {
      setError(friendlyError(err, 'Impossibile avviare il cambio piano.'));
      setPendingPlan(null);
    }
  }

  return (
    <>
      <PageHero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Prezzi' }]}
        badge="Prezzi"
        title="Prezzi semplici"
        titleAccent="e chiari"
        lead="Inizia gratis, passa a un piano quando ti serve tracciare di più. Disdici quando vuoi."
        ctaPrimary={{ label: 'Inizia gratuitamente', to: '/registrati' }}
        photoSrc="/page-hero/foto-prezzi.jpg"
        photoW={960}
        photoH={1200}
        photoAlt="Una donna sorridente mostra il suo smartphone"
        cards={[
          { icon: CreditCard, label: 'Nessuna carta richiesta', position: 'top-[6%] -left-4 lg:-left-10' },
          { icon: Check, label: 'Disdici quando vuoi', position: 'bottom-[10%] -right-2 lg:-right-8' },
        ]}
      />

      <Section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-display-section text-ink">
            Scegli il tuo piano
          </h2>
          <p className="mt-3 text-body-lg text-ink-muted">
            Tre piani, nessun costo nascosto. Con il pagamento annuale hai due mesi gratis.
          </p>

          {/* --------------------------------------------- mensile / annuale -- */}
          <div
            role="radiogroup"
            aria-label="Periodo di fatturazione"
            className="mt-7 inline-flex rounded-pill border border-line-strong bg-surface p-1 shadow-card"
          >
            {(
              [
                { id: 'year', label: 'Annuale', badge: '2 mesi gratis' },
                { id: 'month', label: 'Mensile' },
              ] as { id: Intervallo; label: string; badge?: string }[]
            ).map((o) => {
              const attivo = intervallo === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={attivo}
                  onClick={() => setIntervallo(o.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-pill px-4 py-2 text-body font-semibold transition-colors',
                    attivo ? 'bg-navy-900 text-white' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {o.label}
                  {o.badge && (
                    <span
                      className={cn(
                        'rounded-pill px-2 py-0.5 text-label font-bold',
                        attivo ? 'bg-yellow-500 text-navy-900' : 'bg-yellow-100 text-yellow-600',
                      )}
                    >
                      {o.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <Alert tone="error" className="mx-auto mt-8 max-w-3xl">
            {error}
          </Alert>
        )}

        {/* ------------------------------------------------------- schede -- */}
        {plans === null ? (
          <ul className="mx-auto mt-10 grid max-w-5xl gap-5 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="h-[520px] w-full rounded-panel" />
              </li>
            ))}
          </ul>
        ) : plans.length === 0 ? (
          /* Prima, se la chiamata falliva, qui restava un vuoto muto tra il
             selettore e le FAQ. */
          <Card className="mx-auto mt-10 max-w-xl">
            <EmptyState
              icon={CloudOff}
              title="Non riusciamo a caricare i piani"
              description="Può essere un problema di connessione o un momento di manutenzione. Riprova tra poco."
              action={
                <Button
                  variant="outline"
                  size="md"
                  onClick={caricaPiani}
                  iconLeft={<RefreshCw size={15} strokeWidth={2.2} />}
                >
                  Riprova
                </Button>
              }
            />
          </Card>
        ) : (
          <ul className="mx-auto mt-10 grid max-w-5xl gap-5 lg:grid-cols-3 lg:items-end">
            {plans.map((plan) => {
              const consigliato = plan.code === CONSIGLIATO;
              const attuale = plan.code === currentPlanCode;
              const gratis = plan.priceMonthly === 0;
              const alMese = intervallo === 'year' ? plan.priceYearly / 12 : plan.priceMonthly;
              return (
                <li key={plan.id} className={cn(consigliato && 'lg:-mt-6')}>
                  {/* Design system: piani su sabbia senza bordo (`ex-pricing-tier`),
                      il consigliato a polarità invertita, nero-oliva con il lime
                      (`ex-pricing-tier-featured`). */}
                  <div
                    className={cn(
                      'flex h-full flex-col overflow-hidden rounded-panel',
                      consigliato ? 'bg-navy-900 text-white' : 'bg-canvas-soft',
                    )}
                  >
                    <div className="flex flex-1 flex-col p-6 sm:p-8">
                      {consigliato && (
                        <p className="mb-4 inline-flex items-center gap-1.5 self-start rounded-pill bg-yellow-500 px-3 py-1 text-label font-semibold text-navy-900">
                          <Sparkles size={13} aria-hidden />
                          Consigliato
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-center gap-3 text-center">
                        <h3
                          className={cn(
                            'font-display-wise text-[36px] leading-none uppercase',
                            consigliato ? 'text-yellow-500' : 'text-ink',
                          )}
                        >
                          {plan.name}
                        </h3>
                        {attuale && (
                          <span className="rounded-pill bg-yellow-100 px-2.5 py-1 text-label font-semibold text-ink-deep">
                            Il tuo piano
                          </span>
                        )}
                      </div>
                      <p className={cn('mt-2 min-h-10 text-body leading-relaxed', consigliato ? 'text-white/70' : 'text-ink-muted')}>{plan.description}</p>

                      <p className="mt-5 flex items-baseline gap-1.5">
                        <span
                          className={cn(
                            'font-display-wise text-[64px] leading-none',
                            consigliato ? 'text-white' : 'text-ink',
                          )}
                        >
                          {gratis ? '€0' : `€${euro(alMese)}`}
                        </span>
                        <span className={cn('text-body', consigliato ? 'text-white/70' : 'text-ink-muted')}>/mese</span>
                      </p>
                      <p className={cn('mt-2 min-h-4 text-label', consigliato ? 'text-white/60' : 'text-ink-subtle')}>
                        {gratis
                          ? 'Per sempre, senza carta di credito'
                          : intervallo === 'year'
                            ? `€${euro(plan.priceYearly)} all’anno · risparmi €${euro(plan.priceMonthly * 12 - plan.priceYearly)}`
                            : 'Fatturazione mensile, disdici quando vuoi'}
                      </p>

                      <div className={cn('my-6 h-px', consigliato ? 'bg-white/15' : 'bg-line-strong')} />

                      <p className={cn('text-body font-semibold', consigliato ? 'text-white' : 'text-ink')}>Cosa include:</p>
                      <ul className="mt-3 space-y-2.5">
                        {(PUNTI[plan.code] ?? []).map((punto, i) => {
                          const intro = i === 0 && punto.endsWith(':');
                          return (
                            <li key={punto} className="flex items-start gap-2.5">
                              {intro ? (
                                <span className="mt-0.5 size-[15px] shrink-0" aria-hidden />
                              ) : (
                                <Check size={15} strokeWidth={3} className={cn('mt-0.5 shrink-0', consigliato ? 'text-yellow-500' : 'text-ink-deep')} aria-hidden />
                              )}
                              <span className={cn('text-body leading-snug', intro ? (consigliato ? 'font-semibold text-white/70' : 'font-semibold text-ink-muted') : consigliato ? 'text-white' : 'text-ink')}>
                                {punto}
                              </span>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="mt-auto pt-7">
                        {attuale ? (
                          <Button variant={consigliato ? 'onDark' : 'outline'} size="md" fullWidth disabled uppercase={false}>
                            Piano attuale
                          </Button>
                        ) : (
                          <Button
                            variant={consigliato ? 'primary' : gratis ? 'outline' : 'dark'}
                            size="md"
                            fullWidth
                            uppercase={false}
                            loading={pendingPlan === plan.code}
                            onClick={() => void handleSelect(plan)}
                            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
                          >
                            {gratis ? 'Inizia gratis' : `Scegli ${plan.name}`}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      {/* ---------------------------------------------- tabella confronto -- */}
      {plans && plans.length > 0 && (
        <Section title="Confronta i piani" tone="canvas">
          <div className="mx-auto max-w-5xl overflow-x-auto rounded-panel border border-line bg-surface shadow-card">
            <table className="w-full min-w-[640px] border-collapse text-body">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-5 py-4 text-left text-label font-bold tracking-[0.06em] text-ink-subtle uppercase">
                    Funzione
                  </th>
                  {plans.map((p) => (
                    <th
                      key={p.id}
                      scope="col"
                      className={cn(
                        'px-5 py-4 text-center text-body-lg font-extrabold text-ink',
                        p.code === CONSIGLIATO && 'bg-yellow-100/60',
                      )}
                    >
                      {p.name}
                      <span className="mt-0.5 block text-label font-semibold text-ink-muted">
                        {p.priceMonthly === 0 ? 'Gratis' : `€${euro(p.priceMonthly)}/mese`}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RIGHE.map((riga) => (
                  <tr key={riga.etichetta} className="border-b border-line last:border-b-0">
                    <th scope="row" className="px-5 py-3.5 text-left font-medium text-ink">
                      {riga.etichetta}
                    </th>
                    {plans.map((p) => {
                      const v = riga.valore(p.features, p);
                      return (
                        <td
                          key={p.id}
                          className={cn('px-5 py-3.5 text-center', p.code === CONSIGLIATO && 'bg-yellow-100/40')}
                        >
                          {v === true ? (
                            <span className="inline-flex size-6 items-center justify-center rounded-pill bg-green-100 text-green-500">
                              <Check size={14} strokeWidth={3} aria-label="Incluso" />
                            </span>
                          ) : v === false ? (
                            <span className="inline-flex size-6 items-center justify-center rounded-pill bg-canvas text-ink-subtle">
                              <Minus size={14} strokeWidth={3} aria-label="Non incluso" />
                            </span>
                          ) : (
                            <span className="font-semibold text-ink">{v}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <Section title="Domande frequenti sui piani">
        <Accordion items={HOME_FAQ} />
      </Section>

      <CtaBand
        title="Hai bisogno di un piano"
        accent="su misura?"
        description="Per volumi elevati, più utenti o integrazioni dedicate parla con noi."
        cta={{ label: 'Contattaci', to: '/contatti' }}
      />
    </>
  );
}
