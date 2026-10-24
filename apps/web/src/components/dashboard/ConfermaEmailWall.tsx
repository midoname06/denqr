'use client';

import { linguaRicordata, percorsoInLingua } from '@/i18n/lingue';
import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { LogoTessera } from '@/components/site/Logo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { logout, resendVerification } from '@/services/authService';
import { useT } from '@/i18n/Traduzioni';

/**
 * Muro di verifica email: sostituisce l'intera dashboard finché l'utente non
 * conferma l'indirizzo dal link ricevuto via email. Nessuna funzione dell'app
 * è raggiungibile prima (anche l'API blocca le rotte lato server).
 */
export function ConfermaEmailWall({
  email,
  onRicontrolla,
}: {
  email: string;
  onRicontrolla: () => Promise<unknown>;
}) {
  const tr = useT();
  const [invio, setInvio] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');
  const [controllo, setControllo] = useState(false);

  async function reinvia() {
    setInvio('loading');
    const res = await resendVerification();
    setInvio(res.ok ? 'sent' : 'error');
  }

  async function ricontrolla() {
    setControllo(true);
    await onRicontrolla();
    setControllo(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <Card padding="lg" className="w-full max-w-[460px] text-center">
        <LogoTessera size={40} className="mx-auto" />

        <div className="mx-auto mt-6 flex size-12 items-center justify-center rounded-pill bg-yellow-100 text-yellow-600">
          <MailCheck size={22} strokeWidth={2} />
        </div>

        <h1 className="mt-4 text-display-card text-ink">{tr("Conferma il tuo indirizzo email")}</h1>
        <p className="mt-2 text-body leading-relaxed text-ink-muted">
          {tr("Abbiamo inviato un link di conferma a")}{' '}<b className="text-ink">{email}</b>{tr(". Aprilo per attivare il tuo account: fino ad allora non è possibile creare QR Code o accedere alla dashboard.")}
        </p>

        {invio === 'sent' && (
          <Alert tone="success" className="mt-5 text-left">
            {tr("Email inviata di nuovo. Controlla anche la cartella spam.")}
          </Alert>
        )}
        {invio === 'error' && (
          <Alert tone="error" className="mt-5 text-left">
            {tr("Non siamo riusciti a reinviare l’email. Riprova tra poco.")}
          </Alert>
        )}

        <div className="mt-6 space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={controllo}
            onClick={ricontrolla}
          >
            {tr("Ho confermato, continua")}
          </Button>
          <Button
            variant="outline"
            size="lg"
            fullWidth
            loading={invio === 'loading'}
            onClick={reinvia}
          >
            {tr("Reinvia l’email di conferma")}
          </Button>
        </div>

        <button
          type="button"
          onClick={() => {
            void logout().then(() => {
              window.location.href = percorsoInLingua('/login', linguaRicordata());
            });
          }}
          className="mt-5 text-label font-semibold text-ink-muted hover:text-ink hover:underline"
        >
          {tr("Esci")}
        </button>
      </Card>
    </div>
  );
}
