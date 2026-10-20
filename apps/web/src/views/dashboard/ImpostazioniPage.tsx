'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { Tabs } from '@/components/ui/Tabs';
import { Alert } from '@/components/ui/Alert';
import { SicurezzaTab } from '@/components/dashboard/SicurezzaTab';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { LINGUE, NOMI_LINGUE } from '@/i18n/lingue';
import { aggiornaLingua, aggiornaNotifiche, aggiornaProfilo, leggiNotifiche, type PreferenzeNotifiche } from '@/services/meService';
import { annunciaProfiloAggiornato, useSession } from '@/hooks/useSession';
import { friendlyError } from '@/lib/api';

/** Impostazioni — profilo, notifiche e sicurezza. */
export function ImpostazioniPage() {
  const tr = useT();
  const [tab, setTab] = useState('profilo');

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

      {tab === 'profilo' && <ProfiloCard />}

      {tab === 'profilo' && <LinguaAccountCard />}

      {tab === 'notifiche' && <NotificheCard />}

      {tab === 'sicurezza' && <SicurezzaTab />}
    </>
  );
}

/**
 * Dati dell'account: nome della persona e dell'organizzazione attiva.
 * L'email è di sola lettura: cambiarla richiede una nuova verifica.
 */
function ProfiloCard() {
  const tr = useT();
  const { me } = useSession({ redirect: false });
  if (!me) {
    return (
      <Card padding="lg" className="max-w-3xl">
        <CardHeader title={tr("Dati dell’account")} />
        <div className="h-40 animate-pulse rounded-input bg-canvas" aria-hidden />
      </Card>
    );
  }
  return <ProfiloForm key={me.user.id} me={me} />;
}

