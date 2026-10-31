'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Field';
import { useSession } from '@/hooks/useSession';
import { friendlyError } from '@/lib/api';
import { useT } from '@/i18n/Traduzioni';
import { approveAuthorization, getAuthorizeInfo, type AuthorizeInfo } from '@/services/developerService';

/**
 * Schermata di consenso OAuth: "L'app X vuole accedere alla tua
 * organizzazione". Chi non è loggato passa dal login e torna qui con gli
 * stessi parametri.
 */
export function OauthAuthorizePage() {
  return (
    <Suspense fallback={<Caricamento />}>
      <AuthorizeInner />
    </Suspense>
  );
}

function AuthorizeInner() {
  const tr = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { status, me } = useSession({ redirect: false });

  const clientId = params.get('client_id') ?? '';
  const redirectUri = params.get('redirect_uri') ?? '';
  const scope = params.get('scope') ?? undefined;
  const state = params.get('state') ?? undefined;
  const codeChallenge = params.get('code_challenge') ?? undefined;
  const codeChallengeMethod = params.get('code_challenge_method') ?? undefined;

  const [info, setInfo] = useState<AuthorizeInfo | null>(null);
  const [orgId, setOrgId] = useState('');
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    if (!clientId || !redirectUri) {
      setErrore(tr('Richiesta incompleta: mancano client_id o redirect_uri.'));
      return;
    }
    getAuthorizeInfo({ client_id: clientId, redirect_uri: redirectUri, scope })
      .then((r) => {
        setInfo(r);
        setOrgId(r.organizzazioni.find((o) => o.id === me?.organization.id)?.id ?? r.organizzazioni[0]?.id ?? '');
      })
      .catch((err) => setErrore(friendlyError(err, 'Richiesta non valida.')));
  }, [status, clientId, redirectUri, scope, me?.organization.id]);

  function rifiuta() {
    try {
      const url = new URL(redirectUri);
      url.searchParams.set('error', 'access_denied');
      if (state) url.searchParams.set('state', state);
      window.location.assign(url.toString());
    } catch {
      router.replace('/dashboard');
    }
  }

  async function approva() {
    setBusy(true);
    setErrore(null);
    try {
      const { redirect } = await approveAuthorization({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope,
        state,
        code_challenge: codeChallenge,
        code_challenge_method: codeChallengeMethod,
        org_id: orgId,
      });
      window.location.assign(redirect);
    } catch (err) {
      setErrore(friendlyError(err, 'Autorizzazione non riuscita.'));
      setBusy(false);
    }
  }

  const host = (() => {
    try {
      return new URL(redirectUri).host;
    } catch {
      return redirectUri;
    }
  })();

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo tone="light" />
        </div>
        <div className="rounded-panel border border-line bg-surface p-6 shadow-raised md:p-8">
          {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}

          {!info ? (
            !errore && (
              <div className="space-y-3">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            )
          ) : (
            <>
              <h1 className="text-display-card text-ink">
                <span className="text-yellow-600">{info.app.name}</span> {tr('chiede di accedere al tuo account DenQr')}
              </h1>
              {info.app.description && <p className="mt-2 text-body text-ink-muted">{info.app.description}</p>}
              <p className="mt-1 text-label text-ink-subtle">{tr('Dopo l’autorizzazione tornerai su {host}.', { host })}</p>

              <p className="mt-5 text-label font-bold text-ink">{tr('L’app potrà:')}</p>
              <ul className="mt-2 space-y-2">
                {info.scopes.map((s) => (
                  <li key={s.id} className="flex items-start gap-2.5 text-body text-ink">
                    <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-yellow-600" aria-hidden />
                    {tr(s.descrizione)}
                  </li>
                ))}
              </ul>

              {info.organizzazioni.length === 0 ? (
                <Alert tone="error" className="mt-5">
                  {tr('Puoi autorizzare solo organizzazioni di cui sei proprietario o amministratore.')}
                </Alert>
              ) : (
                <div className="mt-5">
                  <Select
                    label={tr("Organizzazione")}
                    value={orgId}
                    onChange={(e) => setOrgId(e.target.value)}
                    options={info.organizzazioni.map((o) => ({ value: o.id, label: o.giaAutorizzata ? tr('{nome} · già autorizzata', { nome: o.name }) : o.name }))}
                  />
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <Button variant="outline" size="lg" rounded="input" uppercase={false} className="flex-1" onClick={rifiuta} disabled={busy}>
                  {tr('Rifiuta')}
                </Button>
                <Button variant="primary" size="lg" rounded="input" uppercase={false} className="flex-1" loading={busy} disabled={!orgId} onClick={() => void approva()}>
                  {tr('Autorizza')}
                </Button>
              </div>

              <p className="mt-5 flex items-start gap-2 text-label leading-snug text-ink-subtle">
                <ShieldCheck size={14} className="mt-px shrink-0 text-green-500" aria-hidden />
                {tr('Puoi revocare l’accesso quando vuoi da Dashboard → API & Webhook → App collegate. L’app non vedrà mai la tua password.')}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Caricamento() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <Skeleton className="h-40 w-full max-w-md" />
    </div>
  );
}
