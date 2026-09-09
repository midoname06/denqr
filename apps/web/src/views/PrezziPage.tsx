'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Hero } from '@/components/site/Hero';
import { CtaBand, Section } from '@/components/site/Sections';
import { HeroArt } from '@/components/site/HeroArt';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Accordion } from '@/components/ui/Accordion';
import { Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { useSession } from '@/hooks/useSession';
import { getPublicPlans, startCheckout, type ApiPlan } from '@/services/billingService';
import { friendlyError } from '@/lib/api';
import { HOME_FAQ } from '@/mock/pageContent';
import { cn } from '@/utils/cn';

/**
 * Elenco puntato marketing per piano: `features` dell'API è un contratto
 * tecnico (limiti ed entitlement), non testo — le due cose restano separate
 * di proposito, come da entitlement service.
 */
const PLAN_COPY: Record<string, string[]> = {
  free: [
    'QR Code statici illimitati',
    '3 QR dinamici, 500 scansioni l’uno',
    'Download PNG e SVG',
    'Analytics di base',
  ],
  starter: [
    'Tutto del piano Free',
    '20 QR Code dinamici',
    'Scansioni illimitate',
    'Cartelle e template',
    'Download anche in PDF',
  ],
  pro: [
    '150 QR Code dinamici',
    'Bulk QR e API',
    'Password e scadenza',
    'Smart URL e parametri UTM',
    'Avvisi di scansione',
  ],
  business: [
    '750 QR Code dinamici',
    'Team fino a 10 persone',
    'Dominio personalizzato',
    'Geofencing e integrazioni',
    'Supporto prioritario',
  ],
  enterprise: [
    'Limiti su misura',
    'SSO e permessi avanzati',
    'SLA dedicato',
    'Assistenza dedicata',
  ],
};

/** Pagina Prezzi — piani reali dal database, checkout reale se autenticati. */
export function PrezziPage() {
  const router = useRouter();
  const { status, me } = useSession({ redirect: false });
  const [plans, setPlans] = useState<ApiPlan[] | null>(null);
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPublicPlans()
      .then((res) => setPlans(res.plans))
      .catch(() => setPlans([]));
  }, []);

  const currentPlanCode = me?.entitlements.planCode;

  async function handleSelect(plan: ApiPlan) {
    setError(null);

    if (status !== 'authenticated') {
      router.push('/registrati');
      return;
    }
    if (plan.code === currentPlanCode) return;

    setPendingPlan(plan.code);
    try {
      const { url } = await startCheckout({ planCode: plan.code });
      window.location.href = url;
    } catch (err) {
      setError(friendlyError(err, 'Impossibile avviare il cambio piano.'));
      setPendingPlan(null);
    }
  }

  return (
    <>
      <Hero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Prezzi' }]}
        title="PREZZI"
        titleAccent="SEMPLICI E CHIARI"
        subtitle="Inizia gratis, passa a Pro quando ti serve tracciare. Nessun costo nascosto, disdici quando vuoi."
        cta={{ label: 'Inizia gratuitamente', to: '/registrati' }}
        compact
        visual={
          <HeroArt
            name="personalizza"
            size="md"
            alt="Pannello di personalizzazione di un QR Code"
          />
        }
      />

      <Section>
        {error && (
          <Alert tone="error" className="mb-5">
            {error}
          </Alert>
        )}

        {plans === null ? (
          <ul className="grid gap-5 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="h-96 w-full rounded-card" />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-5 lg:grid-cols-3">
            {plans
              .filter((p) => p.isPublic)
              .map((plan) => {
                const highlighted = plan.code === 'pro';
                const isCurrent = plan.code === currentPlanCode;
                return (
                  <li key={plan.id}>
                    <Card
                      padding="lg"
                      className={cn(
                        'flex h-full flex-col',
                        highlighted && 'border-yellow-500 shadow-raised',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-[18px] font-extrabold text-ink">{plan.name}</h2>
                        {highlighted && (
                          <Badge tone="yellow" uppercase>
                            Più scelto
                          </Badge>
                        )}
                        {isCurrent && (
                          <Badge tone="green" uppercase>
                            Piano attuale
                          </Badge>
                        )}
                      </div>

                      <p className="mt-4 flex items-baseline gap-1.5">
                        <span className="text-[40px] leading-none font-black text-ink">
                          €{plan.priceMonthly / 100}
                        </span>
                        <span className="text-[13px] text-ink-muted">al mese</span>
                      </p>

                      <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
                        {plan.description}
                      </p>

                      <ul className="mt-6 space-y-2.5">
                        {(PLAN_COPY[plan.code] ?? []).map((f) => (
                          <li key={f} className="flex items-start gap-2.5">
                            <Check
                              size={15}
                              strokeWidth={3}
                              className="mt-0.5 shrink-0 text-green-500"
                              aria-hidden
                            />
                            <span className="text-[13px] text-ink">{f}</span>
                          </li>
                        ))}
                      </ul>

                      {isCurrent ? (
                        <Button variant="outline" size="md" fullWidth disabled className="mt-auto pt-0">
                          Piano attuale
                        </Button>
                      ) : (
                        <Button
                          variant={highlighted ? 'primary' : 'outline'}
                          size="md"
                          fullWidth
                          loading={pendingPlan === plan.code}
                          onClick={() => void handleSelect(plan)}
                          className="mt-auto pt-0"
                        >
                          {plan.priceMonthly === 0 ? 'Inizia gratis' : `Scegli ${plan.name}`}
                        </Button>
                      )}
                    </Card>
                  </li>
                );
              })}
          </ul>
        )}
      </Section>

      <Section title="Domande frequenti sui piani" tone="canvas">
        <Accordion items={HOME_FAQ} />
      </Section>

      <CtaBand
        title="Hai bisogno di un piano"
        accent="su misura?"
        description="Parla con il nostro team per volumi elevati, più utenti e integrazioni dedicate."
        cta={{ label: 'Contattaci', to: '/contatti' }}
      />
    </>
  );
}
