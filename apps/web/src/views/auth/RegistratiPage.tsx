'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/RadioCard';
import { Alert } from '@/components/ui/Alert';
import { register } from '@/services/authService';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { conRitorno, paginaDiRitorno, percorsoSicuro } from '@/lib/ritorno';

/** Registrazione — FASE 1: nessun account reale, solo simulazione UI. */
export function RegistratiPage() {
  const router = useRouter();
  const params = useSearchParams();
  // Dopo la registrazione si torna dove si era (es. il generatore), non in dashboard.
  const nextParam = percorsoSicuro(params.get('next'));
  const [dopo, setDopo] = useState<string | null>(nextParam);
  useEffect(() => {
    if (!nextParam) setDopo(paginaDiRitorno());
  }, [nextParam]);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <Card padding="lg">
      <h1 className="text-[24px] font-extrabold text-ink">Crea il tuo account</h1>
      <p className="mt-2 text-[13.5px] text-ink-muted">
        Gratis per sempre sui QR Code statici. Nessuna carta richiesta.
      </p>

      <form
        className="mt-7 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!accepted) {
            setError('Devi accettare i Termini di servizio per continuare.');
            return;
          }
          setLoading(true);
          setError(null);
          const res = await register(form);
          setLoading(false);
          if (res.ok) router.push(dopo ?? '/dashboard');
          else setError(res.message);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nome"
            required
            placeholder="Mario"
            value={form.firstName}
            onChange={(e) => set('firstName')(e.target.value)}
          />
          <Input
            label="Cognome"
            required
            placeholder="Rossi"
            value={form.lastName}
            onChange={(e) => set('lastName')(e.target.value)}
          />
        </div>
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="nome@esempio.it"
          value={form.email}
          onChange={(e) => set('email')(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Almeno 8 caratteri"
          hint="Usa almeno 8 caratteri, con una maiuscola e un numero."
          value={form.password}
          onChange={(e) => set('password')(e.target.value)}
        />

        <Checkbox
          checked={accepted}
          onChange={setAccepted}
          label={
            <>
              Accetto i{' '}
              <Link href="/termini" className="font-semibold text-indigo-500 hover:underline">
                Termini di servizio
              </Link>{' '}
              e la{' '}
              <Link href="/privacy" className="font-semibold text-indigo-500 hover:underline">
                Privacy Policy
              </Link>
              .
            </>
          }
        />

        {error && <Alert tone="error">{error}</Alert>}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
        >
          Registrati
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-[12.5px] text-ink-muted">oppure</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <GoogleButton label="Registrati con Google" next={dopo} />

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        Hai già un account?{' '}
        <Link href={conRitorno('/login', dopo)} className="font-semibold text-indigo-500 hover:underline">
          Accedi
        </Link>
      </p>
    </Card>
  );
}
