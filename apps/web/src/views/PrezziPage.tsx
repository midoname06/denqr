'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, CalendarX, Check, CloudOff, CreditCard, Minus, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { useRouterLingua } from '@/i18n/useRouterLingua';
import { HeroPrezziB } from '@/components/prezzi/HeroPrezzi';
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
import { formatNumber } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';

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
type Tr = (testo: string, variabili?: Record<string, string | number>) => string;
const RIGHE: { etichetta: string; valore: (f: Record<string, unknown>, p: ApiPlan, tr: Tr) => Cella }[] = [
  { etichetta: 'QR Code statici', valore: (_f, _p, tr) => tr('Illimitati') },
  { etichetta: 'QR Code dinamici', valore: (f) => String(f.dynamic_qr_limit ?? '∞') },
  {
    etichetta: 'Scansioni per QR dinamico',
    valore: (f, _p, tr) => (f.scans_per_dynamic_qr == null ? tr('Illimitate') : `${f.scans_per_dynamic_qr}`),
  },
  { etichetta: 'Spazio per i file', valore: (f) => spazio(Number(f.storage_bytes)) },
  { etichetta: 'Numero di file', valore: (f, _p, tr) => (typeof f.file_count_limit === 'number' ? tr('fino a {v}', { v: String(f.file_count_limit) }) : tr('Quanti vuoi')) },
  { etichetta: 'File singolo (PDF, immagini, MP3)', valore: (f, _p, tr) => tr('fino a {v}', { v: spazio(Number(f.file_upload_max_bytes)) }) },
  { etichetta: 'Durata dei QR dinamici', valore: (f, _p, tr) => (typeof f.dynamic_qr_retention_days === 'number' ? tr('{n} mesi', { n: Math.round(f.dynamic_qr_retention_days / 30) }) : tr('Per sempre')) },
  { etichetta: 'Conservazione dei file', valore: (f, _p, tr) => (typeof f.file_retention_days === 'number' ? tr('{n} giorni', { n: f.file_retention_days }) : tr('Per sempre')) },
  { etichetta: 'MP3 e audio', valore: () => true },
  { etichetta: 'Modifica destinazione', valore: () => true },
  { etichetta: 'Menu digitale per ristoranti', valore: (f) => f.menu === true },
  {
    etichetta: 'IdeaLab (raccolta di idee con QR)',
    valore: (f, _p, tr) => {
      const spazi = f.idealab_limit;
      const idee = f.idealab_ideas_per_month;
      return [
        spazi == null ? tr('Spazi illimitati') : spazi === 1 ? tr('1 spazio') : tr('{n} spazi', { n: Number(spazi) }),
        idee == null ? tr('idee illimitate') : tr('{n} idee al mese', { n: Number(idee) }),
        f.idealab_voting === true ? tr('votazioni') : null,
      ]
        .filter(Boolean)
        .join(' · ');
    },
  },
  {
    etichetta: 'DenQr Quiz (quiz con punteggio e classifica)',
    valore: (f, _p, tr) => {
      const quiz = f.quiz_limit;
      const partecipazioni = f.quiz_attempts_per_month;
      return [
        quiz == null ? tr('Quiz illimitati') : quiz === 1 ? tr('1 quiz') : tr('{n} quiz', { n: Number(quiz) }),
        partecipazioni == null ? tr('partecipazioni illimitate') : tr('{n} partecipazioni al mese', { n: formatNumber(Number(partecipazioni)) }),
        f.quiz_full_stats === true ? tr('classifica') : null,
      ]
        .filter(Boolean)
        .join(' · ');
    },
  },
  {
    etichetta: 'DenQr Lost (QR per ritrovare gli oggetti)',
    valore: (f, _p, tr) => {
      const oggetti = f.lost_limit;
      const email = f.lost_emails_per_month;
      return [
        oggetti == null ? tr('Oggetti illimitati') : oggetti === 1 ? tr('1 oggetto') : tr('{n} oggetti', { n: Number(oggetti) }),
        email == null ? tr('notifiche email illimitate') : tr('{n} notifiche email al mese', { n: formatNumber(Number(email)) }),
      ]
        .filter(Boolean)
        .join(' · ');
    },
  },
  {
    etichetta: 'DenQr Vote (votazioni live con risultati in tempo reale)',
    valore: (f, _p, tr) => {
      const votazioni = f.vote_limit;
      const voti = f.vote_votes_per_month;
      return [
        votazioni == null ? tr('Votazioni attive illimitate') : votazioni === 1 ? tr('1 votazione attiva') : tr('{n} votazioni attive', { n: Number(votazioni) }),
        tr('fino a {n} risposte', { n: Number(f.vote_options_limit ?? 15) }),
        voti == null ? tr('voti illimitati') : tr('{n} voti al mese', { n: formatNumber(Number(voti)) }),
        f.vote_fullscreen === true ? tr('schermo intero') : null,
      ]
        .filter(Boolean)
        .join(' · ');
    },
  },
  { etichetta: 'QR personalizzato (logo, colori, cornici)', valore: () => true },
  {
    etichetta: 'Statistiche scansioni',
    valore: (f, _p, tr) =>
      Number(f.analytics_retention_days) <= 30
        ? tr('Base · 30 giorni')
        : tr('Avanzate · {v}', { v: Number(f.analytics_retention_days) >= 365 ? tr('1 anno') : tr('{n} giorni', { n: Number(f.analytics_retention_days) }) }),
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
    valore: (f, _p, tr) => (f.folders !== true ? false : f.folder_limit == null ? tr('Illimitate') : String(f.folder_limit)),
  },
  {
    etichetta: 'Formati di download',
    valore: (f) => (f.download_formats as string[]).map((x) => x.toUpperCase()).join(', '),
  },
  { etichetta: 'Supporto', valore: (_f, p, tr) => (p.priceMonthly === 0 ? tr('Standard') : tr('Prioritario')) },
];

