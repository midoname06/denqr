'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/i18n/Link';
import { useSearchParams } from 'next/navigation';
import { useRouterLingua } from '@/i18n/useRouterLingua';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { verifyEmail } from '@/services/authService';
import { paginaDiRitorno } from '@/lib/ritorno';
import { useT } from '@/i18n/Traduzioni';

/** Verifica l'indirizzo email dal link ricevuto via email dopo la registrazione. */
export function VerificaEmailPage() {
  const tr = useT();
  const params = useSearchParams();
  const router = useRouterLingua();
  const token = params.get('token');
  // Dopo la conferma si torna dove si era (es. il generatore), non in dashboard.
  const [dopo, setDopo] = useState('/dashboard');
  useEffect(() => {
    setDopo(paginaDiRitorno() ?? '/dashboard');
  }, []);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState<string | null>(null);
  // Il token è monouso: in dev React StrictMode monta l'effetto due volte, e
  // una seconda chiamata reale fallirebbe (token già consumato) sovrascrivendo
  // lo stato di successo. Un guard per-token evita la doppia richiesta.
  const requestedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState('error');
      setMessage('Link di verifica mancante o incompleto.');
      return;
    }
    if (requestedFor.current === token) return;
    requestedFor.current = token;
    let active = true;
    verifyEmail(token).then((res) => {
      if (!active) return;
      if (res.ok) {
        setState('ok');
        setTimeout(() => router.replace(paginaDiRitorno() ?? '/dashboard'), 2500);
      } else {
        setState('error');
        setMessage(res.message);
      }
    });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <Card padding="lg" className="text-center">
      {state === 'loading' && (
        <div className="space-y-4 py-4">
          <Skeleton className="mx-auto h-10 w-10 rounded-full" />
          <p className="text-body text-ink-muted">{tr("Verifica dell’indirizzo email in corso…")}</p>
        </div>
      )}

      {state === 'ok' && (
        <div className="py-2">
          <CheckCircle2 size={40} className="mx-auto text-green-500" strokeWidth={2} />
          <h1 className="mt-4 text-display-card text-ink">{tr("Email verificata")}</h1>
          <p className="mt-2 text-body text-ink-muted">
            {tr("Il tuo indirizzo è stato confermato. Ora puoi creare anche QR Code dinamici. Ti riportiamo dove eri tra un istante…")}
          </p>
          <ButtonLink to={dopo} variant="primary" size="lg" fullWidth className="mt-6">
            {dopo === '/dashboard' ? tr("Vai alla dashboard") : tr("Continua")}
          </ButtonLink>
        </div>
      )}

      {state === 'error' && (
        <div className="py-2">
          <XCircle size={40} className="mx-auto text-red-500" strokeWidth={2} />
          <h1 className="mt-4 text-display-card text-ink">{tr("Verifica non riuscita")}</h1>
          {message && (
            <Alert tone="error" className="mt-4 text-left">
              {tr(message)}
            </Alert>
          )}
          <p className="mt-4 text-body text-ink-muted">
            {tr("Puoi richiedere un nuovo link dalla dashboard, sezione Impostazioni, oppure")}{' '}
            <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
              {tr("accedi")}
            </Link>{' '}
            {tr("di nuovo.")}
          </p>
        </div>
      )}
    </Card>
  );
}
