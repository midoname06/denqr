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
import { conRitorno, paginaDiRitorno, percorsoSicuro } from '@/lib/ritorno';
import { useSession } from '@/hooks/useSession';
import { login, loginTotp } from '@/services/authService';

/** Messaggi per gli errori con cui il callback Google rimanda qui (`?errore=`). */
const ERRORI_GOOGLE: Record<string, string> = {
  google_non_configurato: 'L’accesso con Google non è ancora attivo. Usa email e password.',
  google_rifiutato: 'Hai annullato l’accesso con Google.',
  google_stato: 'La sessione di accesso con Google è scaduta: riprova.',
  google_token: 'Google non ha confermato l’accesso. Riprova tra qualche istante.',
  google_email: 'Il tuo account Google non ha un’email utilizzabile.',
  sospeso: 'Questo account è stato sospeso. Contatta l’assistenza.',
  piani_mancanti: 'Servizio temporaneamente non disponibile. Riprova più tardi.',
  registrazioni_chiuse: 'Le registrazioni sono momentaneamente chiuse. Riprova più tardi.',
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
  /* Secondo passo: token di attesa dal primo login (o da Google via `?totp=`). */
  const [totpToken, setTotpToken] = useState<string | null>(() => params.get('totp'));
  const [codice, setCodice] = useState('');
  const [error, setError] = useState<string | null>(() => {
    const codice = params.get('errore');
    return codice ? (ERRORI_GOOGLE[codice] ?? 'Accesso non riuscito. Riprova.') : null;
  });

  // Dove andare dopo il login: solo percorsi interni, mai URL esterni.
  // `?next=` vince; altrimenti l'ultima pagina pubblica visitata ("torna dove eri").
  const nextParam = percorsoSicuro(params.get('next'));
  const [dopoLogin, setDopoLogin] = useState<string | null>(nextParam);
  useEffect(() => {
    if (!nextParam) setDopoLogin(paginaDiRitorno());
  }, [nextParam]);

  // Se sei già loggato, questa pagina non ha senso: ti manda dove devi stare.
  const { status, me } = useSession({ redirect: false });
  const giaConnesso = status === 'authenticated' && !!me;

  useEffect(() => {
    if (giaConnesso) router.replace(dopoLogin ?? (me!.user.isAdmin ? '/admin' : '/dashboard'));
  }, [giaConnesso, me, router, dopoLogin]);

  if (giaConnesso) {
    return (
      <Card padding="lg" className="text-center text-[13.5px] text-ink-muted">
        Sei già connesso, ti stiamo portando alla tua area…
      </Card>
    );
  }

  return (
    <Card
      padding="none"
      className="border-line p-7 shadow-[0_10px_40px_-18px_rgba(12,27,41,0.18)] sm:p-9"
    >
      <div className="hidden lg:block">
        <Logo tone="light" size="sm" />
      </div>

      <div className="lg:mt-7">
        <p className="text-[11px] font-bold tracking-[0.1em] text-ink-muted uppercase">
          Accesso al tuo account
        </p>
        <h1 className="mt-1.5 text-[30px] leading-tight font-black tracking-[-0.01em] text-ink">
          Bentornato
        </h1>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">
          Accedi per continuare a gestire i tuoi QR Code.
        </p>
      </div>

      {totpToken ? (
        <form
          className="mt-7 space-y-3.5"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError(null);
            const res = await loginTotp({ token: totpToken, code: codice });
            setLoading(false);
            if (!res.ok) {
              setError(res.message);
              if (/scaduta|ripeti/i.test(res.message)) setTotpToken(null);
              return;
            }
            router.push(dopoLogin ?? '/dashboard');
          }}
        >
          <div className="rounded-input border border-line bg-canvas px-4 py-3 text-[13px] text-ink-muted">
            <p className="font-semibold text-ink">Verifica in due passaggi</p>
            Inserisci il codice a 6 cifre dell’app di autenticazione, oppure uno dei codici di recupero.
          </div>
          <Input
            required
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Codice"
            aria-label="Codice di verifica"
            value={codice}
            onChange={(e) => setCodice(e.target.value)}
            iconLeft={<Lock size={17} />}
            className="h-12 text-center text-[18px] font-bold tracking-[0.3em] placeholder:text-[14.5px] placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-muted"
          />
          {error && <Alert tone="error">{error}</Alert>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            uppercase={false}
            className="mt-1 h-12 text-[15px] font-bold"
            iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
          >
            Conferma
          </Button>
          <button
            type="button"
            onClick={() => {
              setTotpToken(null);
              setCodice('');
              setError(null);
            }}
            className="w-full text-center text-[13px] font-semibold text-ink-muted hover:text-ink"
          >
            Torna indietro
          </button>
        </form>
      ) : (
      <form
        className="mt-7 space-y-3.5"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          setError(null);
          const res = await login({ email, password });
          setLoading(false);
          if (!res.ok) setError(res.message);
          else if ('totpRequired' in res) setTotpToken(res.token);
          else router.push(dopoLogin ?? '/dashboard');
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
          iconLeft={<Mail size={17} />}
          className="h-12 text-[14.5px] placeholder:text-ink-muted"
        />
        <Input
          type={mostraPassword ? 'text' : 'password'}
          required
          autoComplete="current-password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          iconLeft={<Lock size={17} />}
          iconRight={
            <button
              type="button"
              onClick={() => setMostraPassword((v) => !v)}
              aria-label={mostraPassword ? 'Nascondi password' : 'Mostra password'}
              aria-pressed={mostraPassword}
              className="flex size-8 items-center justify-center rounded-pill text-ink-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:outline-none"
            >
              {mostraPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          }
          className="h-12 text-[14.5px] placeholder:text-ink-muted"
        />

        <div className="flex items-center justify-between gap-4 pt-0.5">
          <Checkbox checked={remember} onChange={setRemember} label="Ricordami" tone="yellow" />
          <Link
            href="/password-dimenticata"
            className="text-[13px] font-semibold text-yellow-600 underline-offset-2 hover:underline"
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
          className="mt-1 h-12 text-[15px] font-bold"
          iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
        >
          Accedi
        </Button>
      </form>
      )}

      {!totpToken && (
      <>
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-[12.5px] text-ink-muted">oppure</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <GoogleButton next={dopoLogin} />

      {/* Sotto `lg` il link "Registrati" in alto è nascosto: sta qui. */}
      <p className="mt-6 text-center text-[13.5px] text-ink-muted lg:hidden">
        Non hai ancora un account?{' '}
        <Link
          href={conRitorno('/registrati', dopoLogin)}
          className="inline-flex items-center gap-1 font-bold text-yellow-600 underline-offset-2 hover:underline"
        >
          Registrati
          <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
        </Link>
      </p>
      </>
      )}
    </Card>
  );
}
