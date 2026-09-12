'use client';

import { useEffect, useState } from 'react';
import { Construction, QrCode, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/EmptyState';
import {
  getAdminManutenzione,
  setAdminManutenzione,
  type StatoManutenzione,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime } from '@/utils/format';
import { EVENTO_STATO } from '@/components/site/ManutenzioneGate';

/**
 * Interruttore della modalità manutenzione. Ferma sito e dashboard per i
 * clienti; i QR su qr.denqr.com e i pagamenti Stripe continuano da soli.
 */
export function AdminManutenzionePage() {
  const [stato, setStato] = useState<StatoManutenzione | null>(null);
  const [messaggio, setMessaggio] = useState('');
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [conferma, setConferma] = useState(false);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    let attivo = true;
    getAdminManutenzione()
      .then((res) => {
        if (!attivo) return;
        setStato(res);
        setMessaggio(res.messaggio);
      })
      .catch((err) => attivo && setErrore(friendlyError(err, 'Impossibile leggere lo stato.')));
    return () => {
      attivo = false;
    };
  }, []);

  async function applica(attiva: boolean) {
    setSalvo(true);
    setErrore(null);
    setAvviso(null);
    try {
      const res = await setAdminManutenzione({ attiva, messaggio });
      setStato(res);
      setMessaggio(res.messaggio);
      window.dispatchEvent(new Event(EVENTO_STATO));
      setAvviso(
        attiva
          ? 'Manutenzione attivata: i clienti vedono la pagina di cortesia, i QR continuano a funzionare.'
          : 'Manutenzione disattivata: il sito è di nuovo aperto a tutti.',
      );
    } catch (err) {
      setErrore(friendlyError(err, 'Impossibile cambiare lo stato.'));
    } finally {
      setSalvo(false);
      setConferma(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Manutenzione"
        description="Chiudi temporaneamente il sito e la dashboard ai clienti, senza fermare i loro QR Code."
      />

      {errore && (
        <Alert tone="error" className="mb-4">
          {errore}
        </Alert>
      )}
      {avviso && (
        <Alert tone="success" className="mb-4">
          {avviso}
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card padding="lg">
          {!stato ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-11 w-48" />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge tone={stato.attiva ? 'red' : 'green'} uppercase>
                    {stato.attiva ? 'In manutenzione' : 'Sito aperto'}
                  </Badge>
                  <p className="mt-2 text-[13px] text-ink-muted">
                    {stato.attiva && stato.dal
                      ? `Chiuso dal ${formatDateTime(stato.dal)}`
                      : 'Tutto funziona regolarmente per i clienti.'}
                  </p>
                </div>
              </div>

              <label className="mt-6 block text-[12.5px] font-semibold text-ink" htmlFor="msg-manutenzione">
                Messaggio mostrato ai clienti
              </label>
              <Textarea
                id="msg-manutenzione"
                className="mt-1.5"
                rows={3}
                maxLength={300}
                value={messaggio}
                onChange={(e) => setMessaggio(e.target.value)}
              />
              <p className="mt-1 text-[11.5px] text-ink-subtle">{messaggio.length}/300 caratteri</p>

              <div className="mt-6 flex flex-wrap gap-3">
                {stato.attiva ? (
                  <>
                    <Button variant="primary" loading={salvo} onClick={() => void applica(false)}>
                      Riapri il sito
                    </Button>
                    <Button variant="outline" loading={salvo} onClick={() => void applica(true)} uppercase={false}>
                      Aggiorna solo il messaggio
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    iconLeft={<Construction size={15} />}
                    onClick={() => setConferma(true)}
                  >
                    Metti in manutenzione
                  </Button>
                )}
              </div>
            </>
          )}
        </Card>

        <Card padding="lg">
          <h2 className="text-[15px] font-extrabold text-ink">Cosa succede quando è attiva</h2>
          <ul className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-ink-muted">
            <li className="flex gap-3">
              <QrCode size={18} className="mt-0.5 shrink-0 text-green-500" aria-hidden />
              <span>
                <strong className="text-ink">I QR Code continuano a funzionare.</strong> qr.denqr.com non passa
                da qui: redirect e pagine ospitate restano attivi.
              </span>
            </li>
            <li className="flex gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-green-500" aria-hidden />
              <span>
                <strong className="text-ink">Pagamenti e webhook Stripe non si fermano.</strong> Rinnovi e fatture
                vengono registrati normalmente.
              </span>
            </li>
            <li className="flex gap-3">
              <Construction size={18} className="mt-0.5 shrink-0 text-red-500" aria-hidden />
              <span>
                <strong className="text-ink">I clienti vedono la pagina di cortesia</strong> su sito e dashboard:
                niente registrazioni, accessi né creazione di QR finché non riapri.
              </span>
            </li>
            <li className="flex gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden />
              <span>
                <strong className="text-ink">Lo staff continua a lavorare.</strong> Tu vedi tutto normalmente, con
                un banner rosso che ti ricorda che il sito è chiuso.
              </span>
            </li>
          </ul>
        </Card>
      </div>

      <Modal
        open={conferma}
        onClose={() => setConferma(false)}
        title="Mettere il sito in manutenzione?"
        description="I clienti non potranno più entrare né creare QR finché non lo riapri. I QR già stampati continuano a funzionare."
        footer={
          <>
            <Button variant="outline" onClick={() => setConferma(false)} uppercase={false}>
              Annulla
            </Button>
            <Button variant="dark" loading={salvo} onClick={() => void applica(true)}>
              Sì, chiudi il sito
            </Button>
          </>
        }
      >
        <p className="text-[13.5px] text-ink-muted">Messaggio che verrà mostrato:</p>
        <p className="mt-2 rounded-input bg-canvas px-3.5 py-3 text-[14px] text-ink">{messaggio}</p>
      </Modal>
    </>
  );
}
