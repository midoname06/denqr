'use client';

import { ricordaAcquisto } from '@/lib/googleAds';
import { Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from '@/components/i18n/Link';
import { useSearchParams } from 'next/navigation';
import { useRouterLingua } from '@/i18n/useRouterLingua';
import { ArrowLeft, Check, Lock, ShieldCheck, Tag, X } from 'lucide-react';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import type { Appearance, Stripe } from '@stripe/stripe-js';
import { Logo } from '@/components/site/Logo';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { useSession } from '@/hooks/useSession';
import {
  createSubscription,
  getPublicPlans,
  type ApiPlan,
  type SubscriptionIntent,
} from '@/services/billingService';
import { friendlyError } from '@/lib/api';
import { PER_CHI, PUNTI, euro } from '@/lib/piani';
import { getStripe } from '@/lib/stripe';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

type Intervallo = 'month' | 'year';

/** Gli input carta di Stripe vestiti come il resto del sito. */
/* Aspetto del Payment Element (iframe di Stripe): colori e forme del sito,
   non quelli di Stripe. I metodi di pagamento sono righe con pallino
   (accordion), non schede strette: con carta, PayPal e Klarna il testo delle
   schede si tagliava, e su telefono le righe sono più comode da toccare. */
const APPEARANCE: Appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#163300',
    colorBackground: '#ffffff',
    colorText: '#0e0f0c',
    colorTextSecondary: '#5e615b',
    colorTextPlaceholder: '#8a8d86',
    colorDanger: '#d92d20',
    borderRadius: '14px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSizeBase: '15px',
    spacingUnit: '5px',
    spacingGridRow: '18px',
  },
  rules: {
    '.Input': { border: '1.5px solid #d9dcd5', boxShadow: 'none', padding: '13px 14px' },
    '.Input:hover': { borderColor: '#b9bdb4' },
    '.Input:focus': { border: '1.5px solid #163300', boxShadow: '0 0 0 4px rgba(159,232,112,0.45)' },
    '.Label': { fontWeight: '600', fontSize: '13.5px', color: '#0e0f0c', marginBottom: '8px' },
    '.Error': { fontSize: '13px', fontWeight: '600' },
    '.AccordionItem': { border: '1.5px solid #e3e5df', borderRadius: '18px', boxShadow: 'none', padding: '16px 18px', backgroundColor: '#ffffff' },
    '.AccordionItem:hover': { borderColor: '#b9bdb4' },
    '.AccordionItem--selected': { borderColor: '#163300', backgroundColor: '#f4fbee', boxShadow: '0 0 0 1px #163300' },
    '.RadioIcon': { width: '22px' },
    '.RadioIconOuter': { stroke: '#b9bdb4', strokeWidth: '1.5' },
    '.RadioIconOuter--checked': { stroke: '#163300' },
    '.RadioIconInner': { fill: '#163300' },
    '.TermsText': { fontSize: '12.5px', color: '#5e615b' },
  },
};

const SUCCESS_PATH = '/dashboard/fatturazione?checkout=success';

export function CheckoutPage() {
  return (
    <Suspense fallback={<Caricamento />}>
      <CheckoutInner />
    </Suspense>
  );
}

