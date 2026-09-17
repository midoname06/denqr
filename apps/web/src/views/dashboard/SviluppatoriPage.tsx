'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Plus, Radio, Send, Trash2, Webhook, Zap } from 'lucide-react';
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
  createWebhook,
  deleteWebhook,
  getDeveloperUsage,
  listApiEvents,
  listApiKeys,
  listWebhooks,
  revokeApiKey,
  testWebhook,
  updateWebhook,
  type ApiEventRow,
  type ApiKeyRow,
  type DeveloperUsage,
  type Scope,
  type WebhookRow,
} from '@/services/developerService';
import { formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

const DESCRIZIONE_EVENTO: Record<string, string> = {
  'qr.created': 'Un QR Code è stato creato',
  'qr.updated': 'Un QR Code è stato modificato',
  'qr.destination_changed': 'La destinazione di un QR dinamico è cambiata',
  'qr.archived': 'Un QR Code è finito nel cestino',
  'qr.deleted': 'Un QR Code è stato eliminato',
  'qr.scanned': 'Qualcuno ha scansionato un QR dinamico',
};

type Tab = 'chiavi' | 'webhook' | 'eventi';

/** Dashboard → API & Webhook: chiavi, webhook in uscita, log eventi e quota. */
export function SviluppatoriPage() {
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
        title="API & Webhook"
        description="Integra DenQr nel tuo software: crea QR, cambia destinazioni e ricevi le scansioni in tempo reale."
      />

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}

      {uso && !uso.api ? (
        <Card padding="lg">
          <EmptyState
            icon={KeyRound}
            title="L’API è inclusa dal piano Starter"
            description="Con Starter hai 500 richieste al mese, con Pro 3.000, con Business ed Enterprise nessun limite. Webhook inclusi."
            action={<ButtonLink to="/prezzi" variant="primary">Vedi i piani</ButtonLink>}
          />
        </Card>
      ) : (
        <>
          <div className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Card padding="md">
              <CardHeader title="Come iniziare" subtitle="Ogni richiesta porta la chiave nell'header Authorization." />
              <pre className="overflow-x-auto rounded-input bg-navy-900 p-4 text-[12.5px] leading-relaxed text-white">
{`curl ${API_URL}/api/v1/qr \\
  -H "Authorization: Bearer dq_xxxxxxxxxxxx_yyyyyyyy"

curl -X POST ${API_URL}/api/v1/qr \\
  -H "Authorization: Bearer dq_..." \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Menu tavolo 4","type":"website","mode":"dynamic","payload":{"url":"https://esempio.it"}}'`}
              </pre>
              <p className="mt-3 text-[12.5px] text-ink-muted">
                Le rotte sono le stesse della dashboard: <code className="font-mono">/api/v1/qr</code>, <code className="font-mono">/api/v1/folders</code>,{' '}
                <code className="font-mono">/api/v1/analytics</code>. Una chiave in sola lettura non può fare POST, PATCH o DELETE.
              </p>
            </Card>
            <Card padding="md">
              <CardHeader title="Consumo del mese" />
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
            ]}
          />

          {tab === 'chiavi' && <SezioneChiavi />}
          {tab === 'webhook' && <SezioneWebhook eventi={uso?.eventi ?? []} abilitati={uso?.webhooks ?? false} />}
          {tab === 'eventi' && <SezioneEventi />}
        </>
      )}
    </>
  );
}

