'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  Link2,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { QrPreview } from '@/components/qr/QrPreview';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { QR_STATUS_LABEL } from '@/mock/qrCodes';
import {
  deleteQrCode,
  duplicateQrCode,
  listQrCodes,
  renameQrCode,
  updateQrStatus,
} from '@/services/qrCodesService';
import { listFolders, type ApiFolder } from '@/services/foldersService';
import { apiBlob, friendlyError, saveBlob } from '@/lib/api';
import type { QrCodeRecord, QrStatus } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { buildQrPreview } from '@/lib/qrPreview';
import { cn } from '@/utils/cn';

const STATUS_TONE = { active: 'green', paused: 'yellow', expired: 'neutral' } as const;

/**
 * "I miei QR Code".
 *
 * Una riga per codice, con l'anteprima vera e le azioni in chiaro: scarica,
 * statistiche, pausa, elimina. Prima erano tutte dentro un menu "⋯" a fine
 * riga e la gente non trovava come cancellare un QR. Il menu resta solo per
 * le azioni rare (duplica, anteprima grande).
 */
export function QrListPage() {
  const [tutti, setTutti] = useState<QrCodeRecord[] | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<QrStatus | 'all'>('all');
  const [typeId, setTypeId] = useState('all');
  const [folderId, setFolderId] = useState('all');
  const [sort, setSort] = useState<'recent' | 'scans' | 'name'>('recent');
  const [folders, setFolders] = useState<ApiFolder[]>([]);

  const [preview, setPreview] = useState<QrCodeRecord | null>(null);
  const [toDelete, setToDelete] = useState<QrCodeRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [renaming, setRenaming] = useState<QrCodeRecord | null>(null);
  const [nuovoNome, setNuovoNome] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  /* La lista completa arriva una volta sola: i conteggi per tipo nella barra
     laterale devono restare stabili anche mentre si filtra. */
  useEffect(() => {
    let active = true;
    listQrCodes({ sort })
      .then((res) => active && setTutti(res))
      .catch((err) => active && setActionError(friendlyError(err, 'Impossibile caricare i QR Code.')));
    return () => {
      active = false;
    };
  }, [sort]);

  useEffect(() => {
    listFolders().then(setFolders).catch(() => undefined);
  }, []);

  /* Conteggi per tipo, sull'insieme completo (non filtrato). */
  const perTipo = useMemo(() => {
    const m = new Map<string, number>();
    for (const q of tutti ?? []) m.set(q.typeId, (m.get(q.typeId) ?? 0) + 1);
    return [...m.entries()]
      .map(([id, n]) => ({ id, n, type: QR_TYPES_BY_ID.get(id) }))
      .sort((a, b) => b.n - a.n);
  }, [tutti]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tutti ?? []).filter(
      (r) =>
        (status === 'all' || r.status === status) &&
        (typeId === 'all' || r.typeId === typeId) &&
        (folderId === 'all' || r.folderId === folderId) &&
        (!q || r.name.toLowerCase().includes(q) || r.target.toLowerCase().includes(q)),
    );
  }, [tutti, search, status, typeId, folderId]);

  /* ------------------------------------------------------------ azioni -- */
  const aggiorna = (id: string, patch: Partial<QrCodeRecord>) =>
    setTutti((prev) => prev?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? prev);

  async function handleDownload(row: QrCodeRecord, format: 'png' | 'svg' | 'pdf' = 'png') {
    setBusy(`dl-${row.id}`);
    setActionError(null);
    try {
      const { blob, fileName } = await apiBlob(`/api/v1/qr/${row.id}/export`, { query: { format } });
      saveBlob(blob, fileName ?? `${row.name}.${format}`);
    } catch (err) {
      setActionError(friendlyError(err, 'Download non riuscito.'));
    } finally {
      setBusy(null);
    }
  }

  async function handleToggleStatus(row: QrCodeRecord) {
    const next = row.status === 'active' ? 'paused' : 'active';
    setBusy(`st-${row.id}`);
    setActionError(null);
    try {
      await updateQrStatus(row.id, next);
      aggiorna(row.id, { status: next });
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile aggiornare lo stato.'));
    } finally {
      setBusy(null);
    }
  }

  async function handleDuplicate(row: QrCodeRecord) {
    setActionError(null);
    try {
      const copy = await duplicateQrCode(row.id);
      setTutti((prev) => (prev ? [copy, ...prev] : [copy]));
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile duplicare il QR Code.'));
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteQrCode(toDelete.id);
      setTutti((prev) => prev?.filter((r) => r.id !== toDelete.id) ?? prev);
      setToDelete(null);
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile eliminare il QR Code.'));
    } finally {
      setDeleting(false);
    }
  }

  async function handleRename() {
    if (!renaming) return;
    const name = nuovoNome.trim();
    if (!name || name === renaming.name) {
      setRenaming(null);
      return;
    }
    setSavingName(true);
    setActionError(null);
    try {
      await renameQrCode(renaming.id, name);
      aggiorna(renaming.id, { name });
      setRenaming(null);
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile rinominare il QR Code.'));
    } finally {
      setSavingName(false);
    }
  }

  async function copiaLink(row: QrCodeRecord) {
    if (!row.shortUrl) return;
    try {
      await navigator.clipboard.writeText(row.shortUrl);
      setCopied(row.id);
      setTimeout(() => setCopied((c) => (c === row.id ? null : c)), 1600);
    } catch {
      setActionError('Impossibile copiare il link: copialo a mano dalla riga.');
    }
  }

  const loading = tutti === null;

  return (
    <>
      <PageHeader
        title="I miei QR Code"
        description={
          loading
            ? 'Caricamento…'
            : `${tutti.length} QR Code · ${tutti.filter((q) => q.mode === 'dynamic').length} dinamici`
        }
        actions={
          <ButtonLink
            to="/genera"
            variant="primary"
            size="md"
            iconLeft={<Plus size={15} strokeWidth={2.5} />}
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

      <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* ------------------------------------------ filtro per tipo -- */}
        {/* Da lg in su è una colonna fissa a sinistra; sotto diventa una riga
            di chip scorrevole, altrimenti su telefono la lista dei tipi
            occuperebbe tutto lo schermo prima del primo QR. */}
        <Card padding="sm" className="hidden self-start lg:sticky lg:top-24 lg:block">
          <p className="px-2 pt-1 pb-2 text-[11px] font-bold tracking-[0.08em] text-ink-subtle uppercase">
            Per tipo
          </p>
          <ul className="space-y-0.5">
            <li>
              <FiltroTipo
                attivo={typeId === 'all'}
                onClick={() => setTypeId('all')}
                icon={QrCode}
                label="Tutti"
                n={tutti?.length}
              />
            </li>
            {perTipo.map(({ id, n, type }) => (
              <li key={id}>
                <FiltroTipo
                  attivo={typeId === id}
                  onClick={() => setTypeId(id)}
                  icon={type?.icon ?? QrCode}
                  label={type?.name ?? id}
                  n={n}
                />
              </li>
            ))}
          </ul>

          {folders.length > 0 && (
            <div className="mt-4 border-t border-line pt-3">
              <Select
                aria-label="Filtra per cartella"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                options={[
                  { value: 'all', label: 'Tutte le cartelle' },
                  ...folders.map((f) => ({ value: f.id, label: f.name })),
                ]}
              />
            </div>
          )}
        </Card>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden [scrollbar-width:none]">
          <ChipTipo attivo={typeId === 'all'} onClick={() => setTypeId('all')} label="Tutti" n={tutti?.length} />
          {perTipo.map(({ id, n, type }) => (
            <ChipTipo
              key={id}
              attivo={typeId === id}
              onClick={() => setTypeId(id)}
              label={type?.name ?? id}
              n={n}
            />
          ))}
        </div>

        {/* ---------------------------------------------------- lista -- */}
        <div className="min-w-0">
          <Card padding="sm" className="mb-3">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                placeholder="Cerca per nome o destinazione…"
                aria-label="Cerca QR Code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                iconLeft={<Search size={15} />}
                className="min-w-[200px] flex-1"
              />
              <Tabs
                value={status}
                onChange={(id) => setStatus(id as QrStatus | 'all')}
                items={[
                  { id: 'all', label: 'Tutti' },
                  { id: 'active', label: 'Attivi' },
                  { id: 'paused', label: 'In pausa' },
                  { id: 'expired', label: 'Scaduti' },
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
                className="w-44"
              />
            </div>
          </Card>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          ) : rows.length === 0 ? (
            <Card padding="none">
              <EmptyState
                icon={QrCode}
                title={tutti.length === 0 ? 'Ancora nessun QR Code' : 'Nessun QR Code con questi filtri'}
                description={
                  tutti.length === 0
                    ? 'Il primo si crea in meno di un minuto: scegli il tipo, inserisci i dati, scarica.'
                    : 'Prova a togliere un filtro o a cambiare la ricerca.'
                }
                action={
                  tutti.length === 0 ? (
                    <ButtonLink to="/genera" variant="primary" size="md">
                      Crea il primo QR Code
                    </ButtonLink>
                  ) : (
                    <Button
                      variant="outline"
                      size="md"
                      uppercase={false}
                      onClick={() => {
                        setSearch('');
                        setStatus('all');
                        setTypeId('all');
                        setFolderId('all');
                      }}
                    >
                      Azzera i filtri
                    </Button>
                  )
                }
              />
            </Card>
          ) : (
            <ul className="space-y-3">
              {rows.map((row) => {
                const type = QR_TYPES_BY_ID.get(row.typeId);
                const folder = folders.find((f) => f.id === row.folderId);
                const inPausa = row.status === 'paused';
                return (
                  <li key={row.id}>
                    <Card padding="none" className={cn('overflow-hidden', inPausa && 'opacity-80')}>
                      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-stretch md:p-5">
                        {/* anteprima */}
                        <button
                          type="button"
                          onClick={() => setPreview(row)}
                          className="group relative shrink-0 self-start rounded-input border border-line bg-white p-1.5 transition-colors hover:border-indigo-500"
                          aria-label={`Anteprima di ${row.name}`}
                        >
                          <QrPreview
                            matrix={buildQrPreview(row)?.matrix}
                            payload={row.id}
                            design={row.design}
                            size={104}
                            showBrackets={false}
                          />
                        </button>

                        {/* dati */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate text-[15px] font-bold text-ink">{row.name}</h2>
                            <button
                              type="button"
                              onClick={() => {
                                setRenaming(row);
                                setNuovoNome(row.name);
                              }}
                              className="flex size-6 items-center justify-center rounded-input text-ink-subtle transition-colors hover:bg-canvas hover:text-ink"
                              aria-label={`Rinomina ${row.name}`}
                            >
                              <Pencil size={13} />
                            </button>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <Badge tone="neutral">{type?.name ?? row.typeId}</Badge>
                            <Badge tone={row.mode === 'dynamic' ? 'indigo' : 'neutral'}>
                              {row.mode === 'dynamic' ? 'Dinamico' : 'Statico'}
                            </Badge>
                            <Badge tone={STATUS_TONE[row.status]}>{QR_STATUS_LABEL[row.status]}</Badge>
                          </div>

                          <dl className="mt-3 space-y-1 text-[12.5px] text-ink-muted">
                            {folder && (
                              <div className="flex items-center gap-1.5">
                                <FolderOpen size={13} className="shrink-0 text-ink-subtle" aria-hidden />
                                <dd className="truncate">{folder.name}</dd>
                              </div>
                            )}
                            <div className="flex items-center gap-1.5">
                              <ExternalLink size={13} className="shrink-0 text-ink-subtle" aria-hidden />
                              <dd className="truncate" title={row.target}>
                                {row.target}
                              </dd>
                            </div>
                            {row.shortUrl && (
                              <div className="flex items-center gap-1.5">
                                <Link2 size={13} className="shrink-0 text-ink-subtle" aria-hidden />
                                <dd className="truncate font-medium text-ink">{row.shortUrl}</dd>
                                <button
                                  type="button"
                                  onClick={() => void copiaLink(row)}
                                  className={cn(
                                    'inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[11px] font-semibold transition-colors',
                                    copied === row.id
                                      ? 'bg-green-100 text-green-500'
                                      : 'bg-canvas text-ink-muted hover:bg-indigo-100 hover:text-indigo-500',
                                  )}
                                >
                                  {copied === row.id ? <Check size={11} strokeWidth={3} /> : <Copy size={11} />}
                                  {copied === row.id ? 'Copiato' : 'Copia'}
                                </button>
                              </div>
                            )}
                            <p className="text-[12px] text-ink-subtle">Creato il {formatDate(row.createdAt)}</p>
                          </dl>
                        </div>

                        {/* scansioni */}
                        <div className="flex shrink-0 items-center gap-6 sm:flex-col sm:items-end sm:justify-between">
                          <div className="text-left sm:text-right">
                            <p className="text-[24px] leading-none font-extrabold tracking-[-0.02em] text-ink">
                              {formatNumber(row.scans)}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-ink-muted">
                              scansioni{row.mode === 'static' ? ' (statico)' : ''}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* azioni, tutte in chiaro */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-line bg-canvas px-4 py-3 md:px-5">
                        <Button
                          variant="dark"
                          size="sm"
                          rounded="input"
                          uppercase={false}
                          loading={busy === `dl-${row.id}`}
                          iconLeft={<Download size={14} />}
                          onClick={() => void handleDownload(row, 'png')}
                        >
                          Scarica
                        </Button>
                        {row.mode === 'dynamic' && (
                          <ButtonLink
                            to={`/dashboard/analytics?qr=${row.id}`}
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            iconLeft={<BarChart3 size={14} />}
                          >
                            Statistiche
                          </ButtonLink>
                        )}
                        {row.mode === 'dynamic' && row.status !== 'expired' && (
                          <Button
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            loading={busy === `st-${row.id}`}
                            iconLeft={inPausa ? <Play size={14} /> : <Pause size={14} />}
                            onClick={() => void handleToggleStatus(row)}
                          >
                            {inPausa ? 'Riattiva' : 'Metti in pausa'}
                          </Button>
                        )}

                        <div className="ml-auto flex items-center gap-2">
                          <Dropdown
                            align="right"
                            className="inline-flex"
                            trigger={() => (
                              <span className="flex size-8 items-center justify-center rounded-input text-ink-muted transition-colors hover:bg-white hover:text-ink">
                                <MoreHorizontal size={16} />
                                <span className="sr-only">Altre azioni per {row.name}</span>
                              </span>
                            )}
                            items={[
                              { label: 'Anteprima grande', icon: <QrCode size={15} />, onSelect: () => setPreview(row) },
                              { label: 'Scarica SVG', icon: <Download size={15} />, onSelect: () => void handleDownload(row, 'svg') },
                              { label: 'Scarica PDF', icon: <Download size={15} />, onSelect: () => void handleDownload(row, 'pdf') },
                              { label: 'Duplica', icon: <Copy size={15} />, divider: true, onSelect: () => void handleDuplicate(row) },
                            ]}
                          />
                          <button
                            type="button"
                            onClick={() => setToDelete(row)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-input border border-red-100 bg-red-100/60 px-3 text-[12.5px] font-semibold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                          >
                            <Trash2 size={14} />
                            Elimina
                          </button>
                        </div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* ------------------------------------------------- anteprima -- */}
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
              loading={Boolean(preview && busy === `dl-${preview.id}`)}
              onClick={() => preview && void handleDownload(preview, 'png')}
            >
              Scarica PNG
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
              size={200}
              showBrackets={false}
            />
            <dl className="grid flex-1 gap-3 text-[13px]">
              <Riga k="Tipo" v={QR_TYPES_BY_ID.get(preview.typeId)?.name ?? preview.typeId} />
              <Riga k="Modalità" v={preview.mode === 'dynamic' ? 'Dinamico' : 'Statico'} />
              <Riga k="Stato" v={QR_STATUS_LABEL[preview.status]} />
              <Riga k="Scansioni" v={formatNumber(preview.scans)} />
              {preview.shortUrl && <Riga k="Link breve" v={preview.shortUrl} />}
              <Riga k="Creato il" v={formatDate(preview.createdAt)} ultima />
            </dl>
          </div>
        )}
      </Modal>

      {/* -------------------------------------------------- rinomina -- */}
      <Modal
        open={Boolean(renaming)}
        onClose={() => setRenaming(null)}
        size="sm"
        title="Rinomina QR Code"
        description="Il nome serve solo a te, per ritrovarlo: il codice stampato non cambia."
        footer={
          <>
            <Button variant="outline" onClick={() => setRenaming(null)}>
              Annulla
            </Button>
            <Button variant="primary" loading={savingName} onClick={() => void handleRename()}>
              Salva nome
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleRename();
          }}
        >
          <Input
            label="Nome"
            value={nuovoNome}
            onChange={(e) => setNuovoNome(e.target.value)}
            autoFocus
            maxLength={120}
          />
        </form>
      </Modal>

      {/* ------------------------------------------------- eliminazione -- */}
      <Modal
        open={Boolean(toDelete)}
        onClose={() => (deleting ? undefined : setToDelete(null))}
        size="sm"
        title="Eliminare questo QR Code?"
        description={
          toDelete?.mode === 'dynamic'
            ? 'Il codice stampato smetterà di funzionare: chi lo scansiona vedrà una pagina "non trovato". Le statistiche vengono cancellate.'
            : 'Il QR Code sparisce dalla dashboard. Le copie già stampate continuano a funzionare, perché il contenuto è dentro il codice stesso.'
        }
        footer={
          <>
            <Button variant="outline" disabled={deleting} onClick={() => setToDelete(null)}>
              Annulla
            </Button>
            <Button
              variant="dark"
              loading={deleting}
              className="!bg-red-500 hover:!bg-red-500/90"
              iconLeft={<Trash2 size={14} />}
              onClick={() => void handleDelete()}
            >
              Elimina definitivamente
            </Button>
          </>
        }
      >
        <p className="text-[13px] text-ink-muted">
          Stai per eliminare <strong className="text-ink">{toDelete?.name}</strong>
          {toDelete && toDelete.scans > 0 && (
            <>
              {' '}
              e le sue <strong className="text-ink">{formatNumber(toDelete.scans)} scansioni</strong>
            </>
          )}
          . L’operazione non si può annullare.
        </p>
      </Modal>
    </>
  );
}

function FiltroTipo({
  attivo,
  onClick,
  icon: Icon,
  label,
  n,
}: {
  attivo: boolean;
  onClick: () => void;
  icon: typeof QrCode;
  label: string;
  n: number | undefined;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={attivo}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-input px-2.5 py-2 text-left text-[13px] transition-colors',
        attivo ? 'bg-indigo-100 font-semibold text-indigo-500' : 'text-ink hover:bg-canvas',
      )}
    >
      <Icon size={15} strokeWidth={2} aria-hidden className={attivo ? 'text-indigo-500' : 'text-ink-subtle'} />
      <span className="flex-1 truncate">{label}</span>
      <span
        className={cn(
          'min-w-6 rounded-pill px-1.5 py-0.5 text-center text-[11px] font-bold',
          attivo ? 'bg-indigo-500 text-white' : 'bg-canvas text-ink-muted',
        )}
      >
        {n ?? '–'}
      </span>
    </button>
  );
}

function ChipTipo({
  attivo,
  onClick,
  label,
  n,
}: {
  attivo: boolean;
  onClick: () => void;
  label: string;
  n: number | undefined;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={attivo}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-pill border px-3 py-1.5 text-[12.5px] font-semibold transition-colors',
        attivo
          ? 'border-indigo-500 bg-indigo-500 text-white'
          : 'border-line-strong bg-surface text-ink hover:border-indigo-500',
      )}
    >
      {label}
      <span className={cn('text-[11px]', attivo ? 'text-white/80' : 'text-ink-muted')}>{n ?? '–'}</span>
    </button>
  );
}

function Riga({ k, v, ultima }: { k: string; v: string; ultima?: boolean }) {
  return (
    <div className={cn('flex justify-between gap-4', !ultima && 'border-b border-line pb-2')}>
      <dt className="text-ink-muted">{k}</dt>
      <dd className="text-right font-semibold break-all">{v}</dd>
    </div>
  );
}
