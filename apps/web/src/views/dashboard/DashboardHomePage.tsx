'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Globe, QrCode, ScanLine, Users } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { QR_STATUS_LABEL } from '@/mock/qrCodes';
import { listQrCodes } from '@/services/qrCodesService';
import { getOverview, type AnalyticsOverview } from '@/services/analyticsService';
import { friendlyError } from '@/lib/api';
import type { QrCodeRecord } from '@/types/qr';
import { formatDateTime, formatNumber } from '@/utils/format';

const STATUS_TONE = { active: 'green', paused: 'yellow', expired: 'neutral' } as const;
const DEVICE_COLORS: Record<string, string> = {
  mobile: '#FDB312',
  desktop: '#1B374F',
  tablet: '#64748B',
};

/** Panoramica della dashboard: totali, grafici, top QR e scansioni recenti, tutti reali. */
export function DashboardHomePage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [topQr, setTopQr] = useState<QrCodeRecord[]>([]);
  const [totalQr, setTotalQr] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getOverview(),
      listQrCodes({ sort: 'scans' }),
    ])
      .then(([ov, all]) => {
        if (!active) return;
        setOverview(ov);
        setTopQr(all.slice(0, 5));
        setTotalQr(all.length);
      })
      .catch((err) => {
        if (active) setError(friendlyError(err, 'Impossibile caricare la panoramica.'));
      });
    return () => {
      active = false;
    };
  }, []);

  const series = overview?.series.map((s) => ({ label: s.date.slice(5), value: s.scans })) ?? [];
  const devices =
    overview?.devices
      .filter((d) => d.type)
      .map((d) => ({
        label: d.type === 'mobile' ? 'Mobile' : d.type === 'desktop' ? 'Desktop' : 'Tablet',
        value: d.scans,
        color: DEVICE_COLORS[d.type ?? ''] ?? '#94A3B8',
      })) ?? [];

  return (
    <>
      <PageHeader
        title="Panoramica"
        description="Un colpo d’occhio sulle performance dei tuoi QR Code."
        actions={
          <ButtonLink
            to="/genera"
            variant="primary"
            size="md"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            Nuovo QR Code
          </ButtonLink>
        }
      />

      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <StatCard
            icon={QrCode}
            color="#3D5DF9"
            label="QR Code creati"
            value={totalQr === null ? '—' : formatNumber(totalQr)}
          />
        </li>
        <li>
          <StatCard
            icon={ScanLine}
            color="#FDB312"
            label="Scansioni totali"
            value={overview ? formatNumber(overview.totals.scans) : '—'}
          />
        </li>
        <li>
          <StatCard
            icon={Users}
            color="#22C55E"
            label="Scansioni uniche"
            value={overview ? formatNumber(overview.totals.uniqueScans) : '—'}
          />
        </li>
        <li>
          <StatCard
            icon={Globe}
            color="#FD292C"
            label="Ultimi 7 giorni"
            value={overview ? formatNumber(overview.totals.last7Days) : '—'}
          />
        </li>
      </ul>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card padding="md">
          <CardHeader
            title="Scansioni ultimi 30 giorni"
            action={
              <Link
                href="/dashboard/analytics"
                className="text-[12.5px] font-semibold text-indigo-500 hover:underline"
              >
                Dettagli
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
          <CardHeader title="Dispositivi" />
          {overview ? (
            devices.length > 0 ? (
              <DonutChart slices={devices} tone="light" size={140} />
            ) : (
              <p className="text-[13px] text-ink-muted">Ancora nessuna scansione registrata.</p>
            )
          ) : (
            <Skeleton className="h-36 w-36 rounded-pill" />
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card padding="none">
          <div className="p-5 pb-0">
            <CardHeader
              title="QR Code più scansionati"
              action={
                <Link
                  href="/dashboard/qr-code"
                  className="text-[12.5px] font-semibold text-indigo-500 hover:underline"
                >
                  Vedi tutti
                </Link>
              }
            />
          </div>
          {topQr.length === 0 ? (
            <p className="px-5 pb-5 text-[13px] text-ink-muted">
              Non hai ancora nessun QR Code.{' '}
              <Link href="/genera" className="font-semibold text-indigo-500 hover:underline">
                Creane uno
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {topQr.map((qr) => {
                const type = QR_TYPES_BY_ID.get(qr.typeId);
                return (
                  <li key={qr.id} className="flex items-center gap-3 px-5 py-3.5">
                    {type && <IconTile icon={type.icon} color={type.color} size="md" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink">
                        {qr.name}
                      </p>
                      <p className="truncate text-[12px] text-ink-muted">{qr.target}</p>
                    </div>
                    <Badge tone={STATUS_TONE[qr.status]}>
                      {QR_STATUS_LABEL[qr.status]}
                    </Badge>
                    <p className="w-20 text-right text-[13px] font-bold text-ink">
                      {formatNumber(qr.scans)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card padding="none">
          <div className="p-5 pb-0">
            <CardHeader title="Scansioni recenti" />
          </div>
          {!overview || overview.recentScans.length === 0 ? (
            <p className="px-5 pb-5 text-[13px] text-ink-muted">
              {overview ? 'Ancora nessuna scansione registrata.' : 'Caricamento…'}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {overview.recentScans.map((s) => (
                <li key={s.id} className="px-5 py-3.5">
                  <p className="truncate text-[13px] font-semibold text-ink">{s.qrName}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {[s.city, s.device].filter(Boolean).join(' · ') || 'Origine sconosciuta'} ·{' '}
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
