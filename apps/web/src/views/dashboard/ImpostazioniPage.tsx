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

/** Impostazioni — profilo, notifiche e sicurezza (mock). */
export function ImpostazioniPage() {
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
        title="Impostazioni"
        description="Gestisci il tuo profilo, le notifiche e la sicurezza dell’account."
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

      {tab === 'profilo' && (
        <Card padding="lg" className="max-w-3xl">
          <CardHeader title="Dati personali" subtitle="Queste informazioni compaiono sulle tue vCard." />
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
            }}
          >
            <Input label="Nome" defaultValue={CURRENT_USER.firstName} />
            <Input label="Cognome" defaultValue={CURRENT_USER.lastName} />
            <Input
              containerClassName="sm:col-span-2"
              label="Email"
              type="email"
              defaultValue={CURRENT_USER.email}
            />
            <Input label="Azienda" defaultValue={CURRENT_USER.company} />
            <Input label="Ruolo" defaultValue={CURRENT_USER.role} />
            <Select
              containerClassName="sm:col-span-2"
              label="Lingua dell’interfaccia"
              defaultValue="it"
              options={[
                { value: 'it', label: 'Italiano' },
                { value: 'en', label: 'English' },
              ]}
            />

            {saved && (
              <Alert tone="success" className="sm:col-span-2">
                Modifiche salvate correttamente.
              </Alert>
            )}

            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" size="md">
                Salva modifiche
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'notifiche' && (
        <Card padding="lg" className="max-w-3xl">
          <CardHeader title="Preferenze di notifica" />
          <div className="space-y-5">
            <Toggle
              label="Picchi di scansioni"
              description="Ricevi un avviso quando un QR Code supera la sua media giornaliera."
              checked={notifications.scans}
              onChange={(v) => setNotifications((n) => ({ ...n, scans: v }))}
            />
            <Toggle
              label="Report settimanale"
              description="Un riepilogo delle performance ogni lunedì mattina."
              checked={notifications.weekly}
              onChange={(v) => setNotifications((n) => ({ ...n, weekly: v }))}
            />
            <Toggle
              label="Novità di prodotto"
              description="Aggiornamenti su nuove funzionalità e tipi di QR Code."
              checked={notifications.product}
              onChange={(v) => setNotifications((n) => ({ ...n, product: v }))}
            />
          </div>
        </Card>
      )}

      {tab === 'sicurezza' && (
        <Card padding="lg" className="max-w-3xl">
          <CardHeader title="Password e accesso" />
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => e.preventDefault()}
          >
            <Input
              containerClassName="sm:col-span-2"
              label="Password attuale"
              type="password"
              placeholder="••••••••"
            />
            <Input label="Nuova password" type="password" placeholder="••••••••" />
            <Input label="Conferma password" type="password" placeholder="••••••••" />
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" size="md">
                Aggiorna password
              </Button>
            </div>
          </form>

          <div className="mt-8 border-t border-line pt-6">
            <Toggle
              label="Autenticazione a due fattori"
              description="Aggiungi un secondo livello di sicurezza al tuo account."
              checked={false}
              onChange={() => undefined}
              tone="indigo"
            />
          </div>
        </Card>
      )}
    </>
  );
}
