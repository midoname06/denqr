'use client';

import { useState } from 'react';
import { Check, Copy, ShieldCheck, ShieldOff } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useSession } from '@/hooks/useSession';
import { friendlyError } from '@/lib/api';
import { changePassword, totpConfirm, totpDisable, totpSetup } from '@/services/authService';
import { useT } from '@/i18n/Traduzioni';

/** Impostazioni → Sicurezza: cambio password e verifica in due passaggi. */
export function SicurezzaTab() {
  const tr = useT();
  const { me, refresh } = useSession({ redirect: false });
  const totpAttivo = me?.user.totpEnabled ?? false;
  const haPassword = me?.user.hasPassword ?? true;

  return (
    <div className="max-w-3xl space-y-4">
      {haPassword && <CardPassword />}
      <Card padding="lg">
        <CardHeader
          title={tr("Verifica in due passaggi")}
          subtitle={tr("Oltre alla password, un codice dall'app di autenticazione (Google Authenticator, 1Password, Authy…). Consigliata a tutto lo staff.")}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {totpAttivo ? (
              <ShieldCheck size={20} className="text-green-500" aria-hidden />
            ) : (
              <ShieldOff size={20} className="text-ink-subtle" aria-hidden />
            )}
            <span className="text-body font-semibold text-ink">
              {totpAttivo ? tr("Attiva") : tr("Non attiva")}
            </span>
            {totpAttivo && <Badge tone="green">{tr("Protetto")}</Badge>}
          </div>
          {totpAttivo ? (
            <DisattivaTotp haPassword={haPassword} onDone={() => void refresh()} />
          ) : (
            <AttivaTotp onDone={() => void refresh()} />
          )}
        </div>
      </Card>
    </div>
  );
}

