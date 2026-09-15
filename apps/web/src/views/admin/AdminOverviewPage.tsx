'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Building2, CircleDollarSign, Gem, HardDrive, QrCode, ScanLine, Users } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { LineChart } from '@/components/ui/Chart';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { getAdminOverview, type AdminOverview } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatBytes, formatDateTime, formatNumber } from '@/utils/format';

function euro(cents: number): string {
  return `€${(cents / 100).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Panoramica di piattaforma: i numeri di tutti i tenant messi insieme. */
export function AdminOverviewPage() {
  const [dati, setDati] = useState<AdminOverview | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    let attivo = true;
    getAdminOverview()
      .then((res) => attivo && setDati(res))
      .catch((err) => attivo && setErrore(friendlyError(err, 'Impossibile caricare la panoramica.')));
    return () => {
      attivo = false;
    };
  }, []);

  const serie =
    dati?.serie.map((s) => ({ label: s.giorno.slice(5), value: s.scansioni })) ?? [];

  return (
    <>
      <PageHeader
        title="Panoramica piattaforma"
        description="Tutti gli utenti, le organizzazioni e le scansioni di DenQr."
      />

      {errore && (
        <Alert tone="error" className="mb-6">
          {errore}
        </Alert>
      )}

      {!dati && !errore ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[124px]" />
          ))}
        </div>
      ) : dati ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              color="var(--color-indigo-500)"
              label="Utenti registrati"
              value={formatNumber(dati.utenti.totali)}
            />
            <StatCard
              icon={Building2}
              color="var(--color-yellow-500)"
              label="Organizzazioni"
              value={formatNumber(dati.organizzazioni)}
            />
            <StatCard
              icon={QrCode}
              color="var(--color-navy-900)"
              label="QR Code creati"
              value={formatNumber(dati.qr.totali)}
            />
            <StatCard
              icon={ScanLine}
              color="var(--color-red-500)"
              label="Scansioni oggi"
              value={formatNumber(dati.scansioni.oggi)}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link href="/admin/abbonamenti" className="block">
              <StatCard
                icon={Gem}
                color="var(--color-indigo-500)"
                label="Nuovi abbonamenti (30 gg)"
                value={formatNumber(dati.business.nuoviAbbonamenti30)}
              />
            </Link>
            <Link href="/admin/pagamenti" className="block">
              <StatCard
                icon={CircleDollarSign}
                color="var(--color-green-500)"
                label="Entrate del mese"
                value={euro(dati.business.entrateMese)}
              />
            </Link>
            <Link href="/admin/pagamenti" className="block">
              <StatCard
                icon={CircleDollarSign}
                color="var(--color-yellow-500)"
                label="MRR"
                value={euro(dati.business.mrr)}
              />
            </Link>
            <Link href="/admin/monitoraggio" className="block">
              <StatCard
                icon={AlertTriangle}
                color={dati.errori.totale > 0 ? 'var(--color-red-500)' : 'var(--color-green-500)'}
                label="Errori di sistema (24 h)"
                value={formatNumber(dati.errori.totale)}
              />
            </Link>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card padding="md" className="lg:col-span-2">
              <CardHeader
                title="Scansioni — ultimi 30 giorni"
                subtitle={`${formatNumber(dati.scansioni.ultimi30)} nel periodo · ${formatNumber(dati.scansioni.ultimi7)} negli ultimi 7 giorni · ${formatNumber(dati.scansioni.totali)} in totale`}
              />
              {serie.length > 0 ? (
                <LineChart data={serie} tone="light" height={200} />
              ) : (
                <p className="py-10 text-center text-[13px] text-ink-muted">
                  Nessuna scansione registrata nel periodo.
                </p>
              )}
            </Card>

            <Card padding="md">
              <CardHeader title="Stato utenti" />
              <ul className="space-y-3 text-[13px]">
                <Riga etichetta="Email verificata" valore={dati.utenti.verificati} totale={dati.utenti.totali} />
                <Riga
                  etichetta="Non verificati"
                  valore={dati.utenti.totali - dati.utenti.verificati}
                  totale={dati.utenti.totali}
                />
                <Riga etichetta="Sospesi" valore={dati.utenti.sospesi} totale={dati.utenti.totali} tono="red" />
              </ul>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">
                    Nuovi 7gg
                  </p>
                  <p className="mt-1 text-[19px] font-extrabold text-ink">
                    {formatNumber(dati.utenti.ultimi7)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">
                    Nuovi 30gg
                  </p>
                  <p className="mt-1 text-[19px] font-extrabold text-ink">
                    {formatNumber(dati.utenti.ultimi30)}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card padding="md">
              <CardHeader title="Abbonamenti per piano" />
              <ul className="space-y-2.5">
                {dati.piani.map((p) => (
                  <li key={p.code} className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium text-ink">{p.name}</span>
                    <span className="text-[13px] text-ink-muted">
                      <b className="text-ink">{formatNumber(p.attivi)}</b> attivi
                      {p.totali !== p.attivi && ` · ${formatNumber(p.totali)} totali`}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="md">
              <CardHeader title="Da tenere d'occhio" />
              <ul className="space-y-2.5 text-[13px]">
                <li className="flex items-center justify-between">
                  <span className="text-ink">Webhook Stripe falliti (24 h)</span>
                  <b className={dati.errori.stripe24 > 0 ? 'text-red-500' : ''}>{formatNumber(dati.errori.stripe24)}</b>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink">Accessi falliti (24 h)</span>
                  <b>{formatNumber(dati.errori.loginFalliti24)}</b>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink">Ticket da lavorare</span>
                  <Link href="/admin/supporto" className="font-bold text-indigo-500 hover:underline">
                    {formatNumber(dati.errori.ticketAperti)}
                  </Link>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink">Entrate ultimi 30 giorni</span>
                  <b>{euro(dati.business.entrate30)}</b>
                </li>
              </ul>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[13px]">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">QR dinamici</p>
                  <p className="mt-1 text-[19px] font-extrabold text-ink">{formatNumber(dati.qr.dinamici)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">QR statici</p>
                  <p className="mt-1 text-[19px] font-extrabold text-ink">{formatNumber(dati.qr.statici)}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                <HardDrive size={17} className="text-ink-subtle" aria-hidden />
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">
                    Spazio file usato
                  </p>
                  <p className="text-[15px] font-bold text-ink">{formatBytes(dati.spazioBytes)}</p>
                </div>
              </div>
            </Card>

            <Card padding="none">
              <div className="px-5 pt-5">
                <CardHeader title="Ultimi iscritti" />
              </div>
              <ul className="divide-y divide-line">
                {dati.ultimiUtenti.map((u) => (
                  <li key={u.id}>
                    <Link
                      href={`/admin/utenti/${u.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-canvas"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-ink">
                          {u.name}
                        </span>
                        <span className="block truncate text-[11.5px] text-ink-muted">
                          {u.email}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        {!u.verificato && (
                          <Badge tone="yellow" className="mb-1">
                            Da verificare
                          </Badge>
                        )}
                        <span className="block text-[11px] text-ink-subtle">
                          {formatDateTime(u.createdAt)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
                {dati.ultimiUtenti.length === 0 && (
                  <li className="px-5 py-8 text-center text-[13px] text-ink-muted">
                    Nessun utente registrato.
                  </li>
                )}
              </ul>
            </Card>
          </div>
        </>
      ) : null}
    </>
  );
}

function Riga({
  etichetta,
  valore,
  totale,
  tono = 'indigo',
}: {
  etichetta: string;
  valore: number;
  totale: number;
  tono?: 'indigo' | 'red';
}) {
  const percentuale = totale === 0 ? 0 : Math.round((valore / totale) * 100);
  return (
    <li>
      <div className="flex items-center justify-between">
        <span className="text-ink">{etichetta}</span>
        <span className="text-ink-muted">
          <b className="text-ink">{formatNumber(valore)}</b> · {percentuale}%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-canvas">
        <div
          className={tono === 'red' ? 'h-full rounded-pill bg-red-500' : 'h-full rounded-pill bg-indigo-500'}
          style={{ width: `${percentuale}%` }}
        />
      </div>
    </li>
  );
}
