'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ScanLine } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card, CardHeader } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { getAdminScansSummary, listAdminScans, type AdminScanRow, type AdminScansSummary } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime, formatNumber } from '@/utils/format';

/** Flusso delle scansioni su tutta la piattaforma, dalla più recente. */
export function AdminScansPage() {
  const [page, setPage] = useState(1);
  const [dati, setDati] = useState<{ totale: number; righe: AdminScanRow[] } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [riepilogo, setRiepilogo] = useState<AdminScansSummary | null>(null);

  useEffect(() => {
    getAdminScansSummary().then(setRiepilogo).catch(() => setRiepilogo(null));
  }, []);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminScans({ page, perPage: 50 })
      .then((res) => {
        setDati({ totale: res.totale, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le scansioni.')))
      .finally(() => setCaricamento(false));
  }, [page]);

  useEffect(carica, [carica]);

  const colonne: Column<AdminScanRow>[] = [
    {
      key: 'quando',
      header: 'Quando',
      render: (s) => <span className="text-label text-ink">{formatDateTime(s.ts)}</span>,
    },
    {
      key: 'qr',
      header: 'QR Code',
      render: (s) => (
        <span className="block min-w-0">
          <span className="block break-words md:truncate text-body font-semibold text-ink">{s.qr.name}</span>
          {s.qr.shortCode && (
            <span className="block text-label text-ink-muted">/{s.qr.shortCode}</span>
          )}
        </span>
      ),
    },
    {
      key: 'org',
      header: 'Organizzazione',
      render: (s) => (
        <Link
          href={`/admin/organizzazioni?search=${encodeURIComponent(s.organizzazione.name)}`}
          className="block break-words md:truncate text-body text-ink hover:text-indigo-500"
        >
          {s.organizzazione.name}
        </Link>
      ),
    },
    {
      key: 'dove',
      header: 'Provenienza',
      render: (s) => (
        <span className="text-label text-ink-muted">
          {[s.citta, s.paese].filter(Boolean).join(', ') || '—'}
        </span>
      ),
    },
    {
      key: 'device',
      header: 'Dispositivo',
      render: (s) => (
        <span className="text-label text-ink-muted">
          {[s.dispositivo, s.os, s.browser].filter(Boolean).join(' · ') || '—'}
        </span>
      ),
    },
    {
      key: 'unico',
      header: '',
      align: 'right',
      render: (s) => (s.unico ? <Badge tone="indigo">Unico</Badge> : null),
    },
  ];

  return (
    <>
      <PageHeader
        title="Scansioni"
        description="Ogni scansione registrata, su tutti i QR Code della piattaforma."
      />

      {errore && (
        <Alert tone="error" className="mb-5">
          {errore}
        </Alert>
      )}

      {!errore && dati && dati.totale === 0 && !caricamento && (
        <Alert tone="info" className="mb-5">
          Nessuna scansione registrata: i dati compaiono qui appena qualcuno inquadra un QR dinamico.
        </Alert>
      )}

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Classifica titolo="Paesi" voci={riepilogo?.paesi} totale={riepilogo?.totale} />
        <Classifica titolo="Dispositivi" voci={riepilogo?.dispositivi} totale={riepilogo?.totale} />
        <Classifica titolo="Browser" voci={riepilogo?.browser} totale={riepilogo?.totale} />
        <Card padding="md">
          <CardHeader title="QR più scansionati" subtitle="Ultimi 30 giorni" />
          {!riepilogo ? (
            <Skeleton className="h-32" />
          ) : riepilogo.qrTop.length === 0 ? (
            <p className="text-label text-ink-muted">Nessuna scansione nel periodo.</p>
          ) : (
            <ol className="space-y-2 text-label">
              {riepilogo.qrTop.map((r, i) => (
                <li key={r.qr?.id ?? i} className="flex items-center justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">
                      {i + 1}. {r.qr?.name ?? 'QR eliminato'}
                    </span>
                    {r.qr && <span className="block truncate text-label text-ink-muted">{r.qr.organization.name}</span>}
                  </span>
                  <b className="shrink-0 text-ink">{formatNumber(r.totale)}</b>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <Card padding="none">
        <Table
          columns={colonne}
          rows={dati?.righe ?? []}
          loading={caricamento && !dati}
          empty={
            <EmptyState
              icon={ScanLine}
              title="Nessuna scansione"
              description="Appena un QR Code viene inquadrato lo vedrai comparire qui."
              className="py-14"
            />
          }
        />
        {dati && dati.totale > 0 && (
          <Paginazione page={page} perPage={50} totale={dati.totale} onChange={setPage} />
        )}
      </Card>
    </>
  );
}

function Classifica({ titolo, voci, totale }: { titolo: string; voci?: { nome: string; totale: number }[]; totale?: number }) {
  return (
    <Card padding="md">
      <CardHeader title={titolo} subtitle="Ultimi 30 giorni" />
      {!voci ? (
        <Skeleton className="h-32" />
      ) : voci.length === 0 ? (
        <p className="text-label text-ink-muted">Nessuna scansione nel periodo.</p>
      ) : (
        <ul className="space-y-2">
          {voci.map((v) => {
            const pct = totale ? Math.round((v.totale / totale) * 100) : 0;
            return (
              <li key={v.nome}>
                <div className="flex items-center justify-between text-label">
                  <span className="truncate text-ink">{v.nome}</span>
                  <span className="shrink-0 text-ink-muted">
                    <b className="text-ink">{formatNumber(v.totale)}</b> · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-pill bg-canvas">
                  <div className="h-full rounded-pill bg-indigo-500" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