function CardPassword() {
  const tr = useT();
  const [attuale, setAttuale] = useState('');
  const [nuova, setNuova] = useState('');
  const [conferma, setConferma] = useState('');
  const [errore, setErrore] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <Card padding="lg">
      <CardHeader title={tr("Password")} />
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {ok && <Alert tone="success" className="mb-4">{tr("Password aggiornata.")}</Alert>}
      <form
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setErrore(null);
          setOk(false);
          if (nuova !== conferma) {
            setErrore('Le due password non coincidono.');
            return;
          }
          setBusy(true);
          try {
            await changePassword({ currentPassword: attuale, newPassword: nuova });
            setOk(true);
            setAttuale('');
            setNuova('');
            setConferma('');
          } catch (err) {
            setErrore(friendlyError(err, 'Cambio password non riuscito.'));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Input containerClassName="sm:col-span-2" label={tr("Password attuale")} type="password" autoComplete="current-password" value={attuale} onChange={(e) => setAttuale(e.target.value)} required />
        <Input label={tr("Nuova password")} type="password" autoComplete="new-password" value={nuova} onChange={(e) => setNuova(e.target.value)} required minLength={8} />
        <Input label={tr("Conferma password")} type="password" autoComplete="new-password" value={conferma} onChange={(e) => setConferma(e.target.value)} required />
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary" size="md" loading={busy}>
            {tr("Aggiorna password")}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function AttivaTotp({ onDone }: { onDone: () => void }) {
  const tr = useT();
  const [aperto, setAperto] = useState(false);
  const [setup, setSetup] = useState<{ secret: string; qrSvg: string } | null>(null);
  const [codice, setCodice] = useState('');
  const [recupero, setRecupero] = useState<string[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiato, setCopiato] = useState(false);

  async function apri() {
    setAperto(true);
    setErrore(null);
    setRecupero(null);
    setCodice('');
    try {
      setSetup(await totpSetup());
    } catch (err) {
      setErrore(friendlyError(err, 'Impossibile avviare la configurazione.'));
    }
  }

  async function conferma() {
    setBusy(true);
    setErrore(null);
    try {
      const r = await totpConfirm(codice);
      setRecupero(r.recoveryCodes);
      onDone();
    } catch (err) {
      setErrore(friendlyError(err, 'Codice non valido.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => void apri()}>
        {tr("Attiva")}
      </Button>
      <Modal
        open={aperto}
        onClose={() => setAperto(false)}
        title={recupero ? tr("Codici di recupero") : tr("Attiva la verifica in due passaggi")}
        description={
          recupero
            ? tr("Conservali in un posto sicuro: se perdi il telefono sono l’unico modo per entrare. Ognuno vale una volta sola.")
            : tr("Inquadra il codice con la tua app di autenticazione, poi inserisci il codice a 6 cifre che ti mostra.")
        }
        footer={
          recupero ? (
            <Button variant="primary" onClick={() => setAperto(false)}>
              {tr("Ho salvato i codici")}
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => setAperto(false)}>{tr("Annulla")}</Button>
              <Button variant="primary" loading={busy} disabled={codice.trim().length < 6 || !setup} onClick={() => void conferma()}>
                {tr("Conferma")}
              </Button>
            </>
          )
        }
      >
        {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
        {recupero ? (
          <div>
            <ul className="grid grid-cols-2 gap-2 rounded-input border border-line bg-canvas p-4 font-mono text-body font-semibold text-ink">
              {recupero.map((c) => (
                <li key={c}>{tr(c)}</li>
              ))}
            </ul>
            <Button
              variant="outline"
              size="sm"
              uppercase={false}
              className="mt-3"
              iconLeft={copiato ? <Check size={13} /> : <Copy size={13} />}
              onClick={() => {
                void navigator.clipboard.writeText(recupero.join('\n')).then(() => {
                  setCopiato(true);
                  setTimeout(() => setCopiato(false), 1500);
                });
              }}
            >
              {copiato ? tr("Copiati") : tr("Copia tutti")}
            </Button>
          </div>
        ) : setup ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[180px_1fr] sm:items-start">
            <div
              className="rounded-card border border-line bg-white p-2 [&>svg]:h-auto [&>svg]:w-full"
              // SVG generato dal nostro renderer, non contenuto arbitrario.
              dangerouslySetInnerHTML={{ __html: setup.qrSvg }}
            />
            <div className="space-y-3">
              <p className="text-label text-ink-muted">
                {tr("Non riesci a inquadrare? Inserisci questa chiave a mano nell’app:")}
              </p>
              <code className="block rounded-input border border-line bg-canvas px-3 py-2 font-mono text-label tracking-[0.08em] break-all text-ink">
                {setup.secret}
              </code>
              <Input
                label={tr("Codice a 6 cifre")}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={codice}
                onChange={(e) => setCodice(e.target.value)}
                placeholder="123456"
                maxLength={8}
              />
            </div>
          </div>
        ) : (
          <p className="text-body text-ink-muted">{tr("Preparazione in corso…")}</p>
        )}
      </Modal>
    </>
  );
}

function DisattivaTotp({ haPassword, onDone }: { haPassword: boolean; onDone: () => void }) {
  const tr = useT();
  const [aperto, setAperto] = useState(false);
  const [password, setPassword] = useState('');
  const [codice, setCodice] = useState('');
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function disattiva() {
    setBusy(true);
    setErrore(null);
    try {
      await totpDisable({ password: haPassword ? password : '-', code: codice });
      setAperto(false);
      onDone();
    } catch (err) {
      setErrore(friendlyError(err, 'Disattivazione non riuscita.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" uppercase={false} onClick={() => setAperto(true)}>
        {tr("Disattiva")}
      </Button>
      <Modal
        open={aperto}
        onClose={() => setAperto(false)}
        title={tr("Disattivare la verifica in due passaggi?")}
        description={tr("Per sicurezza servono la password e un codice valido (anche di recupero).")}
        footer={
          <>
            <Button variant="outline" onClick={() => setAperto(false)}>{tr("Annulla")}</Button>
            <Button variant="dark" loading={busy} disabled={codice.trim().length < 6 || (haPassword && !password)} onClick={() => void disattiva()}>
              {tr("Disattiva")}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {errore && <Alert tone="error">{tr(errore)}</Alert>}
          {haPassword && (
            <Input label={tr("Password")} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          )}
          <Input label={tr("Codice")} inputMode="numeric" autoComplete="one-time-code" value={codice} onChange={(e) => setCodice(e.target.value)} placeholder={tr("123456 o xxxx-xxxx")} />
        </div>
      </Modal>
    </>
  );
}
