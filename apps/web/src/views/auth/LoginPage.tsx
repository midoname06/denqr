'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/RadioCard';
import { Alert } from '@/components/ui/Alert';
import { Logo } from '@/components/site/Logo';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { useSession } from '@/hooks/useSession';
import { login } from '@/services/authService';

/** Messaggi per gli errori con cui il callback Google rimanda qui (`?errore=`). */
const ERRORI_GOOGLE: Record<string, string> = {
  google_non_configurato: 'L’accesso con Google non è ancora attivo. Usa email e password.',
  google_rifiutato: 'Hai annullato l’accesso con Google.',
  google_stato: 'La sessione di accesso con Google è scaduta: riprova.',
  google_token: 'Google non ha confermato l’accesso. Riprova tra qualche istante.',
  google_email: 'Il tuo account Google non ha un’email utilizzabile.',
  sospeso: 'Questo account è stato sospeso. Contatta l’assistenza.',
  piani_mancanti: 'Servizio temporaneamente non disponibile. Riprova più tardi.',
};

/** Login — l'autenticazione vera è in `authService` → `apps/api`. */
export function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostraPassword, setMostraPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    const codice = params.get('errore');
    return codice ? (ERRORI_GOOGLE[codice] ?? 'Accesso non riuscito. Riprova.') : null;
  });

  // Se sei già loggato, questa pagina non ha senso: ti manda dove devi stare.
  const { status, me } = useSession({ redirect: false });
  const giaConnesso = status === 'authenticated' && !!me;

  useEffect(() => {
    if (giaConnesso) router.replace(me!.user.isAdmin ? '/admin' : '/dashboard');
  }, [giaConnesso, me, router]);

  if (giaConnesso) {
    return (
      <Card padding="lg" className="text-center text-[13.5px] text-ink-muted">
        Sei già connesso, ti stiamo portando alla tua area…
      </Card>
    );
  }

  return (
    <Card padding="lg" className="shadow-[0_24px_60px_-20px_rgba(12,27,41,0.25)] sm:p-10">
      <div className="hidden lg:block">
        <Logo tone="light" />
      </div>

      <p className="mt-7 text-[11.5px] font-bold tracking-[0.14em] text-ink-muted uppercase lg:mt-9">
        Accesso al tuo account
      </p>
      <h1 className="mt-2 text-[34px] leading-tight font-black tracking-[-0.01em] text-ink">
        Bentornato!
      </h1>
      <p className="mt-2 max-w-[400px] text-[15px] leading-relaxed text-ink-muted">
        Accedi al tuo account DenQr per continuare e gestire i tuoi QR Code.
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
          type="email"
          required
          autoComplete="email"
          placeholder="Indirizzo email"
          aria-label="Indirizzo email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          iconLeft={<Mail size={18} />}
          className="h-14 text-[15px]"
        />
        <Input
          type={mostraPassword ? 'text' : 'password'}
          required
          autoComplete="current-password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          iconLeft={<Lock size={18} />}
          iconRight={
            <button
              type="button"
              onClick={() => setMostraPassword((v) => !v)}
              aria-label={mostraPassword ? 'Nascondi password' : 'Mostra password'}
              className="flex size-8 items-center justify-center rounded-pill text-ink-subtle transition-colors hover:text-ink"
            >
              {mostraPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          className="h-14 text-[15px]"
        />

        <div className="flex items-center justify-between gap-4">
          <Checkbox checked={remember} onChange={setRemember} label="Ricordami" tone="yellow" />
          <Link
            href="/password-dimenticata"
            className="text-[13px] font-semibold text-yellow-600 hover:underline"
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
          uppercase={false}
          className="h-14 text-[16px] font-bold"
          iconRight={<ArrowRight size={18} strokeWidth={2.5} />}
        >
          Accedi
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-[13px] text-ink-subtle">oppure</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <GoogleButton />

      <p className="mt-7 text-center text-[14px] text-ink-muted">
        Non hai ancora un account?{' '}
        <Link
          href="/registrati"
          className="inline-flex items-center gap-1 font-bold text-yellow-600 hover:underline"
        >
          Registrati
          <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
        </Link>
      </p>
    </Card>
  );
}
