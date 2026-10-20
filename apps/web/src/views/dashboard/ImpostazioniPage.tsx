'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { Tabs } from '@/components/ui/Tabs';
import { Alert } from '@/components/ui/Alert';
import { CURRENT_USER } from '@/mock/account';
import { SicurezzaTab } from '@/components/dashboard/SicurezzaTab';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { LINGUE, NOMI_LINGUE } from '@/i18n/lingue';
import { aggiornaLingua } from '@/services/meService';
import { friendlyError } from '@/lib/api';

/** Impostazioni — profilo, notifiche e sicurezza (mock). */
export function ImpostazioniPage() {
  const tr = useT();
  const [tab, setTab] = useState('profilo');
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    scans: true,
    weekly: true,
    product: false,
  });

  return (
    <>
      <PageHeader
        title={tr("Impostazioni")}
        description={tr("Gestisci il tuo profilo, le notifiche e la sicurezza dell’account.")}
      />

      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'profilo', label: 'Profilo' },
          { id: 'notifiche', label: 'Notifiche' },
          { id: 'sicurezza', label: 'Sicurezza' },
        ]}
      />

      {tab === 'profilo' && <LinguaAccountCard />}

      {tab === 'profilo' && (
        <Card padding="lg" className="mt-5 max-w-3xl">
          <CardHeader title={tr("Dati personali")} subtitle={tr("Queste informazioni compaiono sulle tue vCard.")} />
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
            }}
          >
            <Input label={tr("Nome")} defaultValue={CURRENT_USER.firstName} />
            <Input label={tr("Cognome")} defaultValue={CURRENT_USER.lastName} />
            <Input
              containerClassName="sm:col-span-2"
              label={tr("Email")}
              type="email"
              defaultValue={CURRENT_USER.email}
            />
            <Input label={tr("Azienda")} defaultValue={CURRENT_USER.company} />
            <Input label={tr("Ruolo")} defaultValue={CURRENT_USER.role} />
            {saved && (
              <Alert tone="success" className="sm:col-span-2">
                {tr("Modifiche salvate correttamente.")}
              </Alert>
            )}

            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" size="md">
                {tr("Salva modifiche")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'notifiche' && (
        <Card padding="lg" className="max-w-3xl">
          <CardHeader title={tr("Preferenze di notifica")} />
          <div className="space-y-5">
            <Toggle
              label={tr("Picchi di scansioni")}
              description={tr("Ricevi un avviso quando un QR Code supera la sua media giornaliera.")}
              checked={notifications.scans}
              onChange={(v) => setNotifications((n) => ({ ...n, scans: v }))}
            />
            <Toggle
              label={tr("Report settimanale")}
              description={tr("Un riepilogo delle performance ogni lunedì mattina.")}
              checked={notifications.weekly}
              onChange={(v) => setNotifications((n) => ({ ...n, weekly: v }))}
            />
            <Toggle
              label={tr("Novità di prodotto")}
              description={tr("Aggiornamenti su nuove funzionalità e tipi di QR Code.")}
              checked={notifications.product}
              onChange={(v) => setNotifications((n) => ({ ...n, product: v }))}
            />
          </div>
        </Card>
      )}

      {tab === 'sicurezza' && <SicurezzaTab />}
    </>
  );
}

/**
 * Lingua dell'account: cambia la dashboard e le email. Si salva subito e
 * la pagina si ricarica, così menu, testi e date passano tutti insieme.
 */
function LinguaAccountCard() {
  const tr = useT();
  const lingua = useLingua();
  const [stato, setStato] = useState<'pronto' | 'salvo' | 'errore'>('pronto');
  const [errore, setErrore] = useState('');

  const cambia = async (nuova: string) => {
    if (nuova === lingua) return;
    setStato('salvo');
    try {
      await aggiornaLingua(nuova);
      window.location.reload();
    } catch (err) {
      setErrore(friendlyError(err, 'Salvataggio non riuscito. Riprova tra poco.'));
      setStato('errore');
    }
  };

  return (
    <Card padding="lg" className="max-w-3xl">
      <CardHeader title={tr("Lingua")} subtitle={tr("Vale per la dashboard e per le email che ti mandiamo.")} />
      <Select
        label={tr("Lingua dell’interfaccia")}
        value={lingua}
        disabled={stato === 'salvo'}
        onChange={(e) => void cambia(e.target.value)}
        options={LINGUE.map((l) => ({ value: l, label: NOMI_LINGUE[l] }))}
      />
      {stato === 'errore' && (
        <Alert tone="error" className="mt-4">
          {tr(errore)}
        </Alert>
      )}
    </Card>
  );
}