function ProfiloForm({ me }: { me: NonNullable<ReturnType<typeof useSession>['me']> }) {
  const tr = useT();
  const puoRinominare = me.organization.role === 'owner' || me.organization.role === 'admin';
  const [salvati, setSalvati] = useState({ nome: me.user.name, organizzazione: me.organization.name });
  const [nome, setNome] = useState(salvati.nome);
  const [organizzazione, setOrganizzazione] = useState(salvati.organizzazione);
  const [stato, setStato] = useState<'pronto' | 'salvo' | 'fatto' | 'errore'>('pronto');
  const [errore, setErrore] = useState('');

  const nomeOk = nome.trim().length >= 2;
  const orgOk = organizzazione.trim().length >= 2;
  const modificato =
    nome.trim() !== salvati.nome || (puoRinominare && organizzazione.trim() !== salvati.organizzazione);

  const salva = async (e: FormEvent) => {
    e.preventDefault();
    if (!nomeOk || (puoRinominare && !orgOk) || !modificato) return;
    setStato('salvo');
    try {
      const nuovi = { nome: nome.trim(), organizzazione: organizzazione.trim() };
      await aggiornaProfilo({
        name: nuovi.nome !== salvati.nome ? nuovi.nome : undefined,
        organizzazione: puoRinominare && nuovi.organizzazione !== salvati.organizzazione ? nuovi.organizzazione : undefined,
      });
      setSalvati(nuovi);
      setNome(nuovi.nome);
      setOrganizzazione(nuovi.organizzazione);
      setStato('fatto');
      annunciaProfiloAggiornato();
    } catch (err) {
      setErrore(friendlyError(err, 'Salvataggio non riuscito. Riprova tra poco.'));
      setStato('errore');
    }
  };

  return (
    <Card padding="lg" className="max-w-3xl">
      <CardHeader title={tr("Dati dell’account")} subtitle={tr("Il tuo nome compare nel menu e nelle email che ti mandiamo.")} />
      <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={salva} noValidate>
        <Input
          label={tr("Nome e cognome")}
          value={nome}
          maxLength={80}
          autoComplete="name"
          onChange={(e) => {
            setNome(e.target.value);
            if (stato !== 'salvo') setStato('pronto');
          }}
          error={!nomeOk ? tr("Scrivi almeno 2 caratteri.") : undefined}
        />
        <Input
          label={tr("Email")}
          type="email"
          value={me.user.email}
          readOnly
          disabled
          hint={tr("Per cambiare email scrivi all’assistenza.")}
        />
        <Input
          containerClassName="sm:col-span-2"
          label={tr("Nome dell’organizzazione")}
          value={organizzazione}
          maxLength={80}
          autoComplete="organization"
          disabled={!puoRinominare}
          onChange={(e) => {
            setOrganizzazione(e.target.value);
            if (stato !== 'salvo') setStato('pronto');
          }}
          error={puoRinominare && !orgOk ? tr("Scrivi almeno 2 caratteri.") : undefined}
          hint={
            puoRinominare
              ? tr("Lo vedono tutti i membri del team.")
              : tr("Può cambiarlo solo il proprietario o un amministratore.")
          }
        />
        {stato === 'fatto' && (
          <Alert tone="success" className="sm:col-span-2">
            {tr("Modifiche salvate correttamente.")}
          </Alert>
        )}
        {stato === 'errore' && (
          <Alert tone="error" className="sm:col-span-2">
            {tr(errore)}
          </Alert>
        )}
        <div className="sm:col-span-2">
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!modificato || !nomeOk || (puoRinominare && !orgOk) || stato === 'salvo'}
          >
            {stato === 'salvo' ? tr("Salvataggio…") : tr("Salva modifiche")}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/**
 * Notifiche via email. Ogni interruttore si salva subito; se il salvataggio
 * non riesce torna com'era e compare l'errore.
 */
function NotificheCard() {
  const tr = useT();
  const [pref, setPref] = useState<PreferenzeNotifiche | null>(null);
  const [inCorso, setInCorso] = useState<keyof PreferenzeNotifiche | null>(null);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    let attivo = true;
    leggiNotifiche()
      .then((p) => attivo && setPref(p))
      .catch((err) => attivo && setErrore(friendlyError(err, 'Impossibile caricare le preferenze. Riprova tra poco.')));
    return () => {
      attivo = false;
    };
  }, []);

  const cambia = async (chiave: keyof PreferenzeNotifiche, valore: boolean) => {
    if (!pref) return;
    const prima = pref;
    setPref({ ...pref, [chiave]: valore });
    setInCorso(chiave);
    setErrore('');
    try {
      setPref(await aggiornaNotifiche({ [chiave]: valore }));
    } catch (err) {
      setPref(prima);
      setErrore(friendlyError(err, 'Salvataggio non riuscito. Riprova tra poco.'));
    } finally {
      setInCorso(null);
    }
  };

  return (
    <Card padding="lg" className="max-w-3xl">
      <CardHeader title={tr("Preferenze di notifica")} subtitle={tr("Le email arrivano all’indirizzo del tuo account.")} />
      {!pref && !errore ? (
        <div className="h-40 animate-pulse rounded-input bg-canvas" aria-hidden />
      ) : pref ? (
        <div className="space-y-5">
          <Toggle
            label={tr("Picchi di scansioni")}
            description={tr("Un’email quando un QR Code fa almeno il triplo delle scansioni di un giorno normale. Arriva a proprietario e amministratori.")}
            checked={pref.picchi}
            disabled={inCorso === 'picchi'}
            onChange={(v) => void cambia('picchi', v)}
          />
          <Toggle
            label={tr("Report settimanale")}
            description={tr("Un riepilogo delle scansioni ogni lunedì mattina.")}
            checked={pref.report}
            disabled={inCorso === 'report'}
            onChange={(v) => void cambia('report', v)}
          />
          <Toggle
            label={tr("Novità di prodotto")}
            description={tr("Nuove funzionalità, consigli e offerte. È la stessa iscrizione del link in fondo alle nostre email.")}
            checked={pref.novita}
            disabled={inCorso === 'novita'}
            onChange={(v) => void cambia('novita', v)}
          />
        </div>
      ) : null}
      {errore && (
        <Alert tone="error" className="mt-4">
          {tr(errore)}
        </Alert>
      )}
    </Card>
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
    <Card padding="lg" className="mt-5 max-w-3xl">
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
