'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, Globe, MapPin, ScanLine, Users } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Select } from '@/components/ui/Field';
import { Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { listQrCodes } from '@/services/qrCodesService';
import { getOverview, type AnalyticsOverview } from '@/services/analyticsService';
import { apiBlob, friendlyError, saveBlob } from '@/lib/api';
import type { QrCodeRecord } from '@/types/qr';
import { CHART_COLORS, CHART_FALLBACK, DEVICE_COLORS } from '@/lib/chartColors';
import { formatNumber } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';

const OS_COLORS = CHART_COLORS;

const RANGE_DAYS: Record<string, number> = { '7d': 7, '30d': 30, '12m': 365 };

/** Statistiche — grafici, provenienza e dispositivi, tutti dall'API reale. */
export function AnalyticsPage() {
  const tr = useT();
  const [range, setRange] = useState('30d');
  // `?qr=<id>` arriva dal pulsante "Statistiche" della lista: la pagina si
  // apre già filtrata su quel codice invece di far cercare nel menu.
  const searchParams = useSearchParams();
  const [qrId, setQrId] = useState(searchParams.get('qr') ?? 'all');
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [qrCodes, setQrCodes] = useState<QrCodeRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    listQrCodes().then(setQrCodes).catch(() => undefined);
  }, []);

  useEffect(() => {
    let active = true;
    const days = RANGE_DAYS[range] ?? 30;
    const from = new Date(Date.now() - days * 86_400_000).toISOString();

    getOverview({ from, qrId: qrId === 'all' ? undefined : qrId })
      .then((res) => {
        if (active) setOverview(res);
      })
      .catch((err) => {
        if (active) setError(friendlyError(err, 'Impossibile caricare le statistiche.'));
      });
    return () => {
      active = false;
    };
  }, [range, qrId]);

  async function handleExport() {
    setExporting(true);
    try {
      const days = RANGE_DAYS[range] ?? 30;
      const from = new Date(Date.now() - days * 86_400_000).toISOString();
      const { blob, fileName } = await apiBlob('/api/v1/analytics/export', {
        query: { from, qrId: qrId === 'all' ? undefined : qrId },
      });
      saveBlob(blob, fileName ?? 'scansioni.csv');
    } catch (err) {
      setError(friendlyError(err, 'Esportazione non riuscita.'));
    } finally {
      setExporting(false);
    }
  }

  const series = overview?.series.map((s) => ({ label: s.date.slice(5), value: s.scans })) ?? [];
  const devices =
    overview?.devices
      .filter((d) => d.type)
      .map((d) => ({
        label: d.type === 'mobile' ? 'Mobile' : d.type === 'desktop' ? 'Desktop' : 'Tablet',
        value: d.scans,
        color: DEVICE_COLORS[d.type ?? ''] ?? CHART_FALLBACK,
      })) ?? [];
  const operatingSystems =
    overview?.operatingSystems
      .filter((o) => o.os)
      .slice(0, 5)
      .map((o, i) => ({ label: o.os!, value: o.scans, color: OS_COLORS[i % OS_COLORS.length]! })) ?? [];

  return (
    <>
      <PageHeader
        title={tr("Statistiche")}
        description={tr("Analizza le performance dei tuoi QR Code dinamici.")}
        actions={
          <Button
            variant="outline"
            size="md"
            iconLeft={<Download size={15} />}
            loading={exporting}
            onClick={handleExport}
          >
            {tr("Esporta CSV")}
          </Button>
        }
      />

      {error && (
        <Alert tone="error" className="mb-4">
          {tr(error)}
        </Alert>
      )}

      <Card padding="md" className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs
            value={range}
            onChange={setRange}
            items={[
              { id: '7d', label: '7 giorni' },
              { id: '30d', label: '30 giorni' },
              { id: '12m', label: '12 mesi' },
            ]}
          />
          <Select
            aria-label={tr("Filtra per QR Code")}
            className="sm:w-64"
            value={qrId}
            onChange={(e) => setQrId(e.target.value)}
            options={[
              { value: 'all', label: 'Tutti i QR Code' },
              ...qrCodes.map((q) => ({ value: q.id, label: q.name })),
            ]}
          />
        </div>
      </Card>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <StatCard
            icon={ScanLine}
            label={tr("Scansioni totali")}
            value={overview ? formatNumber(overview.totals.scans) : '—'}
          />
        </li>
        <li>
          <StatCard
            icon={Users}
            label={tr("Scansioni uniche")}
            value={overview ? formatNumber(overview.totals.uniqueScans) : '—'}
          />
        </li>
        <li>
          <StatCard
            icon={Globe}
            label={tr("Paesi raggiunti")}
            value={overview ? formatNumber(overview.countriesReached) : '—'}
          />
        </li>
        <li>
          <StatCard
            icon={MapPin}
            label={tr("Scansioni oggi")}
            value={overview ? formatNumber(overview.totals.today) : '—'}
          />
        </li>
      </ul>

      <Card padding="md" className="mt-4">
        <CardHeader title={tr("Andamento scansioni")} />
        {overview ? (
          <LineChart data={series} tone="light" height={260} />
        ) : (
          <Skeleton className="h-[260px] w-full" />
        )}
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card padding="md">
          <CardHeader title={tr("Dispositivi")} />
          {overview && devices.length > 0 ? (
            <DonutChart slices={devices} tone="light" size={130} />
          ) : (
            <p className="text-body text-ink-muted">
              {overview ? tr("Nessun dato nel periodo selezionato.") : tr("Caricamento…")}
            </p>
          )}
        </Card>

        <Card padding="md">
          <CardHeader title={tr("Sistemi operativi")} />
          {overview && operatingSystems.length > 0 ? (
            <DonutChart slices={operatingSystems} tone="light" size={130} />
          ) : (
            <p className="text-body text-ink-muted">
              {overview ? tr("Nessun dato nel periodo selezionato.") : tr("Caricamento…")}
            </p>
          )}
        </Card>

        <Card padding="md">
          <CardHeader title={tr("Città principali")} />
          {overview && overview.topCities.length > 0 ? (
            <ul className="space-y-3">
              {overview.topCities.map((c) => (
                <li key={`${c.city}-${c.country}`} className="flex items-center justify-between gap-3">
                  <span className="text-body text-ink">{c.city}</span>
                  <span className="text-body font-semibold text-ink">{formatNumber(c.scans)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body text-ink-muted">
              {overview ? tr("Nessun dato nel periodo selezionato.") : tr("Caricamento…")}
            </p>
          )}
        </Card>
      </div>

      <Card padding="md" className="mt-4">
        <CardHeader title={tr("Provenienza geografica")} />
        {overview && overview.topCountries.length > 0 ? (
          <ul className="space-y-4">
            {overview.topCountries.map((c) => (
              <li key={c.code ?? c.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-body font-medium text-ink">{tr(c.name) ?? c.code}</span>
                  <span className="text-label text-ink-muted">
                    {formatNumber(c.scans)} · {c.share}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-pill bg-canvas">
                  <div
                    className="h-full rounded-pill bg-yellow-500"
                    style={{ width: `${c.share}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body text-ink-muted">
            {overview ? tr("Nessun dato nel periodo selezionato.") : tr("Caricamento…")}
          </p>
        )}
      </Card>
    </>
  );
}
