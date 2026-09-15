'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { verifyEmail } from '@/services/authService';
import { paginaDiRitorno } from '@/lib/ritorno';

/** Verifica l'indirizzo email dal link ricevuto via email dopo la registrazione. */
export function VerificaEmailPage() {
  const params = useSearchParams();
  const router = useRouter();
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
          <p className="text-[13.5px] text-ink-muted">Verifica dell’indirizzo email in corso…</p>
        </div>
      )}

      {state === 'ok' && (
        <div className="py-2">
          <CheckCircle2 size={40} className="mx-auto text-green-500" strokeWidth={2} />
          <h1 className="mt-4 text-[22px] font-extrabold text-ink">Email verificata</h1>
          <p className="mt-2 text-[13.5px] text-ink-muted">
            Il tuo indirizzo è stato confermato. Ora puoi creare anche QR Code dinamici. Ti riportiamo dove eri tra un
            istante…
          </p>
          <ButtonLink to={dopo} variant="primary" size="lg" fullWidth className="mt-6">
            {dopo === '/dashboard' ? 'Vai alla dashboard' : 'Continua'}
          </ButtonLink>
        </div>
      )}

      {state === 'error' && (
        <div className="py-2">
          <XCircle size={40} className="mx-auto text-red-500" strokeWidth={2} />
          <h1 className="mt-4 text-[22px] font-extrabold text-ink">Verifica non riuscita</h1>
          {message && (
            <Alert tone="error" className="mt-4 text-left">
              {message}
            </Alert>
          )}
          <p className="mt-4 text-[13px] text-ink-muted">
            Puoi richiedere un nuovo link dalla dashboard, sezione Impostazioni, oppure{' '}
            <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
              accedi
            </Link>{' '}
            di nuovo.
          </p>
        </div>
      )}
    </Card>
  );
}