function Quota({ uso }: { uso: DeveloperUsage }) {
  const { quota } = uso;
  const pct = quota.limit ? Math.min(100, Math.round((quota.used / quota.limit) * 100)) : 0;
  return (
    <div>
      <div className="flex items-end justify-between">
        <span className="text-[26px] leading-none font-extrabold text-ink tabular-nums">{formatNumber(quota.used)}</span>
        <span className="text-[12.5px] text-ink-muted">{quota.limit === null ? 'richieste · illimitate' : `di ${formatNumber(quota.limit)} richieste`}</span>
      </div>
      {quota.limit !== null && (
        <div className="mt-3 h-2 overflow-hidden rounded-pill bg-canvas">
          <div className={cn('h-full rounded-pill', pct >= 90 ? 'bg-red-500' : 'bg-yellow-500')} style={{ width: `${pct}%` }} />
        </div>
      )}
      <p className="mt-2 text-[12px] text-ink-subtle">
        Si azzera il primo del mese · massimo {uso.alMinuto} al minuto
      </p>
    </div>
  );
}

/* ----------------------------------------------------------- chiavi -- */

function SezioneChiavi() {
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
      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      {appenaCreata && (
        <Alert tone="success" className="mb-4" title={`Chiave "${appenaCreata.nome}" creata`}>
          <p>Copiala adesso: per sicurezza non la mostreremo più.</p>
          <CampoCopia valore={appenaCreata.chiave} className="mt-2" />
        </Alert>
      )}

      <Card padding="none">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-[13px] font-bold text-ink">
            {chiavi ? `${attive.length} ${attive.length === 1 ? 'chiave attiva' : 'chiavi attive'}` : 'Chiavi'}
          </p>
          <Button variant="primary" size="sm" iconLeft={<Plus size={14} />} onClick={() => setNuova(true)}>
            Nuova chiave
          </Button>
        </div>
        {!chiavi ? (
          <div className="space-y-2 p-5">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        ) : chiavi.length === 0 ? (
          <EmptyState icon={KeyRound} title="Nessuna chiave ancora" description="Crea la prima chiave per chiamare l’API dal tuo software." className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {chiavi.map((k) => (
              <li key={k.id} className={cn('flex flex-wrap items-center gap-3 px-5 py-3.5', k.revokedAt && 'opacity-60')}>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-bold text-ink">
                    {k.name}{' '}
                    <span className="font-mono text-[12px] font-normal text-ink-muted">{k.prefix}_••••••••</span>
                  </p>
                  <p className="text-[12px] text-ink-subtle">
                    {k.scopes.includes('write') ? 'Lettura e scrittura' : 'Sola lettura'} · creata il {formatDateTime(k.createdAt)}
                    {k.lastUsedAt && ` · ultimo uso ${formatDateTime(k.lastUsedAt)}`}
                  </p>
                </div>
                {k.revokedAt ? (
                  <Badge tone="neutral">Revocata</Badge>
                ) : (
                  <Button variant="outline" size="sm" uppercase={false} iconLeft={<Trash2 size={13} />} onClick={() => setDaRevocare(k)}>
                    Revoca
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
        title="Revocare la chiave?"
        description="Le integrazioni che la usano smetteranno di funzionare subito. Non si può annullare."
        footer={
          <>
            <Button variant="outline" onClick={() => setDaRevocare(null)}>Annulla</Button>
            <Button variant="dark" loading={busy} onClick={() => void revoca()}>Revoca {daRevocare?.name}</Button>
          </>
        }
      >
        <p className="text-[13px] text-ink-muted">Potrai crearne una nuova in qualsiasi momento.</p>
      </Modal>
    </>
  );
}

function ModaleNuovaChiave({ onClose, onCreata }: { onClose: () => void; onCreata: (r: ApiKeyRow & { chiave: string }) => void }) {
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
      title="Nuova chiave API"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Annulla</Button>
          <Button variant="primary" loading={busy} disabled={nome.trim().length < 2} onClick={() => void crea()}>Crea chiave</Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{errore}</Alert>}
        <Input label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Es. Gestionale magazzino" maxLength={60} hint="Serve solo a te, per riconoscerla." />
        <Toggle
          checked={scrittura}
          onChange={setScrittura}
          tone="indigo"
          label="Può creare e modificare"
          description="Spento = sola lettura: può leggere QR e statistiche ma non cambiare nulla."
        />
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------- webhook -- */

function SezioneWebhook({ eventi, abilitati }: { eventi: string[]; abilitati: boolean }) {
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
      if (r.ok) setAvviso(`Test riuscito: ${h.url} ha risposto ${r.status} in ${r.ms} ms.`);
      else setErrore(`Test fallito: ${r.errore ?? 'nessuna risposta'}${r.status ? ` (HTTP ${r.status})` : ''}.`);
    } catch (err) {
      setErrore(friendlyError(err, 'Test non riuscito.'));
    } finally {
      setBusy(null);
    }
  }

  if (!abilitati) {
    return (
      <Card padding="lg">
        <EmptyState icon={Webhook} title="I webhook non sono inclusi nel tuo piano" description="Passa a un piano che li include per ricevere gli eventi sul tuo server." action={<ButtonLink to="/prezzi" variant="primary">Vedi i piani</ButtonLink>} />
      </Card>
    );
  }

  return (
    <>
      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{avviso}</Alert>}
      {segreto && (
        <Alert tone="success" className="mb-4" title="Webhook creato">
          <p>Questo è il segreto per verificare la firma <code className="font-mono">X-DenQr-Signature</code>. Copialo adesso: non lo mostreremo più.</p>
          <CampoCopia valore={segreto.secret} className="mt-2" />
        </Alert>
      )}

      <Card padding="none">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-[13px] font-bold text-ink">Endpoint</p>
          <Button variant="primary" size="sm" iconLeft={<Plus size={14} />} onClick={() => setNuovo(true)}>
            Nuovo webhook
          </Button>
        </div>
        {!hooks ? (
          <div className="space-y-2 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /></div>
        ) : hooks.length === 0 ? (
          <EmptyState icon={Webhook} title="Nessun webhook" description="Aggiungi un URL https del tuo server: ti mandiamo un POST firmato a ogni evento scelto." className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {hooks.map((h) => (
              <li key={h.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[13px] font-semibold text-ink">{h.url}</p>
                    {h.description && <p className="text-[12.5px] text-ink-muted">{h.description}</p>}
                    <p className="mt-1 flex flex-wrap gap-1.5">
                      {h.events.map((e) => (
                        <Badge key={e} tone="indigo">{e}</Badge>
                      ))}
                    </p>
                    <p className="mt-1.5 text-[12px] text-ink-subtle">
                      {h.lastDeliveryAt ? `Ultima consegna ${formatDateTime(h.lastDeliveryAt)}` : 'Nessuna consegna ancora'}
                      {h.failures > 0 && ` · ${h.failures} fallimenti di fila`}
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
                      Test
                    </Button>
                    <Button variant="ghost" size="sm" uppercase={false} className="text-red-500" iconLeft={<Trash2 size={13} />} onClick={() => setDaEliminare(h)}>
                      Elimina
                    </Button>
                  </div>
                </div>
                {!h.active && h.failures >= 20 && (
                  <p className="mt-2 text-[12px] text-red-500">Spento automaticamente dopo 20 consegne fallite. Controlla l’endpoint e riattivalo.</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="mt-4 text-[12.5px] text-ink-muted">
        Ogni consegna è un POST JSON con gli header <code className="font-mono">X-DenQr-Event</code> e{' '}
        <code className="font-mono">X-DenQr-Signature</code> (<code className="font-mono">t=…,v1=HMAC-SHA256(segreto, t + "." + body)</code>). Rispondi 2xx entro 10 secondi; altrimenti riproviamo 5 volte con attese crescenti.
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
        title="Eliminare il webhook?"
        description={daEliminare?.url}
        footer={
          <>
            <Button variant="outline" onClick={() => setDaEliminare(null)}>Annulla</Button>
            <Button
              variant="dark"
              loading={busy === daEliminare?.id}
              onClick={() => daEliminare && void azione(daEliminare.id, () => deleteWebhook(daEliminare.id), 'Webhook eliminato.').then(() => setDaEliminare(null))}
            >
              Elimina
            </Button>
          </>
        }
      >
        <p className="text-[13px] text-ink-muted">Le consegne in attesa verranno scartate.</p>
      </Modal>
    </>
  );
}

function ModaleNuovoWebhook({ eventi, onClose, onCreato }: { eventi: string[]; onClose: () => void; onCreato: (r: WebhookRow & { secret: string }) => void }) {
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
      title="Nuovo webhook"
      description="Un URL https pubblico del tuo server. Riceverà un POST firmato per ogni evento scelto."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Annulla</Button>
          <Button variant="primary" loading={busy} disabled={!url.trim() || scelti.size === 0} onClick={() => void crea()}>Crea webhook</Button>
        </>
      }
    >
      <div className="space-y-4">
        {errore && <Alert tone="error">{errore}</Alert>}
        <Input label="URL" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://tuoserver.it/denqr/webhook" />
        <Input label="Descrizione (opzionale)" value={descrizione} onChange={(e) => setDescrizione(e.target.value)} maxLength={120} placeholder="Es. CRM produzione" />
        <div>
          <p className="mb-2 text-[13px] font-medium text-ink">Eventi</p>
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
                    <span className="font-mono text-[12.5px] font-semibold text-ink">{e}</span>
                    <span className="ml-2 text-[12.5px] text-ink-muted">{DESCRIZIONE_EVENTO[e] ?? ''}</span>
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
      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      <Card padding="none">
        <div className="border-b border-line px-5 py-3.5">
          <p className="text-[13px] font-bold text-ink">Ultimi eventi{dati ? ` · ${formatNumber(dati.totale)} negli ultimi 30 giorni` : ''}</p>
        </div>
        {!dati ? (
          <div className="space-y-2 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" /></div>
        ) : dati.righe.length === 0 ? (
          <EmptyState icon={Zap} title="Ancora nessun evento" description="Crea o scansiona un QR dinamico: comparirà qui, e partirà ai webhook che lo ascoltano." className="py-10" />
        ) : (
          <ul className="divide-y divide-line">
            {dati.righe.map((e) => {
              const ok = e.deliveries.filter((d) => d.status === 'success').length;
              const ko = e.deliveries.filter((d) => d.status === 'failed').length;
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => setAperto(e)} className="flex w-full flex-wrap items-center gap-3 px-5 py-3 text-left hover:bg-canvas">
                    <span className="font-mono text-[12.5px] font-semibold text-ink">{e.type}</span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">{riassunto(e)}</span>
                    <span className="text-[12px] text-ink-subtle">{formatDateTime(e.createdAt)}</span>
                    {e.deliveries.length > 0 && (
                      <Badge tone={ko > 0 ? 'red' : ok === e.deliveries.length ? 'green' : 'yellow'}>
                        {ok}/{e.deliveries.length} consegnati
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
            <pre className="max-h-[360px] overflow-auto rounded-input bg-navy-900 p-4 text-[12px] leading-relaxed text-white">
              {JSON.stringify({ id: aperto.id, type: aperto.type, created_at: aperto.createdAt, data: aperto.payload }, null, 2)}
            </pre>
            {aperto.deliveries.length > 0 && (
              <ul className="space-y-1.5 text-[12.5px]">
                {aperto.deliveries.map((d) => (
                  <li key={d.id} className="flex items-center gap-2">
                    <Badge tone={d.status === 'success' ? 'green' : d.status === 'failed' ? 'red' : 'yellow'}>{d.status}</Badge>
                    <span className="text-ink-muted">
                      {d.attempts} {d.attempts === 1 ? 'tentativo' : 'tentativi'}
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
  const [copiato, setCopiato] = useState(false);
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <code className="min-w-0 flex-1 truncate rounded-input border border-line bg-surface px-3 py-2 font-mono text-[12.5px] text-ink">{valore}</code>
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
        {copiato ? 'Copiata' : 'Copia'}
      </Button>
    </div>
  );
}
