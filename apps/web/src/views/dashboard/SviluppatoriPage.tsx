'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppWindow, Check, Copy, KeyRound, Link2, Plus, Radio, RefreshCw, Send, Trash2, Webhook, Zap } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Field';
import { Checkbox } from '@/components/ui/RadioCard';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { Toggle } from '@/components/ui/Toggle';
import { API_URL, friendlyError } from '@/lib/api';
import {
  createApiKey,
  createOauthApp,
  createWebhook,
  deleteOauthApp,
  deleteWebhook,
  getDeveloperUsage,
  listApiEvents,
  listApiKeys,
  listConnectedApps,
  listOauthApps,
  listWebhooks,
  revokeApiKey,
  revokeConnectedApp,
  rotateOauthSecret,
  testWebhook,
  updateWebhook,
  type ApiEventRow,
  type ApiKeyRow,
  type ConnectedAppRow,
  type DeveloperUsage,
  type OauthAppRow,
  type Scope,
  type WebhookRow,
} from '@/services/developerService';
import { Textarea } from '@/components/ui/Field';
import { formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

const DESCRIZIONE_EVENTO: Record<string, string> = {
  'qr.created': 'Un QR Code è stato creato',
  'qr.updated': 'Un QR Code è stato modificato',
  'qr.destination_changed': 'La destinazione di un QR dinamico è cambiata',
  'qr.archived': 'Un QR Code è finito nel cestino',
  'qr.deleted': 'Un QR Code è stato eliminato',
  'qr.scanned': 'Qualcuno ha scansionato un QR dinamico',
};

type Tab = 'chiavi' | 'webhook' | 'eventi' | 'oauth' | 'collegate';

/** Dashboard → API & Webhook: chiavi, webhook in uscita, log eventi e quota. */
export function SviluppatoriPage() {
  const tr = useT();
  const [tab, setTab] = useState<Tab>('chiavi');
  const [uso, setUso] = useState<DeveloperUsage | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  const caricaUso = useCallback(
    () => getDeveloperUsage().then(setUso).catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i dati.'))),
    [],
  );
  useEffect(() => {
    void caricaUso();
  }, [caricaUso]);

  return (
    <>
      <PageHeader
        title={tr("API & Webhook")}
        description={tr("Integra DenQr nel tuo software: crea QR, cambia destinazioni e ricevi le scansioni in tempo reale.")}
      />

      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}

      {uso && !uso.api ? (
        <Card padding="lg">
          <EmptyState
            icon={KeyRound}
            title={tr("L’API è inclusa dal piano Starter")}
            description={tr("Con Starter hai 500 richieste al mese, con Pro 3.000, con Business ed Enterprise nessun limite. Webhook inclusi.")}
            action={<ButtonLink to="/prezzi" variant="primary">{tr("Vedi i piani")}</ButtonLink>}
          />
        </Card>
      ) : (
        <>
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Card padding="md">
              <CardHeader title={tr("Come iniziare")} subtitle={tr("Ogni richiesta porta la chiave nell'header Authorization.")} />
              <pre className="overflow-x-auto rounded-input bg-navy-900 p-4 text-label leading-relaxed text-white">
{`curl ${API_URL}/api/v1/qr \\
  -H "Authorization: Bearer dq_xxxxxxxxxxxx_yyyyyyyy"

curl -X POST ${API_URL}/api/v1/qr \\
  -H "Authorization: Bearer dq_..." \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Menu tavolo 4","type":"url","mode":"dynamic","payload":{"url":"https://esempio.it"}}'`}
              </pre>
              <p className="mt-3 text-label text-ink-muted">
                {tr("Le rotte sono le stesse della dashboard:")}{' '}<code className="font-mono">/api/v1/qr</code>, <code className="font-mono">/api/v1/folders</code>,{' '}
                <code className="font-mono">/api/v1/analytics</code>{tr(". Una chiave in sola lettura non può fare POST, PATCH o DELETE.")}
              </p>
            </Card>
            <Card padding="md">
              <CardHeader title={tr("Consumo del mese")} />
              {!uso ? (
                <Skeleton className="h-16" />
              ) : (
                <Quota uso={uso} />
              )}
            </Card>
          </div>

          <Tabs
            variant="underline"
            className="mb-4"
            value={tab}
            onChange={(id) => setTab(id as Tab)}
            items={[
              { id: 'chiavi', label: 'Chiavi API', icon: <KeyRound size={15} /> },
              { id: 'webhook', label: 'Webhook', icon: <Webhook size={15} /> },
              { id: 'eventi', label: 'Eventi', icon: <Radio size={15} /> },
              { id: 'oauth', label: 'App OAuth', icon: <AppWindow size={15} /> },
              { id: 'collegate', label: 'App collegate', icon: <Link2 size={15} /> },
            ]}
          />

          {tab === 'chiavi' && <SezioneChiavi />}
          {tab === 'webhook' && <SezioneWebhook eventi={uso?.eventi ?? []} abilitati={uso?.webhooks ?? false} />}
          {tab === 'eventi' && <SezioneEventi />}
          {tab === 'oauth' && <SezioneOauth />}
          {tab === 'collegate' && <SezioneCollegate />}
        </>
      )}
    </>
  );
}

