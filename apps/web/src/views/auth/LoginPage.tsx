'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/RadioCard';
import { Alert } from '@/components/ui/Alert';
import { login } from '@/services/authService';

/** Login — FASE 1: autenticazione simulata da `authService` (nessun backend). */
export function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Card padding="lg">
      <h1 className="text-[24px] font-extrabold text-ink">Bentornato</h1>
      <p className="mt-2 text-[13.5px] text-ink-muted">
        Accedi per gestire i tuoi QR Code e le tue statistiche.
      </p>

      <form
        className="mt-7 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          setError(null);
          const res = await login({ email, password });
          setLoading(false);
          if (res.ok) router.push('/dashboard');
          else setError(res.message);
        }}
      >
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="nome@esempio.it"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-between gap-4">
          <Checkbox checked={remember} onChange={setRemember} label="Ricordami" />
          <Link
            href="/password-dimenticata"
            className="text-[12.5px] font-semibold text-indigo-500 hover:underline"
          >
            Password dimenticata?
          </Link>
        </div>

        {error && <Alert tone="error">{error}</Alert>}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
        >
          Accedi
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        Non hai un account?{' '}
        <Link href="/registrati" className="font-semibold text-indigo-500 hover:underline">
          Registrati gratis
        </Link>
      </p>
    </Card>
  );
}
