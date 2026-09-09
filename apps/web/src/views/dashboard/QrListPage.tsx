'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Copy,
  Download,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import type { Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { IconTile } from '@/components/ui/IconTile';
import { Tabs } from '@/components/ui/Tabs';
import { QrPreview } from '@/components/qr/QrPreview';
import { QR_TYPES_ATTIVI, QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { QR_STATUS_LABEL } from '@/mock/qrCodes';
import {
  deleteQrCode,
  duplicateQrCode,
  listQrCodes,
  updateQrStatus,
} from '@/services/qrCodesService';
import { listFolders, type ApiFolder } from '@/services/foldersService';
import { apiBlob, friendlyError, saveBlob } from '@/lib/api';
import type { QrCodeRecord, QrStatus } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { buildQrPreview } from '@/lib/qrPreview';

const STATUS_TONE = { active: 'green', paused: 'yellow', expired: 'neutral' } as const;

/** "I miei QR Code" — tabella con filtri, azioni, stati vuoti e modali. */
export function QrListPage() {
  const [rows, setRows] = useState<QrCodeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<QrStatus | 'all'>('all');
  const [typeId, setTypeId] = useState('all');
  const [folderId, setFolderId] = useState('all');
  const [sort, setSort] = useState<'recent' | 'scans' | 'name'>('recent');
  const [preview, setPreview] = useState<QrCodeRecord | null>(null);
  const [toDelete, setToDelete] = useState<QrCodeRecord | null>(null);
  const [folders, setFolders] = useState<ApiFolder[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listQrCodes({ search, status, typeId, folderId, sort })
      .then((res) => {
        if (active) {
          setRows(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setActionError(friendlyError(err, 'Impossibile caricare i QR Code.'));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [search, status, typeId, folderId, sort]);

  useEffect(() => {
    listFolders().then(setFolders).catch(() => undefined);
  }, []);

  async function handleDownload(row: QrCodeRecord, format: 'png' | 'svg' | 'pdf' = 'png') {
    setDownloading(row.id);
    setActionError(null);
    try {
      const { blob, fileName } = await apiBlob(`/api/v1/qr/${row.id}/export`, {
        query: { format },
      });
      saveBlob(blob, fileName ?? `${row.name}.${format}`);
    } catch (err) {
      setActionError(friendlyError(err, 'Download non riuscito.'));
    } finally {
      setDownloading(null);
    }
  }

  async function handleToggleStatus(row: QrCodeRecord) {
    const next = row.status === 'active' ? 'paused' : 'active';
    setActionError(null);
    try {
      await updateQrStatus(row.id, next);
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: next } : r)));
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile aggiornare lo stato.'));
    }
  }

  async function handleDuplicate(row: QrCodeRecord) {
    setActionError(null);
    try {
      const copy = await duplicateQrCode(row.id);
      setRows((prev) => [copy, ...prev]);
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile duplicare il QR Code.'));
    }
  }

  const columns = useMemo<Column<QrCodeRecord>[]>(
    () => [
      {
        key: 'name',
        header: 'QR Code',
        render: (row) => {
          const type = QR_TYPES_BY_ID.get(row.typeId);
          return (
            <div className="flex items-center gap-3">
              {type && <IconTile icon={type.icon} color={type.color} size="md" />}
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setPreview(row)}
                  className="block max-w-56 truncate text-left text-[13px] font-semibold text-ink hover:text-indigo-500"
                >
                  {row.name}
                </button>
                <span className="block max-w-56 truncate text-[12px] text-ink-muted">
                  {row.target}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        key: 'type',
        header: 'Tipo',
        render: (row) => (
          <span className="text-[12.5px] text-ink-muted">
            {QR_TYPES_BY_ID.get(row.typeId)?.name ?? row.typeId}
          </span>
        ),
      },
      {
        key: 'mode',
        header: 'Modalità',
        render: (row) => (
          <Badge tone={row.mode === 'dynamic' ? 'indigo' : 'neutral'}>
            {row.mode === 'dynamic' ? 'Dinamico' : 'Statico'}
          </Badge>
        ),
      },
      {
        key: 'status',
        header: 'Stato',
        render: (row) => (
          <Badge tone={STATUS_TONE[row.status]}>{QR_STATUS_LABEL[row.status]}</Badge>
        ),
      },
      {
        key: 'scans',
        header: 'Scansioni',
        align: 'right',
        render: (row) => (
          <span className="font-semibold">{formatNumber(row.scans)}</span>
        ),
      },
      {
        key: 'updated',
        header: 'Aggiornato',
        render: (row) => (
          <span className="text-[12.5px] text-ink-muted">
            {formatDate(row.updatedAt)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: <span className="sr-only">Azioni</span>,
        align: 'right',
        render: (row) => (
          <Dropdown
            align="right"
            className="inline-flex"
            trigger={() => (
              <span className="flex size-8 items-center justify-center rounded-input text-ink-muted transition-colors hover:bg-canvas hover:text-ink">
                <MoreHorizontal size={16} />
                <span className="sr-only">Azioni per {row.name}</span>
              </span>
            )}
            items={[
              { label: 'Anteprima', icon: <QrCode size={15} />, onSelect: () => setPreview(row) },
              { label: 'Modifica', icon: <Pencil size={15} /> },
              { label: 'Statistiche', icon: <BarChart3 size={15} /> },
              { label: 'Duplica', icon: <Copy size={15} />, onSelect: () => void handleDuplicate(row) },
              {
                label: 'Scarica PNG',
                icon: <Download size={15} />,
                onSelect: () => void handleDownload(row, 'png'),
              },
              {
                label: row.status === 'active' ? 'Metti in pausa' : 'Riattiva',
                icon: row.status === 'active' ? <Pause size={15} /> : <Play size={15} />,
                divider: true,
                onSelect: () => void handleToggleStatus(row),
              },
              {
                label: 'Elimina',
                icon: <Trash2 size={15} />,
                tone: 'danger',
                onSelect: () => setToDelete(row),
              },
            ]}
          />
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageHeader
        title="I miei QR Code"
        description={`${rows.length} QR Code trovati`}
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

      {actionError && (
        <Alert tone="error" className="mb-4">
          {actionError}
        </Alert>
      )}

      <Card padding="md" className="mb-4">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <Input
            placeholder="Cerca per nome o destinazione…"
            aria-label="Cerca QR Code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            iconLeft={<Search size={15} />}
          />
          <Select
            aria-label="Filtra per tipo"
            value={typeId}
            onChange={(e) => setTypeId(e.target.value)}
            options={[
              { value: 'all', label: 'Tutti i tipi' },
              ...QR_TYPES_ATTIVI.map((t) => ({ value: t.id, label: t.name })),
            ]}
          />
          <Select
            aria-label="Filtra per cartella"
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            options={[
              { value: 'all', label: 'Tutte le cartelle' },
              ...folders.map((f) => ({ value: f.id, label: f.name })),
            ]}
          />
          <Select
            aria-label="Ordina"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            options={[
              { value: 'recent', label: 'Più recenti' },
              { value: 'scans', label: 'Più scansionati' },
              { value: 'name', label: 'Nome (A-Z)' },
            ]}
          />
        </div>

        <Tabs
          className="mt-4"
          value={status}
          onChange={(id) => setStatus(id as QrStatus | 'all')}
          items={[
            { id: 'all', label: 'Tutti' },
            { id: 'active', label: 'Attivi' },
            { id: 'paused', label: 'In pausa' },
            { id: 'expired', label: 'Scaduti' },
          ]}
        />
      </Card>

      <Card padding="none">
        <Table
          columns={columns}
          rows={rows}
          loading={loading}
          empty={
            <EmptyState
              icon={QrCode}
              title="Nessun QR Code trovato"
              description="Prova a modificare i filtri oppure crea il tuo primo QR Code."
              action={
                <ButtonLink to="/genera" variant="primary" size="md">
                  Crea QR Code
                </ButtonLink>
              }
            />
          }
        />
      </Card>

      {/* Anteprima */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.name ?? ''}
        description={preview?.target}
        footer={
          <>
            <Button variant="outline" onClick={() => setPreview(null)}>
              Chiudi
            </Button>
            <Button
              variant="primary"
              iconLeft={<Download size={15} />}
              loading={Boolean(preview && downloading === preview.id)}
              onClick={() => preview && void handleDownload(preview, 'png')}
            >
              Scarica
            </Button>
          </>
        }
      >
        {preview && (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            <QrPreview
              matrix={buildQrPreview(preview)?.matrix}
              payload={preview.id}
              design={preview.design}
              size={180}
              showBrackets={false}
            />
            <dl className="grid flex-1 gap-3 text-[13px]">
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-ink-muted">Tipo</dt>
                <dd className="font-semibold">
                  {QR_TYPES_BY_ID.get(preview.typeId)?.name}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-ink-muted">Modalità</dt>
                <dd className="font-semibold">
                  {preview.mode === 'dynamic' ? 'Dinamico' : 'Statico'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-ink-muted">Scansioni</dt>
                <dd className="font-semibold">{formatNumber(preview.scans)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-ink-muted">Link breve</dt>
                <dd className="font-semibold">{preview.shortUrl}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Creato il</dt>
                <dd className="font-semibold">{formatDate(preview.createdAt)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Conferma eliminazione */}
      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        size="sm"
        title="Eliminare questo QR Code?"
        description="L’operazione non è reversibile e il QR Code smetterà di funzionare."
        footer={
          <>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Annulla
            </Button>
            <Button
              variant="dark"
              onClick={async () => {
                if (!toDelete) return;
                await deleteQrCode(toDelete.id);
                setRows((prev) => prev.filter((r) => r.id !== toDelete.id));
                setToDelete(null);
              }}
            >
              Elimina
            </Button>
          </>
        }
      >
        <p className="text-[13px] text-ink-muted">
          Stai per eliminare <strong className="text-ink">{toDelete?.name}</strong>.
        </p>
      </Modal>
    </>
  );
}