function CheckoutInner() {
  const tr = useT();
  const router = useRouterLingua();
  const params = useSearchParams();
  const { status, me } = useSession({ redirect: false });

  const pianoCode = params.get('piano') ?? 'starter';
  const intervalloIniziale: Intervallo = params.get('intervallo') === 'month' ? 'month' : 'year';

  const [intervallo, setIntervallo] = useState<Intervallo>(intervalloIniziale);
  const [plan, setPlan] = useState<ApiPlan | null>(null);
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [intent, setIntent] = useState<SubscriptionIntent | null>(null);
  const [error, setError] = useState<string | null>(null);
  /* Codice sconto: `bozza` è quello che si scrive, `coupon` quello applicato
     (che rifà l'abbonamento su Stripe). Arriva già compilato dal link
     `?coupon=` della campagna email. */
  const [bozzaCoupon, setBozzaCoupon] = useState(params.get('coupon') ?? '');
  const [coupon, setCoupon] = useState(params.get('coupon') ?? '');
  const [erroreCoupon, setErroreCoupon] = useState<string | null>(null);

  // Chi non è loggato deve prima entrare, poi torna qui con gli stessi parametri.
  useEffect(() => {
    if (status === 'unauthenticated') {
      const next = `/checkout?piano=${pianoCode}&intervallo=${intervallo}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [status, router, pianoCode, intervallo]);

  useEffect(() => {
    let attivo = true;
    getPublicPlans()
      .then((res) => {
        if (!attivo) return;
        const trovato = res.plans.find((p) => p.code === pianoCode && p.isPublic && p.priceMonthly > 0);
        if (!trovato) {
          setError('Piano non disponibile.');
          return;
        }
        setPlan(trovato);
        if (!res.publishableKey) {
          setError('Pagamenti non configurati. Riprova più tardi.');
          return;
        }
        setStripePromise(getStripe(res.publishableKey));
      })
      .catch((err) => attivo && setError(friendlyError(err, 'Impossibile caricare il piano.')));
    return () => {
      attivo = false;
    };
  }, [pianoCode]);

  // L'abbonamento su Stripe si prepara solo da loggati; cambiando intervallo
  // si rifà da capo (il backend chiude il tentativo precedente).
  useEffect(() => {
    if (status !== 'authenticated' || !plan) return;
    if (me?.entitlements.planCode === plan.code) {
      router.replace('/dashboard/fatturazione');
      return;
    }
    let attivo = true;
    setIntent(null);
    setError(null);
    setErroreCoupon(null);
    createSubscription({ planCode: plan.code, interval: intervallo, promoCode: coupon || undefined })
      .then((res) => attivo && setIntent(res))
      .catch((err) => {
        if (!attivo) return;
        // Un codice sbagliato non blocca il pagamento: si toglie e si riprova
        // senza, segnalando il motivo accanto al campo.
        if (coupon) {
          setErroreCoupon(friendlyError(err, 'Codice sconto non valido.'));
          setCoupon('');
          return;
        }
        setError(friendlyError(err, 'Impossibile preparare il pagamento.'));
      });
    return () => {
      attivo = false;
    };
  }, [status, plan, intervallo, coupon, me?.entitlements.planCode, router]);

  const prezzo = plan ? (intervallo === 'year' ? plan.priceYearly : plan.priceMonthly) : 0;
  const risparmio = plan ? plan.priceMonthly * 12 - plan.priceYearly : 0;

  return (
    <div className="bg-canvas">
      <div className="mx-auto grid grid-cols-1 min-h-[calc(100vh-72px)] max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* ------------------------------------------------ riepilogo -- */}
        <aside className="bg-navy-900 px-6 py-8 text-white sm:px-10 lg:py-12">
          <div className="flex items-center justify-between">
            <Logo tone="dark" />
            <Link
              href="/prezzi"
              className="inline-flex items-center gap-1.5 text-body font-semibold text-white/70 transition-colors hover:text-yellow-500"
            >
              <ArrowLeft size={14} aria-hidden />
              {tr("Cambia piano")}
            </Link>
          </div>

          {plan ? (
            <>
              <p className="mt-10 text-body font-semibold text-yellow-500">
                {tr("Abbonamento")}
              </p>
              <h1 className="mt-2 text-display-app">
                {tr("DenQr")}{' '}{tr(plan.name)}
              </h1>
              {PER_CHI[plan.code] && (
                <p className="mt-3 max-w-md text-body-lg leading-relaxed text-white/70">
                  {PER_CHI[plan.code]}
                </p>
              )}

              <div className="mt-8 flex items-end gap-2">
                <span className="text-[48px] leading-none font-black">€{euro(prezzo)}</span>
                <span className="pb-1.5 text-body-lg text-white/70">
                  {intervallo === 'year' ? tr("all’anno") : tr("al mese")}
                </span>
              </div>
              {intervallo === 'year' && (
                <p className="mt-2 text-body text-white/60">
                  {tr("Equivale a €")}{euro(Math.round(plan.priceYearly / 12))}{' '}{tr("al mese · risparmi €")}{euro(risparmio)}
                </p>
              )}

              <div
                role="radiogroup"
                aria-label={tr("Frequenza di pagamento")}
                className="mt-6 inline-flex rounded-pill bg-navy-700 p-1"
              >
                {(
                  [
                    ['month', 'Mensile'],
                    ['year', 'Annuale'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={intervallo === val}
                    onClick={() => setIntervallo(val)}
                    className={cn(
                      'rounded-pill px-4 py-1.5 text-body font-bold transition-colors',
                      intervallo === val ? 'bg-yellow-500 text-navy-900' : 'text-white/70 hover:text-white',
                    )}
                  >
                    {tr(label)}
                    {val === 'year' && <span className="ml-1.5 text-label font-semibold">{tr("−2 mesi")}</span>}
                  </button>
                ))}
              </div>

              <ul className="mt-10 space-y-3">
                {(PUNTI[plan.code] ?? []).map((punto, i) => {
                  const intro = i === 0 && punto.endsWith(':');
                  return (
                    <li key={punto} className="flex items-start gap-3 text-body leading-snug">
                      {intro ? (
                        <span className="w-[18px]" aria-hidden />
                      ) : (
                        <span className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full bg-yellow-500 text-navy-900">
                          <Check size={12} strokeWidth={3} aria-hidden />
                        </span>
                      )}
                      <span className={intro ? 'font-bold text-white/80' : 'text-white/90'}>{tr(punto)}</span>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-10 text-label leading-relaxed text-white/50">
                {tr("Rinnovo automatico ogni")}{' '}{intervallo === 'year' ? tr("anno") : tr("mese")}{tr(". Disdici quando vuoi dalla sezione Fatturazione: il piano resta attivo fino alla fine del periodo pagato.")}
              </p>
            </>
          ) : (
            <div className="mt-10 space-y-4">
              <Skeleton className="h-4 w-24 bg-navy-700" />
              <Skeleton className="h-10 w-56 bg-navy-700" />
              <Skeleton className="h-14 w-40 bg-navy-700" />
              <Skeleton className="h-40 w-full bg-navy-700" />
            </div>
          )}
        </aside>

        {/* ------------------------------------------------ pagamento -- */}
        <section className="px-6 py-8 sm:px-10 lg:py-12">
          <div className="mx-auto max-w-md">
            <h2 className="text-display-card text-ink">{tr("Dati di pagamento")}</h2>
            <p className="mt-1 text-body text-ink-muted">
              {tr("Il pagamento è gestito da Stripe: i dati della carta non passano mai dai nostri server.")}
            </p>

            {error && (
              <Alert tone="error" className="mt-5">
                {tr(error)}
              </Alert>
            )}

            {me && (
              <div className="mt-6">
                <p className="text-label font-semibold text-ink">{tr("Account")}</p>
                <div className="mt-1.5 rounded-input border border-line bg-surface px-3.5 py-2.5 text-body text-ink-muted">
                  {me.user.email}
                </div>
              </div>
            )}

            {!error && plan && (
              <div className="mt-5">
                <p className="text-label font-semibold text-ink">{tr("Codice sconto")}</p>
                {intent?.sconto ? (
                  <div className="mt-1.5 flex items-center justify-between gap-3 rounded-input border border-green-500/40 bg-green-100 px-3.5 py-2.5 text-body">
                    <span className="flex items-center gap-2 font-semibold text-green-600">
                      <Tag size={15} aria-hidden />
                      {intent.sconto.codice} · {tr(intent.sconto.descrizione)}{' '}{tr("di sconto")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCoupon('');
                        setBozzaCoupon('');
                      }}
                      className="rounded-pill p-1 text-green-600 hover:bg-green-500/15"
                      aria-label={tr("Togli il codice sconto")}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <form
                    className="mt-1.5 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setErroreCoupon(null);
                      setCoupon(bozzaCoupon.trim());
                    }}
                  >
                    <input
                      value={bozzaCoupon}
                      onChange={(e) => setBozzaCoupon(e.target.value.toUpperCase())}
                      placeholder={tr("Hai un codice?")}
                      spellCheck={false}
                      autoCapitalize="characters"
                      className="h-11 min-w-0 flex-1 rounded-input border border-line-strong bg-surface px-3.5 text-body font-semibold tracking-[0.06em] text-ink uppercase outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-subtle placeholder:normal-case focus:border-navy-900"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="md"
                      rounded="input"
                      uppercase={false}
                      disabled={!bozzaCoupon.trim() || !intent}
                    >
                      {tr("Applica")}
                    </Button>
                  </form>
                )}
                {erroreCoupon && <p className="mt-1.5 text-label text-red-500">{tr(erroreCoupon)}</p>}
              </div>
            )}

            {!error && plan && intent && intent.clientSecret === null && (
              <div className="mt-6">
                <Alert tone="success">
                  {tr("Nessun importo dovuto oggi: la differenza è coperta dal credito del piano attuale. Il piano")}{' '}{tr(plan.name)}{' '}{tr("si attiva tra pochi istanti.")}
                </Alert>
                <ButtonLink to="/dashboard/fatturazione" variant="primary" className="mt-4">
                  {tr("Vai alla fatturazione")}
                </ButtonLink>
              </div>
            )}

            {!error && plan && stripePromise && intent?.clientSecret ? (
              <Elements
                key={intent.clientSecret}
                stripe={stripePromise}
                options={{ clientSecret: intent.clientSecret, appearance: APPEARANCE, locale: 'it' }}
              >
                <FormPagamento plan={plan} intent={intent} />
              </Elements>
            ) : (
              !error &&
              !(intent && intent.clientSecret === null) && (
                <div className="mt-6 space-y-3">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-11 w-full" />
                  <div className="grid grid-cols-2 gap-3">
                    <Skeleton className="h-11" />
                    <Skeleton className="h-11" />
                  </div>
                  <Skeleton className="h-11 w-full" />
                  <Skeleton className="mt-6 h-12 w-full" />
                </div>
              )
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function FormPagamento({ plan, intent }: { plan: ApiPlan; intent: SubscriptionIntent }) {
  const tr = useT();
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouterLingua();
  const [pronto, setPronto] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const importo = useMemo(() => `€${euro(intent.amountDue)}`, [intent.amountDue]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setInvio(true);
    setErrore(null);

    const { error: erroreForm } = await elements.submit();
    if (erroreForm) {
      setErrore(erroreForm.message ?? 'Controlla i dati inseriti.');
      setInvio(false);
      return;
    }

    // Prima del pagamento: con il 3D Secure Stripe può ricaricare la pagina.
    ricordaAcquisto({ valore: intent.amountDue / 100, valuta: intent.currency, id: intent.subscriptionId });
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}${SUCCESS_PATH}` },
      redirect: 'if_required',
    });

    if (error) {
      setErrore(error.message ?? 'Pagamento non riuscito. Riprova con un’altra carta.');
      setInvio(false);
      return;
    }
    router.replace(SUCCESS_PATH);
  }

  return (
    <form onSubmit={onSubmit} className="mt-6">
      {!pronto && (
        <div className="space-y-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-11 w-full" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
        </div>
      )}
      <div className={cn(!pronto && 'sr-only')}>
        <PaymentElement
          onReady={() => setPronto(true)}
          options={{ layout: { type: 'accordion', defaultCollapsed: false, radios: 'always', spacedAccordionItems: true }, terms: { card: 'never' } }}
        />
      </div>

      {errore && (
        <Alert tone="error" className="mt-4">
          {tr(errore)}
        </Alert>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-body">
        <span className="font-semibold text-ink">{tr("Totale oggi")}</span>
        <span className="text-[18px] font-extrabold text-ink">{tr(importo)}</span>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="mt-4 w-full"
        loading={invio}
        disabled={!pronto || !stripe}
        iconLeft={<Lock size={15} aria-hidden />}
      >
        {tr("Paga")}{' '}{tr(importo)}{' '}{tr("e attiva")}{' '}{tr(plan.name)}
      </Button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-label text-ink-subtle">
        <ShieldCheck size={13} aria-hidden />
        {tr("Pagamento sicuro con crittografia SSL · Stripe")}
      </p>
      <p className="mt-4 text-center text-label leading-relaxed text-ink-subtle">
        {tr("Confermando accetti i")}{' '}
        <Link href="/termini" className="underline hover:text-ink">
          {tr("Termini di servizio")}
        </Link>{' '}
        {tr("e autorizzi DenQr ad addebitare")}{' '}{tr(importo)}{' '}{tr("oggi e a ogni rinnovo, finché non disdici.")}
      </p>
    </form>
  );
}

function Caricamento() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-6 h-64 w-full" />
    </div>
  );
}