function Quota({ uso }: { uso: DeveloperUsage }) {
  const tr = useT();
  const { quota } = uso;
  const pct = quota.limit ? Math.min(100, Math.round((quota.used / quota.limit) * 100)) : 0;
  return (
    <div>
      <div className="flex items-end justify-between">
        <span className="text-[26px] leading-none font-extrabold text-ink tabular-nums">{formatNumber(quota.used)}</span>
        <span className="text-label text-ink-muted">{quota.limit === null ? tr("richieste · illimitate") : tr("di {v1} richieste", { v1: formatNumber(quota.limit) })}</span>
      </div>
      {quota.limit !== null && (
        <div className="mt-3 h-2 overflow-hidden rounded-pill bg-canvas">
          <div className={cn('h-full rounded-pill', pct >= 90 ? 'bg-red-500' : 'bg-yellow-500')} style={{ width: `${pct}%` }} />
        </div>
      )}
      <p className="mt-2 text-label text-ink-subtle">
        {tr("Si azzera il primo del mese · massimo")}{' '}{uso.alMinuto}{' '}{tr("al minuto")}
      </p>
    </div>
  );
}

/* ----------------------------------------------------------- chiavi -- */

function SezioneChiavi() {
  const tr = useT();
  const [chiavi, setChiavi] = useState<ApiKeyRow[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [nuova, setNuova] = useState(false);
  const [appenaCreata, setAppenaCreata] = useState<{ nome: string; chiave: string } | null>(null);
  const [daRevocare, setDaRevocare] = useState<ApiKeyRow | null>(null);
  const [busy, setBusy] = useState(false);

  const carica = useCallback(
    () => listApiKeys().then((r) => setChiavi(r.chiavi)).catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le chiavi.'))),
    [],
  );
  useEffect(() => {
    void carica();
  }, [carica]);

  async function revoca() {
    if (!daRevocare) return;
    setBusy(true);
    try {
      await revokeApiKey(daRevocare.id);
      setDaRevocare(null);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Revoca non riuscita.'));
    } finally {
      setBusy(false);
    }
  }

  const attive = (chiavi ?? []).filter((k) => !k.revokedAt);

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {appenaCreata && (
        <Alert tone="success" className="mb-4" title={tr("Chiave \"{v1}\" creata", { v1: appenaCreata.nome })}>
          <p>{tr("Copiala adesso: per sicurezza non la mostreremo più.")}</p>
          <CampoCopia valore={appenaCreata.chiave} className="mt-2" />
        </Alert>
      )}

      <Card padding="none">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-body font-bold text-ink">
            {chiavi ? `${attive.length} ${attive.length === 1 ? 'chiave attiva' : 'chiavi attive'}` : tr("Chiavi")}
          </p>
          <Button variant="primary" size="sm" iconLeft={<Plus size={14} />} onClick={() => setNuova(true)}>
            {tr("Nuova chiave")}
          </Button>
        </div>
        {!chiavi ? (
          <div className="space-y-2 p-5">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        ) : chiavi.length === 0 ? (
          <EmptyState icon={KeyRound} title={tr("Nessuna chiave ancora")} description={tr("Crea la prima chiave per chiamare l’API dal tuo software.")} className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {chiavi.map((k) => (
              <li key={k.id} className={cn('flex flex-wrap items-center gap-3 px-5 py-3.5', k.revokedAt && 'opacity-60')}>
                <div className="min-w-0 flex-1">
                  <p className="text-body font-bold text-ink">
                    {k.name}{' '}
                    <span className="font-mono text-label font-normal text-ink-muted">{k.prefix}_••••••••</span>
                  </p>
                  <p className="text-label text-ink-subtle">
                    {k.scopes.includes('write') ? tr("Lettura e scrittura") : tr("Sola lettura")}{' '}{tr("· creata il")}{' '}{formatDateTime(k.createdAt)}
                    {k.lastUsedAt && tr(" · ultimo uso {v1}", { v1: formatDateTime(k.lastUsedAt) })}
                  </p>
                </div>
                {k.revokedAt ? (
                  <Badge tone="neutral">{tr("Revocata")}</Badge>
                ) : (
                  <Button variant="outline" size="sm" uppercase={false} iconLeft={<Trash2 size={13} />} onClick={() => setDaRevocare(k)}>
                    {tr("Revoca")}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {nuova && (
        <ModaleNuovaChiave
          onClose={() => setNuova(false)}
          onCreata={(r) => {
            setNuova(false);
            setAppenaCreata({ nome: r.name, chiave: r.chiave });
            void carica();
          }}
        />
      )}

      <Modal
        open={Boolean(daRevocare)}
        onClose={() => setDaRevocare(null)}
        title={tr("Revocare la chiave?")}
        description={tr("Le integrazioni che la usano smetteranno di funzionare subito. Non si può annullare.")}
        footer={
          <>
            <Button variant="outline" onClick={() => setDaRevocare(null)}>{tr("Annulla")}</Button>
            <Button variant="dark" loading={busy} onClick={() => void revoca()}>{tr("Revoca")}{' '}{daRevocare?.name}</Button>
          </>
        }
      >
        <p className="text-body text-ink-muted">{tr("Potrai crearne una nuova in qualsiasi momento.")}</p>
      </Modal>
    </>
  );
}

function ModaleNuovaChiave({ onClose, onCreata }: { onClose: () => void; onCreata: (r: ApiKeyRow & { chiave: string }) => void }) {
  const tr = useT();
  const [nome, setNome] = useState('');
  const [scrittura, setScrittura] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function crea() {
    setBusy(true);
    setErrore(null);
    try {
      const scopes: Scope[] = scrittura ? ['read', 'write'] : ['read'];
      onCreata(await createApiKey({ name: nome.trim(), scopes }));
    } catch (err) {
      setErrore(friendlyError(err, 'Creazione non riuscita.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={tr("Nuova chiave API")}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{tr("Annulla")}</Button>
          <Button variant="primary" loading={busy} disabled={nome.trim().length < 2} onClick={() => void crea()}>{tr("Crea chiave")}</Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{tr(errore)}</Alert>}
        <Input label={tr("Nome")} value={nome} onChange={(e) => setNome(e.target.value)} placeholder={tr("Es. Gestionale magazzino")} maxLength={60} hint={tr("Serve solo a te, per riconoscerla.")} />
        <Toggle
          checked={scrittura}
          onChange={setScrittura}
          tone="indigo"
          label={tr("Può creare e modificare")}
          description={tr("Spento = sola lettura: può leggere QR e statistiche ma non cambiare nulla.")}
        />
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------- webhook -- */

function SezioneWebhook({ eventi, abilitati }: { eventi: string[]; abilitati: boolean }) {
  const tr = useT();
  const [hooks, setHooks] = useState<WebhookRow[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [segreto, setSegreto] = useState<{ url: string; secret: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [daEliminare, setDaEliminare] = useState<WebhookRow | null>(null);

  const carica = useCallback(
    () => listWebhooks().then((r) => setHooks(r.hooks)).catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i webhook.'))),
    [],
  );
  useEffect(() => {
    void carica();
  }, [carica]);

  async function azione(id: string, fn: () => Promise<unknown>, ok?: string) {
    setBusy(id);
    setErrore(null);
    setAvviso(null);
    try {
      await fn();
      if (ok) setAvviso(ok);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Operazione non riuscita.'));
    } finally {
      setBusy(null);
    }
  }

  async function test(h: WebhookRow) {
    setBusy(h.id);
    setErrore(null);
    setAvviso(null);
    try {
      const r = await testWebhook(h.id);
      if (r.ok) setAvviso(tr("Test riuscito: {v1} ha risposto {v2} in {v3} ms.", { v1: h.url, v2: r.status ?? "", v3: r.ms ?? "" }));
      else setErrore(tr('Test fallito: {errore}{http}.', { errore: tr(r.errore ?? 'nessuna risposta'), http: r.status ? ` (HTTP ${r.status})` : '' }));
    } catch (err) {
      setErrore(friendlyError(err, 'Test non riuscito.'));
    } finally {
      setBusy(null);
    }
  }

  if (!abilitati) {
    return (
      <Card padding="lg">
        <EmptyState icon={Webhook} title={tr("I webhook non sono inclusi nel tuo piano")} description={tr("Passa a un piano che li include per ricevere gli eventi sul tuo server.")} action={<ButtonLink to="/prezzi" variant="primary">{tr("Vedi i piani")}</ButtonLink>} />
      </Card>
    );
  }

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}
      {segreto && (
        <Alert tone="success" className="mb-4" title={tr("Webhook creato")}>
          <p>{tr("Questo è il segreto per verificare la firma")}{' '}<code className="font-mono">X-DenQr-Signature</code>{tr(". Copialo adesso: non lo mostreremo più.")}</p>
          <CampoCopia valore={segreto.secret} className="mt-2" />
        </Alert>
      )}

      <Card padding="none">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-body font-bold text-ink">{tr("Endpoint")}</p>
          <Button variant="primary" size="sm" iconLeft={<Plus size={14} />} onClick={() => setNuovo(true)}>
            {tr("Nuovo webhook")}
          </Button>
        </div>
        {!hooks ? (
          <div className="space-y-2 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /></div>
        ) : hooks.length === 0 ? (
          <EmptyState icon={Webhook} title={tr("Nessun webhook")} description={tr("Aggiungi un URL https del tuo server: ti mandiamo un POST firmato a ogni evento scelto.")} className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {hooks.map((h) => (
              <li key={h.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-body font-semibold text-ink">{h.url}</p>
                    {h.description && <p className="text-label text-ink-muted">{h.description}</p>}
                    <p className="mt-1 flex flex-wrap gap-1.5">
                      {h.events.map((e) => (
                        <Badge key={e} tone="indigo">{tr(e)}</Badge>
                      ))}
                    </p>
                    <p className="mt-1.5 text-label text-ink-subtle">
                      {h.lastDeliveryAt ? tr("Ultima consegna {v1}", { v1: formatDateTime(h.lastDeliveryAt) }) : tr("Nessuna consegna ancora")}
                      {h.failures > 0 && tr(" · {v1} fallimenti di fila", { v1: h.failures })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Toggle
                      checked={h.active}
                      onChange={(v) => void azione(h.id, () => updateWebhook(h.id, { active: v }), v ? 'Webhook attivato.' : 'Webhook disattivato.')}
                      tone="indigo"
                      label=""
                    />
                    <Button variant="outline" size="sm" uppercase={false} iconLeft={<Send size={13} />} loading={busy === h.id} onClick={() => void test(h)}>
                      {tr("Test")}
                    </Button>
                    <Button variant="ghost" size="sm" uppercase={false} className="text-red-500" iconLeft={<Trash2 size={13} />} onClick={() => setDaEliminare(h)}>
                      {tr("Elimina")}
                    </Button>
                  </div>
                </div>
                {!h.active && h.failures >= 20 && (
                  <p className="mt-2 text-label text-red-500">{tr("Spento automaticamente dopo 20 consegne fallite. Controlla l’endpoint e riattivalo.")}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="mt-4 text-label text-ink-muted">
        {tr("Ogni consegna è un POST JSON con gli header")}{' '}<code className="font-mono">X-DenQr-Event</code>{' '}{tr("e")}{' '}
        <code className="font-mono">X-DenQr-Signature</code> (<code className="font-mono">t=…,v1=HMAC-SHA256(segreto, t + "." + body)</code>{tr("). Rispondi 2xx entro 10 secondi; altrimenti riproviamo 5 volte con attese crescenti.")}
      </p>

      {nuovo && (
        <ModaleNuovoWebhook
          eventi={eventi}
          onClose={() => setNuovo(false)}
          onCreato={(r) => {
            setNuovo(false);
            setSegreto({ url: r.url, secret: r.secret });
            void carica();
          }}
        />
      )}

      <Modal
        open={Boolean(daEliminare)}
        onClose={() => setDaEliminare(null)}
        title={tr("Eliminare il webhook?")}
        description={daEliminare?.url}
        footer={
          <>
            <Button variant="outline" onClick={() => setDaEliminare(null)}>{tr("Annulla")}</Button>
            <Button
              variant="dark"
              loading={busy === daEliminare?.id}
              onClick={() => daEliminare && void azione(daEliminare.id, () => deleteWebhook(daEliminare.id), 'Webhook eliminato.').then(() => setDaEliminare(null))}
            >
              {tr("Elimina")}
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-muted">{tr("Le consegne in attesa verranno scartate.")}</p>
      </Modal>
    </>
  );
}

function ModaleNuovoWebhook({ eventi, onClose, onCreato }: { eventi: string[]; onClose: () => void; onCreato: (r: WebhookRow & { secret: string }) => void }) {
  const tr = useT();
  const [url, setUrl] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [scelti, setScelti] = useState<Set<string>>(new Set(['qr.scanned']));
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function crea() {
    setBusy(true);
    setErrore(null);
    try {
      onCreato(await createWebhook({ url: url.trim(), events: [...scelti], description: descrizione.trim() || undefined }));
    } catch (err) {
      setErrore(friendlyError(err, 'Creazione non riuscita. Controlla l’URL.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={tr("Nuovo webhook")}
      description={tr("Un URL https pubblico del tuo server. Riceverà un POST firmato per ogni evento scelto.")}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{tr("Annulla")}</Button>
          <Button variant="primary" loading={busy} disabled={!url.trim() || scelti.size === 0} onClick={() => void crea()}>{tr("Crea webhook")}</Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{tr(errore)}</Alert>}
        <Input label={tr("URL")} type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={tr("https://tuoserver.it/denqr/webhook")} />
        <Input label={tr("Descrizione (opzionale)")} value={descrizione} onChange={(e) => setDescrizione(e.target.value)} maxLength={120} placeholder={tr("Es. CRM produzione")} />
        <div>
          <p className="mb-2 text-body font-medium text-ink">{tr("Eventi")}</p>
          <div className="space-y-2">
            {eventi.map((e) => (
              <Checkbox
                key={e}
                checked={scelti.has(e)}
                onChange={(on) =>
                  setScelti((prev) => {
                    const next = new Set(prev);
                    if (on) next.add(e);
                    else next.delete(e);
                    return next;
                  })
                }
                label={
                  <span>
                    <span className="font-mono text-label font-semibold text-ink">{tr(e)}</span>
                    <span className="ml-2 text-label text-ink-muted">{DESCRIZIONE_EVENTO[e] ?? ''}</span>
                  </span>
                }
              />
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ----------------------------------------------------------- eventi -- */

function SezioneEventi() {
  const tr = useT();
  const [dati, setDati] = useState<{ totale: number; righe: ApiEventRow[] } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [aperto, setAperto] = useState<ApiEventRow | null>(null);

  useEffect(() => {
    listApiEvents({ perPage: 50 })
      .then(setDati)
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare gli eventi.')));
  }, []);

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      <Card padding="none">
        <div className="border-b border-line px-5 py-3.5">
          <p className="text-body font-bold text-ink">{tr("Ultimi eventi")}{dati ? tr(" · {v1} negli ultimi 30 giorni", { v1: formatNumber(dati.totale) }) : ''}</p>
        </div>
        {!dati ? (
          <div className="space-y-2 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /></div>
        ) : dati.righe.length === 0 ? (
          <EmptyState icon={Zap} title={tr("Ancora nessun evento")} description={tr("Crea o scansiona un QR dinamico: comparirà qui, e partirà ai webhook che lo ascoltano.")} className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {dati.righe.map((e) => {
              const ok = e.deliveries.filter((d) => d.status === 'success').length;
              const ko = e.deliveries.filter((d) => d.status === 'failed').length;
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => setAperto(e)} className="flex w-full flex-wrap items-center gap-3 px-5 py-3 text-left hover:bg-canvas">
                    <span className="font-mono text-label font-semibold text-ink">{e.type}</span>
                    <span className="min-w-0 flex-1 truncate text-label text-ink-muted">{riassunto(e)}</span>
                    <span className="text-label text-ink-subtle">{formatDateTime(e.createdAt)}</span>
                    {e.deliveries.length > 0 && (
                      <Badge tone={ko > 0 ? 'red' : ok === e.deliveries.length ? 'green' : 'yellow'}>
                        {tr(ok)}/{e.deliveries.length}{' '}{tr("consegnati")}
                      </Badge>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Modal open={Boolean(aperto)} onClose={() => setAperto(null)} title={aperto?.type ?? ''} description={aperto ? formatDateTime(aperto.createdAt) : undefined} size="lg">
        {aperto && (
          <div className="space-y-4">
            <pre className="max-h-[360px] overflow-auto rounded-input bg-navy-900 p-4 text-label leading-relaxed text-white">
              {JSON.stringify({ id: aperto.id, type: aperto.type, created_at: aperto.createdAt, data: aperto.payload }, null, 2)}
            </pre>
            {aperto.deliveries.length > 0 && (
              <ul className="space-y-1.5 text-label">
                {aperto.deliveries.map((d) => (
                  <li key={d.id} className="flex items-center gap-2">
                    <Badge tone={d.status === 'success' ? 'green' : d.status === 'failed' ? 'red' : 'yellow'}>{d.status}</Badge>
                    <span className="text-ink-muted">
                      {d.attempts} {d.attempts === 1 ? tr("tentativo") : tr("tentativi")}
                      {d.responseCode ? ` · HTTP ${d.responseCode}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}

function riassunto(e: ApiEventRow): string {
  const p = (e.payload ?? {}) as Record<string, unknown>;
  if (e.type === 'qr.scanned') return [p.country, p.city, p.device].filter(Boolean).join(' · ') || String(p.short_code ?? '');
  return String(p.name ?? p.short_code ?? p.id ?? '');
}

/* ------------------------------------------------------------ util -- */

function CampoCopia({ valore, className }: { valore: string; className?: string }) {
  const tr = useT();
  const [copiato, setCopiato] = useState(false);
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <code className="min-w-0 flex-1 truncate rounded-input border border-line bg-surface px-3 py-2 font-mono text-label text-ink">{valore}</code>
      <Button
        variant="outline"
        size="sm"
        uppercase={false}
        iconLeft={copiato ? <Check size={13} /> : <Copy size={13} />}
        onClick={() => {
          void navigator.clipboard.writeText(valore).then(() => {
            setCopiato(true);
            setTimeout(() => setCopiato(false), 1500);
          });
        }}
      >
        {copiato ? tr("Copiata") : tr("Copia")}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------ OAuth -- */

function SezioneOauth() {
  const tr = useT();
  const [apps, setApps] = useState<OauthAppRow[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [nuova, setNuova] = useState(false);
  const [segreto, setSegreto] = useState<{ nome: string; clientId: string; clientSecret: string } | null>(null);
  const [daEliminare, setDaEliminare] = useState<OauthAppRow | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const carica = useCallback(
    () => listOauthApps().then((r) => setApps(r.apps)).catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le app.'))),
    [],
  );
  useEffect(() => {
    void carica();
  }, [carica]);

  async function nuovoSegreto(a: OauthAppRow) {
    setBusy(a.id);
    setErrore(null);
    try {
      const r = await rotateOauthSecret(a.id);
      setSegreto({ nome: a.name, clientId: a.clientId, clientSecret: r.clientSecret });
    } catch (err) {
      setErrore(friendlyError(err, 'Operazione non riuscita.'));
    } finally {
      setBusy(null);
    }
  }

  async function elimina() {
    if (!daEliminare) return;
    setBusy(daEliminare.id);
    try {
      await deleteOauthApp(daEliminare.id);
      setDaEliminare(null);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Eliminazione non riuscita.'));
    } finally {
      setBusy(null);
    }
  }

  const attive = (apps ?? []).filter((a) => !a.revokedAt);

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {segreto && (
        <Alert tone="success" className="mb-4" title={tr("Credenziali di \"{v1}\"", { v1: segreto.nome })}>
          <p className="mb-1 text-label">{tr("client_id")}</p>
          <CampoCopia valore={segreto.clientId} />
          <p className="mt-3 mb-1 text-label">{tr("client_secret — copialo adesso, non lo mostreremo più")}</p>
          <CampoCopia valore={segreto.clientSecret} />
        </Alert>
      )}

      <Card padding="md" className="mb-4">
        <CardHeader title={tr("Come funziona")} subtitle={tr("Authorization Code con PKCE. Gli utenti autorizzano la tua app da denqr.com e tu ricevi un token per la loro organizzazione.")} />
        <pre className="overflow-x-auto rounded-input bg-navy-900 p-4 text-label leading-relaxed text-white">
{`1. Manda l'utente a:
   https://denqr.com/oauth/authorize?response_type=code&client_id=CLIENT_ID
     &redirect_uri=https://tuaapp.it/callback&scope=read%20write&state=STATO
     &code_challenge=SFIDA&code_challenge_method=S256

2. Al ritorno (?code=…&state=…) scambia il codice:
   POST ${API_URL}/api/v1/oauth/token
   grant_type=authorization_code&code=…&redirect_uri=…&client_id=…
   &code_verifier=…   (oppure client_secret=… per le app server)

3. Usa il token come una chiave API:
   Authorization: Bearer dqo_…   (dura 1 ora; rinnovalo con grant_type=refresh_token)`}
        </pre>
      </Card>

      <Card padding="none">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-body font-bold text-ink">{apps ? `${attive.length} ${attive.length === 1 ? 'app' : 'app'}` : tr("Le tue app")}</p>
          <Button variant="primary" size="sm" iconLeft={<Plus size={14} />} onClick={() => setNuova(true)}>
            {tr("Nuova app")}
          </Button>
        </div>
        {!apps ? (
          <div className="space-y-2 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /></div>
        ) : attive.length === 0 ? (
          <EmptyState icon={AppWindow} title={tr("Nessuna app OAuth")} description={tr("Registra un'app se vuoi che altri utenti DenQr colleghino il loro account al tuo software.")} className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {attive.map((a) => (
              <li key={a.id} className="flex flex-wrap items-start gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-body font-bold text-ink">
                    {a.name} <Badge tone="neutral">{a.utenti} {a.utenti === 1 ? tr("utente") : tr("utenti")}</Badge>
                  </p>
                  <p className="font-mono text-label text-ink-muted">{a.clientId}</p>
                  <p className="mt-1 text-label text-ink-subtle">
                    {a.scopes.join(', ')}{' '}{tr("· redirect:")}{' '}{a.redirectUris.join(', ')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" uppercase={false} iconLeft={<RefreshCw size={13} />} loading={busy === a.id} onClick={() => void nuovoSegreto(a)}>
                    {tr("Nuovo segreto")}
                  </Button>
                  <Button variant="ghost" size="sm" uppercase={false} className="text-red-500" iconLeft={<Trash2 size={13} />} onClick={() => setDaEliminare(a)}>
                    {tr("Elimina")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {nuova && (
        <ModaleNuovaApp
          onClose={() => setNuova(false)}
          onCreata={(r) => {
            setNuova(false);
            setSegreto({ nome: r.name, clientId: r.clientId, clientSecret: r.clientSecret });
            void carica();
          }}
        />
      )}

      <Modal
        open={Boolean(daEliminare)}
        onClose={() => setDaEliminare(null)}
        title={tr("Eliminare l’app?")}
        description={tr("Tutti gli utenti che l’hanno collegata perderanno l’accesso subito.")}
        footer={
          <>
            <Button variant="outline" onClick={() => setDaEliminare(null)}>{tr("Annulla")}</Button>
            <Button variant="dark" loading={busy === daEliminare?.id} onClick={() => void elimina()}>{tr("Elimina")}{' '}{daEliminare?.name}</Button>
          </>
        }
      >
        <p className="text-body text-ink-muted">{tr("client_id e client_secret smetteranno di funzionare.")}</p>
      </Modal>
    </>
  );
}

function ModaleNuovaApp({ onClose, onCreata }: { onClose: () => void; onCreata: (r: OauthAppRow & { clientSecret: string }) => void }) {
  const tr = useT();
  const [nome, setNome] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [sito, setSito] = useState('');
  const [redirect, setRedirect] = useState('');
  const [scrittura, setScrittura] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function crea() {
    setBusy(true);
    setErrore(null);
    try {
      onCreata(
        await createOauthApp({
          name: nome.trim(),
          description: descrizione.trim() || undefined,
          websiteUrl: sito.trim() || undefined,
          redirectUris: redirect.split(/\n+/).map((u) => u.trim()).filter(Boolean),
          scopes: scrittura ? ['read', 'write'] : ['read'],
        }),
      );
    } catch (err) {
      setErrore(friendlyError(err, 'Creazione non riuscita. Controlla i campi.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={tr("Nuova app OAuth")}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{tr("Annulla")}</Button>
          <Button variant="primary" loading={busy} disabled={nome.trim().length < 2 || !redirect.trim()} onClick={() => void crea()}>{tr("Crea app")}</Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{tr(errore)}</Alert>}
        <Input label={tr("Nome dell'app")} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} hint={tr("Lo vedranno gli utenti nella schermata di autorizzazione.")} />
        <Input label={tr("Descrizione (opzionale)")} value={descrizione} onChange={(e) => setDescrizione(e.target.value)} maxLength={200} />
        <Input label={tr("Sito dell'app (opzionale)")} type="url" value={sito} onChange={(e) => setSito(e.target.value)} placeholder={tr("https://")} />
        <Textarea
          label={tr("Redirect URI")}
          value={redirect}
          onChange={(e) => setRedirect(e.target.value)}
          rows={3}
          placeholder={tr("https://tuaapp.it/callback\nhttp://localhost:3000/callback")}
          hint={tr("Uno per riga. Solo https (http ammesso su localhost per lo sviluppo).")}
        />
        <Toggle checked={scrittura} onChange={setScrittura} tone="indigo" label={tr("Chiede anche lo scope write")} description={tr("Spento = l'app potrà solo leggere.")} />
      </div>
    </Modal>
  );
}

function SezioneCollegate() {
  const tr = useT();
  const [apps, setApps] = useState<ConnectedAppRow[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const carica = useCallback(
    () => listConnectedApps().then((r) => setApps(r.app)).catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le app collegate.'))),
    [],
  );
  useEffect(() => {
    void carica();
  }, [carica]);

  async function revoca(a: ConnectedAppRow) {
    setBusy(a.id);
    setErrore(null);
    try {
      await revokeConnectedApp(a.id);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Revoca non riuscita.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      <Card padding="none">
        <div className="border-b border-line px-5 py-3.5">
          <p className="text-body font-bold text-ink">{tr("App a cui hai dato accesso a questa organizzazione")}</p>
        </div>
        {!apps ? (
          <div className="space-y-2 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /></div>
        ) : apps.length === 0 ? (
          <EmptyState icon={Link2} title={tr("Nessuna app collegata")} description={tr("Quando autorizzerai un'app di terzi ad accedere al tuo account, comparirà qui.")} className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {apps.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-body font-bold text-ink">
                    {a.name}
                    {a.websiteUrl && (
                      <a href={a.websiteUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-label font-normal text-indigo-500 hover:underline">
                        {a.websiteUrl.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                  </p>
                  <p className="text-label text-ink-subtle">
                    {a.scopes.includes('write') ? tr("Lettura e scrittura") : tr("Sola lettura")}{' '}{tr("· autorizzata il")}{' '}{formatDateTime(a.autorizzataIl)}
                    {a.ultimoUso && tr(" · ultimo uso {v1}", { v1: formatDateTime(a.ultimoUso) })}
                  </p>
                </div>
                <Button variant="outline" size="sm" uppercase={false} iconLeft={<Trash2 size={13} />} loading={busy === a.id} onClick={() => void revoca(a)}>
                  {tr("Revoca accesso")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
