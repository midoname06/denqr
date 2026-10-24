'use client';

import { useEffect, useState } from 'react';
import Link from '@/components/i18n/Link';
import { useSearchParams } from 'next/navigation';
import { useRouterLingua } from '@/i18n/useRouterLingua';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/RadioCard';
import { Alert } from '@/components/ui/Alert';
import { Logo } from '@/components/site/Logo';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { conRitorno, paginaDiRitorno, percorsoSicuro } from '@/lib/ritorno';
import { useSession } from '@/hooks/useSession';
import { login, loginTotp } from '@/services/authService';
import { useT, useLingua } from '@/i18n/Traduzioni';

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
  const tr = useT();
  const lingua = useLingua();
  const router = useRouterLingua();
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
      <Card padding="lg" className="text-center text-body text-ink-muted">
        {tr("Sei già connesso, ti stiamo portando alla tua area…")}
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
        <p className="text-label font-semibold text-ink-muted">
          {tr("Accesso al tuo account")}
        </p>
        <h1 className="mt-1.5 text-display-card text-ink">
          {tr("Bentornato")}
        </h1>
        <p className="mt-1.5 text-body leading-relaxed text-ink-muted">
          {tr("Accedi per continuare a gestire i tuoi QR Code.")}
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
          <div className="rounded-input border border-line bg-canvas px-4 py-3 text-body text-ink-muted">
            <p className="font-semibold text-ink">{tr("Verifica in due passaggi")}</p>
            {tr("Inserisci il codice a 6 cifre dell’app di autenticazione, oppure uno dei codici di recupero.")}
          </div>
          <Input
            required
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder={tr("Codice")}
            aria-label={tr("Codice di verifica")}
            value={codice}
            onChange={(e) => setCodice(e.target.value)}
            iconLeft={<Lock size={17} />}
            className="h-12 text-center text-[18px] font-bold tracking-[0.3em] placeholder:text-body placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-muted"
          />
          {error && <Alert tone="error">{tr(error)}</Alert>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            uppercase={false}
            className="mt-1 h-12 text-body-lg font-bold"
            iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
          >
            {tr("Conferma")}
          </Button>
          <button
            type="button"
            onClick={() => {
              setTotpToken(null);
              setCodice('');
              setError(null);
            }}
            className="w-full text-center text-body font-semibold text-ink-muted hover:text-ink"
          >
            {tr("Torna indietro")}
          </button>
        </form>
      ) : (
      <form
        className="mt-7 space-y-3.5"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          setError(null);
          const res = await login({ email, password, lingua });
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
          placeholder={tr("Indirizzo email")}
          aria-label={tr("Indirizzo email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          iconLeft={<Mail size={17} />}
          className="h-12 text-body placeholder:text-ink-muted"
        />
        <Input
          type={mostraPassword ? 'text' : 'password'}
          required
          autoComplete="current-password"
          placeholder={tr("Password")}
          aria-label={tr("Password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          iconLeft={<Lock size={17} />}
          iconRight={
            <button
              type="button"
              onClick={() => setMostraPassword((v) => !v)}
              aria-label={mostraPassword ? tr("Nascondi password") : tr("Mostra password")}
              aria-pressed={mostraPassword}
              className="flex size-8 items-center justify-center rounded-pill text-ink-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:outline-none"
            >
              {mostraPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          }
          className="h-12 text-body placeholder:text-ink-muted"
        />

        <div className="flex items-center justify-between gap-4 pt-0.5">
          <Checkbox checked={remember} onChange={setRemember} label={tr("Ricordami")} tone="yellow" />
          <Link
            href="/password-dimenticata"
            className="text-body font-semibold text-yellow-600 underline-offset-2 hover:underline"
          >
            {tr("Password dimenticata?")}
          </Link>
        </div>

        {error && <Alert tone="error">{tr(error)}</Alert>}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          uppercase={false}
          className="mt-1 h-12 text-body-lg font-bold"
          iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
        >
          {tr("Accedi")}
        </Button>
      </form>
      )}

      {!totpToken && (
      <>
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-label text-ink-muted">{tr("oppure")}</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <GoogleButton next={dopoLogin} />

      {/* Iscrizione ben visibile sotto il modulo, su ogni larghezza. */}
      <div className="mt-6 rounded-[20px] bg-canvas-soft p-4 text-center">
        <p className="text-body font-semibold text-ink">{tr("Non hai ancora un account?")}</p>
        <p className="mt-0.5 text-label text-ink-muted">{tr("Iscriviti gratis: ci metti un minuto.")}</p>
        <ButtonLink to={conRitorno('/registrati', dopoLogin)} variant="outline" size="md" fullWidth className="mt-3" iconRight={<ArrowRight size={16} strokeWidth={2.5} aria-hidden />}>
          {tr("Iscriviti")}
        </ButtonLink>
      </div>
      </>
      )}
    </Card>
  );
}
