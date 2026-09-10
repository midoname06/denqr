'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ScanLine } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { listAdminScans, type AdminScanRow } from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime } from '@/utils/format';

/** Flusso delle scansioni su tutta la piattaforma, dalla più recente. */
export function AdminScansPage() {
  const [page, setPage] = useState(1);
  const [dati, setDati] = useState<{ totale: number; righe: AdminScanRow[] } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);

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
      render: (s) => <span className="text-[12.5px] text-ink">{formatDateTime(s.ts)}</span>,
    },
    {
      key: 'qr',
      header: 'QR Code',
      render: (s) => (
        <span className="block min-w-0">
          <span className="block truncate text-[13px] font-semibold text-ink">{s.qr.name}</span>
          {s.qr.shortCode && (
            <span className="block text-[11.5px] text-ink-muted">/{s.qr.shortCode}</span>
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
          className="block truncate text-[13px] text-ink hover:text-indigo-500"
        >
          {s.organizzazione.name}
        </Link>
      ),
    },
    {
      key: 'dove',
      header: 'Provenienza',
      render: (s) => (
        <span className="text-[12.5px] text-ink-muted">
          {[s.citta, s.paese].filter(Boolean).join(', ') || '—'}
        </span>
      ),
    },
    {
      key: 'device',
      header: 'Dispositivo',
      render: (s) => (
        <span className="text-[12.5px] text-ink-muted">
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