/** Pagina Prezzi: piani reali dal database, checkout reale se autenticati. */
export function PrezziPage() {
  const tr = useT();
  const router = useRouterLingua();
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
      <HeroPrezziB />

      <Section>
        <div id="piani" className="mx-auto max-w-2xl scroll-mt-24 text-center">
          <h2 className="text-display-section text-ink">
            {tr("Scegli il tuo piano")}
          </h2>
          <p className="mt-3 text-body-lg text-ink-muted">
            {tr("Tre piani, nessun costo nascosto. Con il pagamento annuale hai due mesi gratis.")}
          </p>

          {/* --------------------------------------------- mensile / annuale -- */}
          <div
            role="radiogroup"
            aria-label={tr("Periodo di fatturazione")}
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
                  {tr(o.label)}
                  {o.badge && (
                    <span
                      className={cn(
                        'rounded-pill px-2 py-0.5 text-label font-bold',
                        attivo ? 'bg-yellow-500 text-navy-900' : 'bg-yellow-100 text-yellow-600',
                      )}
                    >
                      {tr(o.badge)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <Alert tone="error" className="mx-auto mt-8 max-w-3xl">
            {tr(error)}
          </Alert>
        )}

        {/* ------------------------------------------------------- schede -- */}
        {plans === null ? (
          <ul className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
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
              title={tr("Non riusciamo a caricare i piani")}
              description={tr("Può essere un problema di connessione o un momento di manutenzione. Riprova tra poco.")}
              action={
                <Button
                  variant="outline"
                  size="md"
                  onClick={caricaPiani}
                  iconLeft={<RefreshCw size={15} strokeWidth={2.2} />}
                >
                  {tr("Riprova")}
                </Button>
              }
            />
          </Card>
        ) : (
          <>
          <ul className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch lg:gap-6">
            {plans.map((plan) => {
              const consigliato = plan.code === CONSIGLIATO;
              const attuale = plan.code === currentPlanCode;
              const gratis = plan.priceMonthly === 0;
              const alMese = intervallo === 'year' ? plan.priceYearly / 12 : plan.priceMonthly;
              /* Prezzo al giorno, sul periodo scelto: rende concreto un importo
                 mensile (es. Starter annuale ≈ 0,14 € al giorno). */
              const alGiorno = intervallo === 'year' ? plan.priceYearly / 365 : (plan.priceMonthly * 12) / 365;
              const risparmio = plan.priceMonthly * 12 - plan.priceYearly;
              return (
                /* Su telefono il consigliato viene per primo: è quello da vedere. */
                <li key={plan.id} className={cn('flex', consigliato && 'order-first lg:order-none')}>
                  <article
                    className={cn(
                      'relative flex w-full flex-col rounded-panel p-6 transition-shadow sm:p-8',
                      consigliato
                        ? 'z-10 bg-navy-900 text-white shadow-[0_30px_70px_-28px_rgba(12,27,41,0.65)] ring-2 ring-yellow-500 lg:-my-4 lg:py-11'
                        : 'border border-line-strong bg-surface shadow-[0_14px_36px_-24px_rgba(12,27,41,0.28)]',
                    )}
                  >
                    {consigliato && (
                      <p className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-pill bg-yellow-500 px-3.5 py-1 text-label font-bold whitespace-nowrap text-navy-900 shadow-[0_8px_18px_-8px_rgba(12,27,41,0.5)]">
                        <Sparkles size={13} aria-hidden />
                        {tr("Consigliato")}
                      </p>
                    )}

                    <div className="flex flex-col items-center justify-center gap-2 text-center">
                      <h3 className={cn('font-display-wise text-[34px] leading-none uppercase', consigliato ? 'text-yellow-500' : 'text-ink')}>
                        {tr(plan.name)}
                      </h3>
                      {attuale && (
                        <span className={cn('rounded-pill px-2.5 py-1 text-label font-semibold', consigliato ? 'bg-white/15 text-white' : 'bg-yellow-100 text-ink-deep')}>
                          {tr("Il tuo piano")}
                        </span>
                      )}
                    </div>
                    <p className={cn('mt-2.5 text-body leading-snug lg:min-h-[4.125em]', consigliato ? 'text-white/75' : 'text-ink-muted')}>{tr(plan.description)}</p>

                    <div className="mt-6">
                      <p className="flex items-baseline gap-1.5">
                        <span className={cn('font-display-wise text-[60px] leading-[0.9] tabular-nums', consigliato ? 'text-white' : 'text-ink')}>
                          {gratis ? '€0' : `€${euro(alMese)}`}
                        </span>
                        <span className={cn('text-body font-medium', consigliato ? 'text-white/70' : 'text-ink-muted')}>{tr("/mese")}</span>
                      </p>
                      <p className={cn('mt-2 min-h-5 text-body font-semibold', consigliato ? 'text-yellow-500' : 'text-ink-deep')}>
                        {gratis ? tr("Gratis per iniziare") : tr('circa €{v} al giorno', { v: euro(alGiorno) })}
                      </p>
                      <div className="mt-2 min-h-7">
                        {gratis ? (
                          <p className={cn('text-label', consigliato ? 'text-white/60' : 'text-ink-muted')}>{tr("Senza carta di credito")}</p>
                        ) : intervallo === 'year' ? (
                          <p className="flex flex-wrap items-center gap-2">
                            <span className={cn('rounded-pill px-2.5 py-0.5 text-label font-bold', consigliato ? 'bg-yellow-500 text-navy-900' : 'bg-green-100 text-green-700')}>
                              {tr('Risparmi €{v}', { v: euro(risparmio) })}
                            </span>
                            <span className={cn('text-label', consigliato ? 'text-white/60' : 'text-ink-muted')}>
                              {tr('€{anno} una volta all’anno', { anno: euro(plan.priceYearly) })}
                            </span>
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIntervallo('year')}
                            className={cn('text-left text-label font-semibold underline-offset-2 hover:underline', consigliato ? 'text-yellow-500' : 'text-indigo-500')}
                          >
                            {tr('Con l’annuale risparmi €{v}', { v: euro(risparmio) })}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-6">
                      {attuale ? (
                        <Button variant={consigliato ? 'onDark' : 'outline'} size="lg" fullWidth disabled uppercase={false}>
                          {tr("Piano attuale")}
                        </Button>
                      ) : (
                        <Button
                          variant={consigliato ? 'primary' : gratis ? 'outline' : 'dark'}
                          size="lg"
                          fullWidth
                          uppercase={false}
                          loading={pendingPlan === plan.code}
                          onClick={() => void handleSelect(plan)}
                          iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
                        >
                          {gratis ? tr("Inizia gratis") : tr('Scegli {piano}', { piano: plan.name })}
                        </Button>
                      )}
                      <p className={cn('mt-2.5 text-center text-label', consigliato ? 'text-white/60' : 'text-ink-subtle')}>
                        {gratis ? tr("Nessun pagamento, mai") : tr("Disdici quando vuoi")}
                      </p>
                    </div>

                    <div className={cn('my-7 h-px', consigliato ? 'bg-white/15' : 'bg-line')} />

                    <ul className="space-y-3">
                      {(PUNTI[plan.code] ?? []).map((punto, i) => {
                        const intro = i === 0 && punto.endsWith(':');
                        return intro ? (
                          <li key={punto} className={cn('text-body font-semibold', consigliato ? 'text-white/70' : 'text-ink-muted')}>
                            {tr(punto)}
                          </li>
                        ) : (
                          <li key={punto} className="flex items-start gap-2.5">
                            <span
                              className={cn(
                                'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill',
                                consigliato ? 'bg-yellow-500 text-navy-900' : 'bg-green-100 text-green-700',
                              )}
                              aria-hidden
                            >
                              <Check size={12} strokeWidth={3.2} />
                            </span>
                            <span className={cn('text-body leading-snug', consigliato ? 'text-white' : 'text-ink')}>{tr(punto)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                </li>
              );
            })}
          </ul>

          {/* Garanzie: solo cose vere del prodotto (Free senza carta, disdetta
              dalla fatturazione, pagamenti gestiti da Stripe). */}
          <ul className="mx-auto mt-12 flex max-w-4xl flex-col items-center justify-center gap-x-8 gap-y-3 text-body text-ink-muted sm:flex-row sm:flex-wrap">
            {[
              { icona: CreditCard, testo: 'Free senza carta di credito' },
              { icona: CalendarX, testo: 'Cambi piano o disdici quando vuoi' },
              { icona: ShieldCheck, testo: 'Pagamento sicuro con Stripe' },
            ].map(({ icona: Icona, testo }) => (
              <li key={testo} className="inline-flex items-center gap-2">
                <Icona size={17} strokeWidth={2.1} className="shrink-0 text-ink-deep" aria-hidden />
                {tr(testo)}
              </li>
            ))}
          </ul>
          </>
        )}
      </Section>

      {/* ---------------------------------------------- tabella confronto -- */}
      {plans && plans.length > 0 && (
        <Section title={tr("Confronta i piani")} tone="canvas">
          <div className="mx-auto max-w-5xl overflow-x-auto rounded-panel border border-line bg-surface shadow-card">
            <table className="w-full min-w-[640px] border-collapse text-body">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-5 py-4 text-left text-label font-semibold text-ink-subtle">
                    {tr("Funzione")}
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
                      {tr(p.name)}
                      <span className="mt-0.5 block text-label font-semibold text-ink-muted">
                        {p.priceMonthly === 0 ? tr("Gratis") : tr('€{prezzo}/mese', { prezzo: euro(p.priceMonthly) })}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RIGHE.map((riga) => (
                  <tr key={riga.etichetta} className="border-b border-line last:border-b-0">
                    <th scope="row" className="px-5 py-3.5 text-left font-medium text-ink">
                      {tr(riga.etichetta)}
                    </th>
                    {plans.map((p) => {
                      const v = riga.valore(p.features, p, tr);
                      return (
                        <td
                          key={p.id}
                          className={cn('px-5 py-3.5 text-center', p.code === CONSIGLIATO && 'bg-yellow-100/40')}
                        >
                          {v === true ? (
                            <span className="inline-flex size-6 items-center justify-center rounded-pill bg-green-100 text-green-500">
                              <Check size={14} strokeWidth={3} aria-label={tr("Incluso")} />
                            </span>
                          ) : v === false ? (
                            <span className="inline-flex size-6 items-center justify-center rounded-pill bg-canvas text-ink-subtle">
                              <Minus size={14} strokeWidth={3} aria-label={tr("Non incluso")} />
                            </span>
                          ) : (
                            <span className="font-semibold text-ink">{tr(v)}</span>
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

      <Section title={tr("Domande frequenti sui piani")}>
        <Accordion items={HOME_FAQ} />
      </Section>

      <CtaBand
        title={tr("Hai bisogno di un piano")}
        accent={tr("su misura?")}
        description={tr("Per volumi elevati, più utenti o integrazioni dedicate parla con noi.")}
        cta={{ label: 'Contattaci', to: '/contatti' }}
      />
    </>
  );
}
