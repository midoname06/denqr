'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Plus, QrCode, ScanLine, Sparkles } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { DonutChart, LineChart, Sparkline } from '@/components/ui/Chart';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { QrPreview } from '@/components/qr/QrPreview';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { motivoChiusura } from '@qrv/core';
import { QR_STATUS_LABEL } from '@/mock/qrCodes';
import { useSession } from '@/hooks/useSession';
import { listQrCodes } from '@/services/qrCodesService';
import { getOverview, type AnalyticsOverview } from '@/services/analyticsService';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import type { QrCodeRecord } from '@/types/qr';
import { CHART_FALLBACK, DEVICE_COLORS } from '@/lib/chartColors';
import { formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

const STATUS_TONE = { active: 'green', paused: 'yellow', expired: 'neutral' } as const;

/**
 * Panoramica della dashboard.
 *
 * Tre riquadri in testa rispondono alle tre domande che un utente si fa
 * appena entra: che piano ho e quanto mi resta, quante scansioni ho fatto,
 * quanti QR dinamici posso ancora creare. Sotto, l'andamento e i codici.
 * Tutti i numeri sono reali: nessun segnaposto.
 */
export function DashboardHomePage() {
  const tr = useT();
  const { me } = useSession({ redirect: false });
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [qrCodes, setQrCodes] = useState<QrCodeRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getOverview(), listQrCodes({ sort: 'scans' })])
      .then(([ov, all]) => {
        if (!active) return;
        setOverview(ov);
        setQrCodes(all);
      })
      .catch((err) => {
        if (active) setError(friendlyError(err, 'Impossibile caricare la panoramica.'));
      });
    return () => {
      active = false;
    };
  }, []);

  const nome = me?.user.name.split(' ')[0] ?? '';
  const quota = me?.entitlements.quotas.dynamic_qr;
  const piano = me?.entitlements;
  const dinamiciAttivi = qrCodes?.filter((q) => q.mode === 'dynamic' && q.status === 'active').length;
  const topQr = qrCodes?.slice(0, 5) ?? [];

  const series = overview?.series.map((s) => ({ label: s.date.slice(5), value: s.scans })) ?? [];
  const sparkline = overview?.series.slice(-14).map((s) => s.scans) ?? [];
  const devices =
    overview?.devices
      .filter((d) => d.type)
      .map((d) => ({
        label: d.type === 'mobile' ? 'Mobile' : d.type === 'desktop' ? 'Desktop' : 'Tablet',
        value: d.scans,
        color: DEVICE_COLORS[d.type ?? ''] ?? CHART_FALLBACK,
      })) ?? [];

  const quotaPiena = Boolean(quota && quota.limit !== null && quota.remaining === 0);

  return (
    <>
      {/* ------------------------------------------------------- saluto -- */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-display-app text-ink">
            {nome ? tr("Ciao, {v1}", { v1: nome }) : tr("Panoramica")}
          </h1>
          <p className="mt-1 text-body text-ink-muted">
            {tr("Ecco come stanno andando i tuoi QR Code.")}
          </p>
        </div>
        <ButtonLink
          to="/genera"
          variant="primary"
          size="md"
          iconLeft={<Plus size={15} strokeWidth={2.5} />}
        >
          {tr("Nuovo QR Code")}
        </ButtonLink>
      </div>

      {error && (
        <Alert tone="error" className="mb-4">
          {tr(error)}
        </Alert>
      )}

      {/* ----------------------------------------- tre riquadri in testa -- */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Piano: l'unico riquadro scuro, perché è l'unico che chiede
            un'azione (passare di piano) invece di riportare un numero. */}
        <Card tone="dark" padding="md" className="relative overflow-hidden bg-navy-900">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-pill bg-yellow-500/15"
          />
          <p className="text-label font-semibold text-white/60">{tr("Il tuo piano")}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <p className="text-[24px] leading-none font-extrabold">{tr(piano?.planName) ?? '—'}</p>
            <Badge tone="green">{tr("Attivo")}</Badge>
          </div>

          {quota && (
            <>
              <p className="mt-4 text-label text-white/70">
                {quota.limit === null
                  ? tr("{v1} QR dinamici creati, senza limite", { v1: formatNumber(quota.used) })
                  : tr("{v1} di {v2} QR dinamici usati", { v1: quota.used, v2: quota.limit })}
              </p>
              {quota.limit !== null && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-pill bg-white/15">
                  <div
                    className={cn(
                      'h-full rounded-pill transition-[width] duration-300',
                      quotaPiena ? 'bg-red-500' : 'bg-yellow-500',
                    )}
                    style={{ width: `${Math.min(100, (quota.used / Math.max(1, quota.limit)) * 100)}%` }}
                  />
                </div>
              )}
            </>
          )}

          {piano && !me?.user.isAdmin && (
            <ButtonLink
              to={piano.planCode === 'free' ? '/prezzi' : '/dashboard/fatturazione'}
              variant={piano.planCode === 'free' ? 'primary' : 'onDark'}
              size="sm"
              className="mt-5"
              iconRight={<ArrowRight size={14} strokeWidth={2.5} />}
            >
              {piano.planCode === 'free' ? tr("Passa a un piano superiore") : tr("Gestisci piano")}
            </ButtonLink>
          )}
        </Card>

        {/* Scansioni totali */}
        <Card padding="md" className="flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-label font-semibold text-ink-muted">{tr("Scansioni totali")}</p>
              <p className="mt-1 text-[32px] leading-none font-extrabold tracking-[-0.02em] text-ink">
                {overview ? formatNumber(overview.totals.scans) : '—'}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-input bg-yellow-100 text-yellow-600">
              <ScanLine size={19} aria-hidden />
            </span>
          </div>

          {overview ? (
            <p className="mt-3 flex items-center gap-1.5 text-label text-ink-muted">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-bold',
                  overview.totals.last7Days > 0 ? 'text-green-500' : 'text-ink-subtle',
                )}
              >
                {overview.totals.last7Days > 0 && <ArrowUpRight size={13} strokeWidth={2.5} />}
                {formatNumber(overview.totals.last7Days)}
              </span>
              {tr("negli ultimi 7 giorni ·")}{' '}{formatNumber(overview.totals.uniqueScans)}{' '}{tr("uniche")}
            </p>
          ) : (
            <Skeleton className="mt-3 h-4 w-40" />
          )}

          <div className="mt-auto pt-4">
            {sparkline.some((v) => v > 0) ? (
              <Sparkline data={sparkline} />
            ) : (
              <p className="text-label text-ink-subtle">
                {tr("Le prime scansioni compariranno qui.")}
              </p>
            )}
          </div>
        </Card>

        {/* QR dinamici: attivi e rimanenti, come li conta il piano. */}
        <Card padding="md" className="flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <p className="text-label font-semibold text-ink-muted">{tr("QR Code dinamici")}</p>
            <span className="flex size-10 items-center justify-center rounded-input bg-indigo-100 text-indigo-500">
              <QrCode size={19} aria-hidden />
            </span>
          </div>

          <div className="mt-1 flex items-end gap-6">
            <div>
              <p className="text-[32px] leading-none font-extrabold tracking-[-0.02em] text-ink">
                {dinamiciAttivi === undefined ? '—' : tr(dinamiciAttivi)}
              </p>
              <p className="mt-1 text-label text-ink-muted">{tr("attivi")}</p>
            </div>
            <div className="h-9 w-px bg-line" aria-hidden />
            <div>
              <p
                className={cn(
                  'text-[32px] leading-none font-extrabold tracking-[-0.02em]',
                  quotaPiena ? 'text-red-500' : 'text-ink',
                )}
              >
                {!quota ? '—' : quota.limit === null ? '∞' : quota.remaining}
              </p>
              <p className="mt-1 text-label text-ink-muted">{tr("rimanenti")}</p>
            </div>
          </div>

          <div className="mt-auto pt-4">
            {quotaPiena ? (
              <ButtonLink
                to="/prezzi"
                variant="outline"
                size="sm"
                uppercase={false}
                iconLeft={<Sparkles size={14} />}
              >
                {tr("Aumenta il limite")}
              </ButtonLink>
            ) : (
              <ButtonLink
                to="/genera"
                variant="outline"
                size="sm"
                uppercase={false}
                iconRight={<ArrowRight size={14} strokeWidth={2.5} />}
              >
                {tr("Crea un QR dinamico")}
              </ButtonLink>
            )}
          </div>
        </Card>
      </div>

      {/* ------------------------------------------- andamento + device -- */}
      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card padding="md">
          <CardHeader
            title={tr("Scansioni negli ultimi 30 giorni")}
            action={
              <Link
                href="/dashboard/analytics"
                className="text-label font-semibold text-indigo-500 hover:underline"
              >
                {tr("Tutte le statistiche")}
              </Link>
            }
          />
          {overview ? (
            <LineChart data={series} tone="light" height={220} />
          ) : (
            <Skeleton className="h-[220px] w-full" />
          )}
        </Card>

        <Card padding="md">
          <CardHeader title={tr("Dispositivi")} />
          {overview ? (
            devices.length > 0 ? (
              <DonutChart slices={devices} tone="light" size={140} />
            ) : (
              <p className="text-body text-ink-muted">
                {tr("Quando qualcuno scansionerà un tuo QR dinamico, qui vedrai da che dispositivo lo ha fatto.")}
              </p>
            )
          ) : (
            <Skeleton className="h-36 w-36 rounded-pill" />
          )}
        </Card>
      </div>

      {/* ------------------------------------- i tuoi QR + scansioni recenti -- */}
      {/* `minmax(0, …)`: una colonna `auto` cresce fino alla riga più lunga (un URL
          di destinazione), e su mobile la card usciva dallo schermo. */}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card padding="none">
          <div className="p-5 pb-0">
            <CardHeader
              title={tr("I tuoi QR Code più scansionati")}
              action={
                <Link
                  href="/dashboard/qr-code"
                  className="text-label font-semibold text-indigo-500 hover:underline"
                >
                  {tr("Vedi tutti")}
                </Link>
              }
            />
          </div>

          {qrCodes === null ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : topQr.length === 0 ? (
            <div className="px-5 pb-6 pt-2">
              <p className="text-body text-ink-muted">
                {tr("Non hai ancora nessun QR Code. Il primo si crea in meno di un minuto.")}
              </p>
              <ButtonLink to="/genera" variant="primary" size="sm" className="mt-3">
                {tr("Crea il primo QR Code")}
              </ButtonLink>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {topQr.map((qr) => {
                const type = QR_TYPES_BY_ID.get(qr.typeId);
                return (
                  <li key={qr.id} className="flex items-center gap-3 px-5 py-3 sm:gap-4">
                    <div className="shrink-0 rounded-input border border-line bg-white p-1">
                      <QrPreview
                        matrix={buildQrPreview(qr)?.matrix}
                        payload={qr.id}
                        design={qr.design}
                        size={44}
                        showBrackets={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-body font-semibold break-words text-ink">{qr.name}</p>
                      <p className="truncate text-label text-ink-muted">
                        {tr(type?.name) ?? qr.typeId} · {qr.target}
                      </p>
                    </div>
                    {qr.status === 'active' && qr.typeId === 'denqrform' && motivoChiusura((qr.payload ?? {}) as { closesAt?: string; closed?: boolean }) ? (
                      <Badge tone={motivoChiusura((qr.payload ?? {}) as { closesAt?: string; closed?: boolean }) === 'manuale' ? 'red' : 'yellow'} className="max-sm:hidden">
                        {tr(motivoChiusura((qr.payload ?? {}) as { closesAt?: string; closed?: boolean }) === 'manuale' ? 'Chiuso' : 'Scaduto')}
                      </Badge>
                    ) : (
                      <Badge tone={STATUS_TONE[qr.status]} className="max-sm:hidden">
                        {tr(QR_STATUS_LABEL[qr.status])}
                      </Badge>
                    )}
                    <div className="w-16 text-right">
                      <p className="text-body leading-none font-extrabold text-ink">
                        {formatNumber(qr.scans)}
                      </p>
                      <p className="mt-0.5 text-label text-ink-subtle">{tr("scansioni")}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card padding="none">
          <div className="p-5 pb-0">
            <CardHeader title={tr("Scansioni recenti")} />
          </div>
          {!overview ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : overview.recentScans.length === 0 ? (
            <p className="px-5 pb-6 pt-2 text-body text-ink-muted">
              {tr("Ancora nessuna scansione registrata.")}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {overview.recentScans.map((s) => (
                <li key={s.id} className="px-5 py-3">
                  <p className="truncate text-body font-semibold text-ink">{s.qrName}</p>
                  <p className="mt-0.5 text-label text-ink-muted">
                    {[s.city, s.device].filter(Boolean).join(' · ') || tr("Origine sconosciuta")} ·{' '}
                    {formatDateTime(s.at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
