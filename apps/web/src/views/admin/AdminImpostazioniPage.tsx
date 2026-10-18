'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Save } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { getAdminSettings, saveAdminSettings, type AdminIntegrations, type AdminSettings } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime } from '@/utils/format';

/** Admin → Impostazioni: parametri della piattaforma e stato delle integrazioni (sola lettura). */
export function AdminImpostazioniPage() {
  const [form, setForm] = useState<AdminSettings | null>(null);
  const [integrazioni, setIntegrazioni] = useState<AdminIntegrations | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    getAdminSettings()
      .then((res) => {
        setForm(res.impostazioni);
        setIntegrazioni(res.integrazioni);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le impostazioni.')));
  }, []);

  function set<S extends keyof AdminSettings, K extends keyof AdminSettings[S]>(sezione: S, chiave: K, valore: AdminSettings[S][K]) {
    setForm((f) => (f ? { ...f, [sezione]: { ...f[sezione], [chiave]: valore } } : f));
  }

  async function salva() {
    if (!form) return;
    setSalvo(true);
    setErrore(null);
    setAvviso(null);
    try {
      const res = await saveAdminSettings(form);
      setForm(res.impostazioni);
      setAvviso('Impostazioni salvate.');
    } catch (err) {
      setErrore(friendlyError(err, 'Salvataggio non riuscito. Controlla i valori inseriti.'));
    } finally {
      setSalvo(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Impostazioni"
        description="Parametri generali della piattaforma. Le chiavi delle integrazioni restano su Railway e qui si vede solo se sono presenti."
        actions={
          <Button variant="primary" size="sm" iconLeft={<Save size={14} />} loading={salvo} disabled={!form} onClick={salva}>
            Salva impostazioni
          </Button>
        }
      />

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{avviso}</Alert>}

      {!form ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <Card padding="md">
              <CardHeader title="Generali" />
              <div className="space-y-4">
                <Input label="Nome della piattaforma" value={form.generali.nomePiattaforma} onChange={(e) => set('generali', 'nomePiattaforma', e.target.value)} maxLength={60} />
                <Input
                  label="Email di supporto"
                  type="email"
                  value={form.generali.emailSupporto}
                  onChange={(e) => set('generali', 'emailSupporto', e.target.value)}
                  hint="Dove arrivano i messaggi del modulo contatti e le risposte dei clienti."
                />
                <Input label="URL del sito" type="url" value={form.generali.urlSito} onChange={(e) => set('generali', 'urlSito', e.target.value)} />
              </div>
            </Card>

            <Card padding="md">
              <CardHeader title="Limiti" />
              <div className="space-y-4">
                <Input
                  label="Soglia storage (GB)"
                  inputMode="numeric"
                  value={String(form.limiti.storageSogliaGb)}
                  onChange={(e) => set('limiti', 'storageSogliaGb', Number(e.target.value) || 0)}
                  hint="Superata questa soglia il monitoraggio segnala lo spazio come quasi pieno."
                />
                <Input
                  label="Upload massimo per file (MB)"
                  inputMode="numeric"
                  value={String(form.limiti.uploadMaxMb)}
                  onChange={(e) => set('limiti', 'uploadMaxMb', Number(e.target.value) || 0)}
                  hint="Vale per tutti, in aggiunta al limite del piano (che può essere più basso). Massimo 100 MB."
                />
                <Toggle
                  checked={form.limiti.registrazioniAperte}
                  onChange={(v) => set('limiti', 'registrazioniAperte', v)}
                  tone="indigo"
                  label="Registrazioni aperte"
                  description="Se spento, nessun nuovo utente può registrarsi (chi ha già un account entra)."
                />
              </div>
            </Card>

            <Card padding="md">
              <CardHeader title="Scadenza piano gratuito" />
              <div className="space-y-4">
                <Toggle
                  checked={form.pianoGratuito.attivo}
                  onChange={(v) => set('pianoGratuito', 'attivo', v)}
                  tone="indigo"
                  label="Gli account gratuiti scadono"
                  description="Alla scadenza l'account viene eliminato con tutti i QR, le statistiche e i file. Chi passa a un piano a pagamento non scade."
                />
                <Input
                  label="Durata dell'account gratuito (giorni)"
                  inputMode="numeric"
                  value={String(form.pianoGratuito.giorniScadenza)}
                  onChange={(e) => set('pianoGratuito', 'giorniScadenza', Number(e.target.value) || 0)}
                  disabled={!form.pianoGratuito.attivo}
                  hint="Conta dalla registrazione (o da quando l'account è tornato gratuito). Minimo 30."
                />
                <Input
                  label="Avviso via email (giorni prima)"
                  inputMode="numeric"
                  value={String(form.pianoGratuito.giorniAvviso)}
                  onChange={(e) => set('pianoGratuito', 'giorniAvviso', Number(e.target.value) || 0)}
                  disabled={!form.pianoGratuito.attivo}
                  hint="Nessun account viene eliminato senza che l'avviso sia partito da almeno questi giorni."
                />
              </div>
            </Card>

            <Card padding="md">
              <CardHeader
                title="Campagna coupon ai piani gratuiti"
                subtitle="Un'email periodica con un codice sconto per passare a pagamento. Il codice va creato prima in Coupon."
              />
              <div className="space-y-4">
                <Toggle
                  checked={form.campagnaCoupon.attiva}
                  onChange={(v) => set('campagnaCoupon', 'attiva', v)}
                  tone="indigo"
                  label="Campagna attiva"
                  description="Scrive solo a chi è ancora sul piano gratuito e ha l'email verificata; smette da sola quando uno passa a pagamento."
                />
                <Input
                  label="Codice coupon da promuovere"
                  value={form.campagnaCoupon.codice}
                  onChange={(e) => set('campagnaCoupon', 'codice', e.target.value.toUpperCase())}
                  disabled={!form.campagnaCoupon.attiva}
                  placeholder="Es. BENVENUTO20"
                  hint="Se il coupon è spento o scaduto su Stripe, nessuna email parte e lo vedi nei log."
                />
                <Input
                  label="Ogni quanti giorni"
                  inputMode="numeric"
                  value={String(form.campagnaCoupon.cadenzaGiorni)}
                  onChange={(e) => set('campagnaCoupon', 'cadenzaGiorni', Number(e.target.value) || 0)}
                  disabled={!form.campagnaCoupon.attiva}
                  hint="Minimo 7: la stessa persona non riceve la promo più spesso di così."
                />
                <Input
                  label="Non prima di (giorni dall'iscrizione)"
                  inputMode="numeric"
                  value={String(form.campagnaCoupon.minGiorniDaIscrizione)}
                  onChange={(e) => set('campagnaCoupon', 'minGiorniDaIscrizione', Number(e.target.value) || 0)}
                  disabled={!form.campagnaCoupon.attiva}
                  hint="Lascia il tempo di provare il prodotto prima di proporre lo sconto."
                />
              </div>
            </Card>

            <Card padding="md">
              <CardHeader title="Notifiche allo staff" />
              <div className="space-y-4">
                <Toggle
                  checked={form.notifiche.attive}
                  onChange={(v) => set('notifiche', 'attive', v)}
                  tone="indigo"
                  label="Invia email per gli alert rossi"
                  description="Database giù, redirect QR giù, webhook Stripe falliti. Una volta per problema, poi ogni 12 ore."
                />
                <Input label="Email per gli alert" type="email" value={form.notifiche.email} onChange={(e) => set('notifiche', 'email', e.target.value)} disabled={!form.notifiche.attive} />
                <Toggle
                  checked={form.notifiche.ticketNuovo}
                  onChange={(v) => set('notifiche', 'ticketNuovo', v)}
                  tone="indigo"
                  label="Avvisami per ogni nuovo ticket"
                  disabled={!form.notifiche.attive}
                />
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card padding="md">
              <CardHeader title="Integrazioni" subtitle="Sola lettura: le chiavi si cambiano nelle variabili d'ambiente su Railway." />
              {integrazioni ? (
                <ul className="divide-y divide-line">
                  <Integrazione
                    nome="Stripe"
                    ok={integrazioni.stripe.configurato && integrazioni.stripe.webhook}
                    stato={
                      !integrazioni.stripe.configurato
                        ? 'Chiave segreta mancante'
                        : !integrazioni.stripe.webhook
                          ? 'Manca STRIPE_WEBHOOK_SECRET'
                          : `Modalità ${integrazioni.stripe.modalita === 'live' ? 'LIVE' : 'test'}${integrazioni.stripe.chiavePubblica ? '' : ' · manca la chiave pubblica'}`
                    }
                    nota={integrazioni.stripe.ultimoEvento ? `Ultimo webhook ${formatDateTime(integrazioni.stripe.ultimoEvento)}` : 'Nessun webhook ricevuto ancora'}
                  />
                  <Integrazione
                    nome="Email"
                    ok={integrazioni.email.driver !== 'log' && integrazioni.email.driver !== 'console'}
                    stato={`Driver ${integrazioni.email.driver}${integrazioni.email.resend ? ' (Resend)' : ''}`}
                    nota={`Mittente ${integrazioni.email.mittente}`}
                  />
                  <Integrazione
                    nome="Storage file"
                    ok={integrazioni.storage.driver === 's3'}
                    stato={integrazioni.storage.driver === 's3' ? `R2/S3 · bucket ${integrazioni.storage.bucket ?? '—'}` : `Driver ${integrazioni.storage.driver} (non persistente)`}
                    nota={integrazioni.backup.ultimo ? `Ultimo backup ${formatDateTime(integrazioni.backup.ultimo)}` : 'Nessun backup'}
                  />
                  <Integrazione nome="Accesso con Google" ok={integrazioni.google} stato={integrazioni.google ? 'Configurato' : 'GOOGLE_CLIENT_ID / SECRET mancanti'} />
                </ul>
              ) : (
                <Skeleton className="h-40" />
              )}
            </Card>

            {integrazioni && (
              <Card padding="md">
                <CardHeader title="Domini" />
                <dl className="space-y-2 text-body">
                  <Dominio etichetta="Sito" valore={integrazioni.domini.sito} />
                  <Dominio etichetta="API" valore={integrazioni.domini.api} />
                  <Dominio etichetta="Redirect QR" valore={integrazioni.domini.redirect} />
                </dl>
              </Card>
            )}

            <Card padding="md">
              <CardHeader title="Altre sezioni" />
              <ul className="space-y-2 text-body">
                <li>
                  <Link href="/admin/piani" className="font-semibold text-indigo-500 hover:underline">Piani e prezzi</Link>
                  <span className="text-ink-muted"> · limiti e importi di ogni piano</span>
                </li>
                <li>
                  <Link href="/admin/manutenzione" className="font-semibold text-indigo-500 hover:underline">Manutenzione</Link>
                  <span className="text-ink-muted"> · mette offline il sito, i QR continuano a funzionare</span>
                </li>
                <li>
                  <Link href="/admin/backup" className="font-semibold text-indigo-500 hover:underline">Backup</Link>
                  <span className="text-ink-muted"> · copie del database</span>
                </li>
                <li>
                  <Link href="/admin/staff" className="font-semibold text-indigo-500 hover:underline">Staff & Permessi</Link>
                  <span className="text-ink-muted"> · chi entra nel pannello</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

function Integrazione({ nome, ok, stato, nota }: { nome: string; ok: boolean; stato: string; nota?: string }) {
  return (
    <li className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-body font-bold text-ink">{nome}</p>
        <p className="text-label text-ink">{stato}</p>
        {nota && <p className="text-label text-ink-muted">{nota}</p>}
      </div>
      <Badge tone={ok ? 'green' : 'red'}>{ok ? 'Configurato' : 'Da sistemare'}</Badge>
    </li>
  );
}

function Dominio({ etichetta, valore }: { etichetta: string; valore: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-muted">{etichetta}</dt>
      <dd className="truncate font-mono text-label text-ink">{valore}</dd>
    </div>
  );
}
