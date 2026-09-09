'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { resetPassword } from '@/services/authService';

/** Imposta una nuova password a partire dal token ricevuto via email. */
export function ResetPasswordPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <Card padding="lg" className="text-center">
        <h1 className="text-[22px] font-extrabold text-ink">Link non valido</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Manca il token di reset. Richiedi un nuovo link dalla pagina di accesso.
        </p>
        <ButtonLink to="/password-dimenticata" variant="primary" size="lg" fullWidth className="mt-6">
          Richiedi un nuovo link
        </ButtonLink>
      </Card>
    );
  }

  if (done) {
    return (
      <Card padding="lg" className="text-center">
        <CheckCircle2 size={40} className="mx-auto text-green-500" strokeWidth={2} />
        <h1 className="mt-4 text-[22px] font-extrabold text-ink">Password aggiornata</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Sei stato disconnesso da tutti i dispositivi per sicurezza. Accedi con la nuova
          password.
        </p>
        <ButtonLink to="/login" variant="primary" size="lg" fullWidth className="mt-6">
          Vai al login
        </ButtonLink>
      </Card>
    );
  }

  return (
    <Card padding="lg">
      <h1 className="text-[24px] font-extrabold text-ink">Nuova password</h1>
      <p className="mt-2 text-[13.5px] text-ink-muted">Scegli una nuova password per il tuo account.</p>

      <form
        className="mt-7 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          setError(null);
          const res = await resetPassword(token, password);
          setLoading(false);
          if (res.ok) {
            setDone(true);
            router.prefetch('/login');
          } else {
            setError(res.message);
          }
        }}
      >
        <Input
          label="Nuova password"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Almeno 8 caratteri"
          hint="Usa almeno 8 caratteri, con una maiuscola e un numero."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
          Salva la nuova password
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
          Torna al login
        </Link>
      </p>
    </Card>
  );
}
