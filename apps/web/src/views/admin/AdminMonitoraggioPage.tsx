'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, AlertTriangle, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Table, type Column } from '@/components/ui/Table';
import { getAdminMonitoring, runAdminQrCheck, type AdminMonitoring } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatBytes, formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

type ErroreQr = NonNullable<AdminMonitoring['qr']>['errori'][number] & { id: string };

/** System → Monitoraggio: semafori dei servizi e alert. Si aggiorna da solo ogni minuto. */
export function AdminMonitoraggioPage() {
  const [dati, setDati] = useState<AdminMonitoring | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [aggiorno, setAggiorno] = useState(false);
  const [controlloQr, setControlloQr] = useState(false);

  const carica = useCallback(() => {
    setAggiorno(true);
    return getAdminMonitoring()
      .then((res) => {
        setDati(res);
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile leggere lo stato della piattaforma.')))
      .finally(() => setAggiorno(false));
  }, []);

  useEffect(() => {
    void carica();
    const t = setInterval(() => void carica(), 60_000);
    return () => clearInterval(t);
  }, [carica]);

  async function controllaQr() {
    setControlloQr(true);
    try {
      setDati(await runAdminQrCheck());
    } catch (err) {
      setErrore(friendlyError(err, 'Controllo QR non riuscito.'));
    } finally {
      setControlloQr(false);
    }
  }

  const rossi = dati?.alert.filter((a) => a.livello === 'rosso') ?? [];
  const gialli = dati?.alert.filter((a) => a.livello === 'giallo') ?? [];

  const colonneQr: Column<ErroreQr>[] = [
    {
      key: 'qr',
      header: 'QR',
      render: (e) => (
        <span className="block">
          <span className="block text-body font-semibold text-ink">{e.nome}</span>
          {e.shortCode && <span className="block font-mono text-label text-ink-subtle">{e.shortCode}</span>}
        </span>
      ),
    },
    {
      key: 'url',
      header: 'Destinazione',
      render: (e) => (
        <a href={e.url} target="_blank" rel="noopener noreferrer" className="block max-w-md truncate text-label text-indigo-500 hover:underline">
          {e.url}
        </a>
      ),
    },
    {
      key: 'stato',
      header: 'Risposta',
      render: (e) => <Badge tone="red">{typeof e.stato === 'number' ? `HTTP ${e.stato}` : e.stato}</Badge>,
    },
    {
      key: 'org',
      header: '',
      align: 'right',
      render: (e) => (
        <Link href={`/admin/qr-code?search=${encodeURIComponent(e.nome)}`} className="text-label font-semibold text-indigo-500 hover:underline">
          Apri
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Monitoraggio"
        description={dati ? `Ultimo controllo ${formatDateTime(dati.controllatoIl)}. Si aggiorna ogni minuto.` : 'Stato dei servizi della piattaforma.'}
        actions={
          <Button variant="outline" size="sm" iconLeft={<RefreshCw size={14} />} loading={aggiorno} onClick={() => void carica()}>
            Aggiorna ora
          </Button>
        }
      />

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}

      {!dati ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[96px]" />
          ))}
        </div>
      ) : (
        <>
          {dati.alert.length === 0 ? (
            <Alert tone="success" className="mb-4">
              Tutto verde: nessun problema rilevato.
            </Alert>
          ) : (
            <div className="mb-4 space-y-2">
              {[...rossi, ...gialli].map((a) => (
                <div
                  key={a.id}
                  className={cn(
                    'flex items-start gap-3 rounded-card border px-4 py-3',
                    a.livello === 'rosso' ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50',
                  )}
                >
                  {a.livello === 'rosso' ? (
                    <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" aria-hidden />
                  ) : (
                    <AlertTriangle size={18} className="mt-0.5 shrink-0 text-yellow-600" aria-hidden />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-body font-bold text-ink">{a.titolo}</p>
                    {a.dettaglio && <p className="text-label text-ink-muted">{a.dettaglio}</p>}
                  </div>
                  {a.link && (
                    <Link href={a.link} className="shrink-0 text-label font-semibold text-indigo-500 hover:underline">
                      Vai
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Servizio nome="API" ok={dati.servizi.api.ok} dettaglio="Risponde: stai leggendo questa pagina" />
            <Servizio
              nome="Database"
              ok={dati.servizi.db.ok}
              attenzione={dati.servizi.db.ms > 1500}
              dettaglio={dati.servizi.db.ok ? `Risposta in ${dati.servizi.db.ms} ms` : dati.servizi.db.errore ?? 'Non risponde'}
            />
            <Servizio
              nome="Redirect QR (qr.denqr.com)"
              ok={dati.servizi.redirect.ok}
              dettaglio={dati.servizi.redirect.ok ? `Risposta in ${dati.servizi.redirect.ms} ms` : dati.servizi.redirect.errore ?? 'Non risponde'}
            />
            <Servizio
              nome="Stripe"
              ok={dati.servizi.stripe.configurato && dati.servizi.stripe.errori24h === 0}
              attenzione={!dati.servizi.stripe.configurato}
              dettaglio={
                !dati.servizi.stripe.configurato
                  ? 'Non configurato'
                  : dati.servizi.stripe.errori24h > 0
                    ? `${dati.servizi.stripe.errori24h} webhook falliti in 24 ore`
                    : dati.servizi.stripe.ultimoEvento
                      ? `Ultimo evento ${formatDateTime(dati.servizi.stripe.ultimoEvento)}`
                      : 'Nessun evento ricevuto ancora'
              }
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
            <Metrica
              etichetta="Storage"
              valore={formatBytes(dati.servizi.storage.usatoBytes)}
              nota={`soglia ${formatBytes(dati.servizi.storage.sogliaBytes)} · ${dati.servizi.storage.driver}`}
              percentuale={Math.min(100, Math.round((dati.servizi.storage.usatoBytes / dati.servizi.storage.sogliaBytes) * 100))}
            />
            <Metrica
              etichetta="Ultimo backup"
              valore={dati.servizi.backup.etaOre === null ? 'Mai' : dati.servizi.backup.etaOre < 1 ? "meno di un'ora fa" : `${Math.round(dati.servizi.backup.etaOre)} ore fa`}
              nota={dati.servizi.backup.ultimo ? formatDateTime(dati.servizi.backup.ultimo) : 'Crea il primo dalla pagina Backup'}
              rosso={dati.servizi.backup.etaOre === null || dati.servizi.backup.etaOre > 36}
            />
            <Metrica
              etichetta="Scansioni ultima ora"
              valore={formatNumber(dati.servizi.scansioni.ultimaOra)}
              nota={`media ${dati.servizi.scansioni.mediaOraria}/ora negli ultimi 7 giorni`}
            />
            <Metrica
              etichetta="Accessi falliti (1 ora)"
              valore={formatNumber(dati.servizi.login.falliti1h)}
              nota="password sbagliate e account inesistenti"
              rosso={dati.servizi.login.falliti1h >= 20}
            />
          </div>

          <Card padding="none" className="mt-4" id="qr">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
              <CardHeader
                title="Destinazioni dei QR dinamici"
                subtitle={
                  dati.qr
                    ? `${formatNumber(dati.qr.totali)} destinazioni controllate il ${formatDateTime(dati.qr.controllatoIl)} · ${dati.qr.errori.length} con errore`
                    : 'Il controllo automatico gira ogni 6 ore.'
                }
              />
              <Button variant="outline" size="sm" iconLeft={<Activity size={14} />} loading={controlloQr} onClick={controllaQr}>
                Controlla adesso
              </Button>
            </div>
            {dati.qr && dati.qr.errori.length > 0 ? (
              <Table columns={colonneQr} rows={dati.qr.errori.map((e) => ({ ...e, id: e.qrId }))} />
            ) : (
              <p className="px-5 pb-5 text-body text-ink-muted">
                {dati.qr ? 'Tutte le destinazioni rispondono correttamente.' : 'Nessun controllo eseguito ancora.'}
              </p>
            )}
          </Card>
        </>
      )}
    </>
  );
}

function Servizio({ nome, ok, attenzione, dettaglio }: { nome: string; ok: boolean; attenzione?: boolean; dettaglio: string }) {
  const Icona = ok && !attenzione ? CheckCircle2 : ok ? AlertTriangle : XCircle;
  const colore = ok && !attenzione ? 'text-green-500' : ok ? 'text-yellow-600' : 'text-red-500';
  return (
    <Card padding="md">
      <div className="flex items-start gap-3">
        <Icona size={20} className={cn('mt-0.5 shrink-0', colore)} aria-hidden />
        <div className="min-w-0">
          <p className="text-body font-bold text-ink">{nome}</p>
          <p className="text-label text-ink-muted">{dettaglio}</p>
        </div>
      </div>
    </Card>
  );
}

function Metrica({ etichetta, valore, nota, percentuale, rosso }: { etichetta: string; valore: string; nota?: string; percentuale?: number; rosso?: boolean }) {
  return (
    <Card padding="md">
      <p className="text-label font-bold tracking-[0.08em] text-ink-subtle uppercase">{etichetta}</p>
      <p className={cn('mt-1 text-[22px] font-black', rosso ? 'text-red-500' : 'text-ink')}>{valore}</p>
      {nota && <p className="text-label text-ink-muted">{nota}</p>}
      {percentuale !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-canvas">
          <div className={cn('h-full rounded-pill', percentuale >= 90 ? 'bg-red-500' : percentuale >= 70 ? 'bg-yellow-500' : 'bg-indigo-500')} style={{ width: `${percentuale}%` }} />
        </div>
      )}
    </Card>
  );
}
