'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BarChart3,
  CalendarClock,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  Link2,
  Lock,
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
import { ScorriOrizzontale } from '@/components/ui/ScorriOrizzontale';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import Link from '@/components/i18n/Link';
import { Dropdown } from '@/components/ui/Dropdown';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { QrPreview } from '@/components/qr/QrPreview';
import { QR_TYPES_BY_ID, hrefBuilderTipo } from '@/mock/qrTypes';

/**
 * "Nuovo QR Code" con la lista filtrata per tipo (sidebar): porta dritto a
 * dove quel tipo si crea, non alla scelta del tipo su /genera. IdeaLab, Form
 * e Page hanno la loro sezione in dashboard; gli altri il builder del tipo.
 */
function creaPerTipo(typeId: string): string {
  if (typeId === 'idealab') return '/dashboard/idealab/nuovo';
  if (typeId === 'denqrquiz') return '/dashboard/quiz/nuovo';
  if (typeId === 'denqrlost') return '/dashboard/lost/nuovo';
  if (typeId === 'denqrvote') return '/dashboard/vote/nuovo';
  if (typeId === 'denqrform') return '/dashboard/moduli/nuovo';
  if (typeId === 'denqrpage') return '/dashboard/pagine/nuova';
  const tipo = QR_TYPES_BY_ID.get(typeId);
  return tipo && !tipo.ritirato ? hrefBuilderTipo(tipo.slug) : '/genera';
}
import { motivoChiusura } from '@qrv/core';
import { QR_STATUS_LABEL } from '@/mock/qrCodes';
import {
  archiveQrCode,
  changeQrDestination,
  duplicateQrCode,
  listQrCodes,
  renameQrCode,
  updateQrSettings,
  updateQrStatus,
} from '@/services/qrCodesService';
import { useSession } from '@/hooks/useSession';
import { segnalaQrCambiati } from '@/lib/eventi';
import { Checkbox } from '@/components/ui/RadioCard';
import { FunzionePremiumDialog, type FunzioneBloccata } from '@/components/qr/FunzionePremiumDialog';
import { DownloadDialog } from '@/components/qr/DownloadDialog';
import type { DownloadFormat } from '@/services/qrService';
import { listFolders, type ApiFolder } from '@/services/foldersService';
import { apiBlob, friendlyError, saveBlob } from '@/lib/api';
import type { QrCodeRecord, QrStatus } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { buildQrPreview } from '@/lib/qrPreview';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Stato per i filtri: un modulo oltre la data di chiusura conta come scaduto anche se il QR è ancora "attivo". */
function statoEffettivo(r: { status: QrStatus; typeId: string; payload?: unknown }): QrStatus {
  if (r.status === 'active' && r.typeId === 'denqrform' && motivoChiusura((r.payload ?? {}) as { closesAt?: string; closed?: boolean }) === 'scadenza') return 'expired';
  return r.status;
}

const STATUS_TONE = { active: 'green', paused: 'yellow', expired: 'neutral' } as const;

/**
 * "I miei QR Code".
 *
 * Una scheda per codice, con l'anteprima vera e le azioni in chiaro: scarica,
 * statistiche, pausa, modifica, elimina. Prima erano tutte dentro un menu
 * "⋯" a fine riga e la gente non trovava come cancellare un QR.
 *
 * Il filtro per tipo sta nella sidebar (sotto "I miei QR Code") e arriva qui
 * come `?tipo=`; la ricerca dell'header come `?q=`. "Elimina" sposta nel
 * Cestino: un errore si rimedia da lì, l'eliminazione vera è a due passi.
 */
export function QrListPage() {
  const tr = useT();
  const searchParams = useSearchParams();
  const { me } = useSession({ redirect: false });
  const [tutti, setTutti] = useState<QrCodeRecord[] | null>(null);
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [status, setStatus] = useState<QrStatus | 'all'>('all');
  const typeId = searchParams.get('tipo') ?? 'all';
  const [folderId, setFolderId] = useState('all');
  const [selezionati, setSelezionati] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<QrCodeRecord | null>(null);
  const [nuovaUrl, setNuovaUrl] = useState('');
  const [savingUrl, setSavingUrl] = useState(false);
  const [impostazioni, setImpostazioni] = useState<{ qr: QrCodeRecord; cosa: 'scadenza' | 'password' } | null>(null);
  const [valoreImpostazione, setValoreImpostazione] = useState('');
  const [savingImpostazione, setSavingImpostazione] = useState(false);
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const [daScaricare, setDaScaricare] = useState<QrCodeRecord | null>(null);
  const [sort, setSort] = useState<'recent' | 'scans' | 'name'>('recent');
  const [folders, setFolders] = useState<ApiFolder[]>([]);

  const [preview, setPreview] = useState<QrCodeRecord | null>(null);
  /** Uno o più QR da spostare nel cestino (lista per la selezione multipla). */
  const [toDelete, setToDelete] = useState<QrCodeRecord[] | null>(null);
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

  /* La ricerca dell'header arriva come ?q=: la riga di ricerca qui la segue. */
  useEffect(() => {
    setSearch(searchParams.get('q') ?? '');
  }, [searchParams]);

  const funzioni = me?.entitlements?.features as Record<string, unknown> | undefined;

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tutti ?? []).filter(
      (r) =>
        (status === 'all' || statoEffettivo(r) === status) &&
        (typeId === 'all' || r.typeId === typeId) &&
        (folderId === 'all' || r.folderId === folderId) &&
        (!q || r.name.toLowerCase().includes(q) || r.target.toLowerCase().includes(q) || r.shortUrl.toLowerCase().includes(q)),
    );
  }, [tutti, search, status, typeId, folderId]);

  /* ------------------------------------------------------------ azioni -- */
  const aggiorna = (id: string, patch: Partial<QrCodeRecord>) =>
    setTutti((prev) => prev?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? prev);

  async function handleDownload(row: QrCodeRecord, format: DownloadFormat = 'png', size = 1024) {
    setBusy(`dl-${row.id}`);
    setActionError(null);
    try {
      const { blob, fileName } = await apiBlob(`/api/v1/qr/${row.id}/export`, { query: { format, size } });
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
    if (!toDelete || toDelete.length === 0) return;
    setDeleting(true);
    setActionError(null);
    try {
      for (const qr of toDelete) await archiveQrCode(qr.id);
      const ids = new Set(toDelete.map((q) => q.id));
      setTutti((prev) => prev?.filter((r) => !ids.has(r.id)) ?? prev);
      setSelezionati(new Set());
      setToDelete(null);
      segnalaQrCambiati();
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile spostare nel cestino.'));
    } finally {
      setDeleting(false);
    }
  }

  async function handleChangeUrl() {
    if (!editing) return;
    const url = nuovaUrl.trim();
    if (!url) return;
    setSavingUrl(true);
    setActionError(null);
    try {
      // Le regole Smart URL si ripassano tali e quali: cambia solo l'URL predefinito.
      const aggiornato = await changeQrDestination(editing.id, { ...(editing.payload as object), url }, editing.rules);
      aggiorna(editing.id, { target: aggiornato.target, payload: aggiornato.payload, rules: aggiornato.rules });
      setEditing(null);
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile cambiare la destinazione.'));
    } finally {
      setSavingUrl(false);
    }
  }

  /**
   * Scadenza e password sono funzioni di piano: il controllo scatta al clic
   * (l'interruttore resta visibile, come nel generatore) e spiega cosa serve.
   */
  function apriImpostazione(qr: QrCodeRecord, cosa: 'scadenza' | 'password') {
    const feature = cosa === 'scadenza' ? 'expiration' : 'password_protection';
    if (funzioni && funzioni[feature] !== true) {
      setBloccata(
        cosa === 'scadenza'
          ? {
              titolo: 'La scadenza è dal piano Starter',
              testo: 'Con il tuo piano il codice resta valido per sempre. Da Starter in su puoi decidere una data oltre la quale chi scansiona vede una pagina "scaduto".',
              motivo: 'piano',
            }
          : {
              titolo: 'La protezione con password è del piano Pro',
              testo: 'Dal piano Pro puoi chiedere una password prima di mostrare la destinazione: utile per menu riservati, documenti interni, inviti.',
              motivo: 'piano',
            },
      );
      return;
    }
    setImpostazioni({ qr, cosa });
    setValoreImpostazione(cosa === 'scadenza' && qr.expiresAt ? qr.expiresAt.slice(0, 10) : '');
  }

  async function salvaImpostazione(rimuovi = false) {
    if (!impostazioni) return;
    const { qr, cosa } = impostazioni;
    setSavingImpostazione(true);
    setActionError(null);
    try {
      const patch =
        cosa === 'scadenza'
          ? { expiresAt: rimuovi || !valoreImpostazione ? null : new Date(`${valoreImpostazione}T23:59:59`).toISOString() }
          : { password: rimuovi ? null : valoreImpostazione };
      const aggiornato = await updateQrSettings(qr.id, patch);
      aggiorna(qr.id, { expiresAt: aggiornato.expiresAt, hasPassword: aggiornato.hasPassword, status: aggiornato.status });
      setImpostazioni(null);
    } catch (err) {
      setActionError(friendlyError(err, 'Impossibile salvare l’impostazione.'));
    } finally {
      setSavingImpostazione(false);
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
        title={tr("I miei QR Code")}
        description={
          loading
            ? tr("Caricamento…")
            : tr("{v1} QR Code · {v2} dinamici", { v1: tutti.length, v2: tutti.filter((q) => q.mode === 'dynamic').length })
        }
        actions={
          <ButtonLink
            to={creaPerTipo(typeId)}
            variant="primary"
            size="md"
            iconLeft={<Plus size={15} strokeWidth={2.5} />}
          >
            {tr("Nuovo QR Code")}
          </ButtonLink>
        }
      />

      {actionError && (
        <Alert tone="error" className="mb-4">
          {tr(actionError)}
        </Alert>
      )}

      <div>
        {/* ---------------------------------------------------- lista -- */}
        <div className="min-w-0">
          <Card padding="sm" className="mb-3">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                placeholder={tr("Cerca per nome o destinazione…")}
                aria-label={tr("Cerca QR Code")}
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
              {folders.length > 0 && (
                <Select
                  aria-label={tr("Filtra per cartella")}
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  options={[
                    { value: 'all', label: 'Tutte le cartelle' },
                    ...folders.map((f) => ({ value: f.id, label: f.name })),
                  ]}
                  className="w-44"
                />
              )}
              <Select
                aria-label={tr("Ordina")}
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

            {/* Selezione multipla: compare solo quando serve. */}
            {rows.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                <Checkbox
                  checked={selezionati.size > 0 && rows.every((r) => selezionati.has(r.id))}
                  onChange={(v) => setSelezionati(v ? new Set(rows.map((r) => r.id)) : new Set())}
                  label={selezionati.size > 0 ? tr("{v1} selezionati", { v1: selezionati.size }) : tr("Seleziona tutti")}
                />
                {selezionati.size > 0 && (
                  <button
                    type="button"
                    onClick={() => setToDelete(rows.filter((r) => selezionati.has(r.id)))}
                    className="inline-flex h-8 items-center gap-1.5 rounded-input border border-red-100 bg-red-100/60 px-3 text-label font-semibold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={14} />
                    {tr("Sposta nel cestino")}
                  </button>
                )}
              </div>
            )}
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
                title={tutti.length === 0 ? tr("Ancora nessun QR Code") : tr("Nessun QR Code con questi filtri")}
                description={
                  tutti.length === 0
                    ? tr("Il primo si crea in meno di un minuto: scegli il tipo, inserisci i dati, scarica.")
                    : tr("Prova a togliere un filtro o a cambiare la ricerca.")
                }
                action={
                  tutti.length === 0 ? (
                    <ButtonLink to="/genera" variant="primary" size="md">
                      {tr("Crea il primo QR Code")}
                    </ButtonLink>
                  ) : (
                    <Button
                      variant="outline"
                      size="md"
                      uppercase={false}
                      onClick={() => {
                        setSearch('');
                        setStatus('all');
                        setFolderId('all');
                        window.history.replaceState(null, '', '/dashboard/qr-code');
                      }}
                    >
                      {tr("Azzera i filtri")}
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
                      <div className="flex gap-3 p-4 sm:items-stretch sm:gap-4 md:p-5">
                        <div className="hidden self-start pt-1 sm:block">
                          <input
                            type="checkbox"
                            aria-label={tr("Seleziona {v1}", { v1: row.name })}
                            checked={selezionati.has(row.id)}
                            onChange={(e) =>
                              setSelezionati((prev) => {
                                const next = new Set(prev);
                                if (e.target.checked) next.add(row.id);
                                else next.delete(row.id);
                                return next;
                              })
                            }
                            className="size-4 cursor-pointer rounded-[4px] border-line-strong accent-indigo-500"
                          />
                        </div>
                        {/* anteprima */}
                        <button
                          type="button"
                          onClick={() => setPreview(row)}
                          className="group relative shrink-0 self-start rounded-input border border-line bg-white p-1.5 transition-colors hover:border-indigo-500"
                          aria-label={tr("Anteprima di {v1}", { v1: row.name })}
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
                            <h2 className="line-clamp-2 break-words text-body-lg font-bold text-ink" title={row.name}>{row.name}</h2>
                            <button
                              type="button"
                              onClick={() => {
                                setRenaming(row);
                                setNuovoNome(row.name);
                              }}
                              className="flex size-6 items-center justify-center rounded-input text-ink-subtle transition-colors hover:bg-canvas hover:text-ink"
                              aria-label={tr("Rinomina {v1}", { v1: row.name })}
                            >
                              <Pencil size={13} />
                            </button>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <Badge tone="neutral">{tr(type?.name) ?? row.typeId}</Badge>
                            <Badge tone={row.mode === 'dynamic' ? 'indigo' : 'neutral'}>
                              {row.mode === 'dynamic' ? tr("Dinamico") : tr("Statico")}
                            </Badge>
                            {row.status === 'active' && row.typeId === 'denqrform' && motivoChiusura((row.payload ?? {}) as { closesAt?: string; closed?: boolean }) ? (
                              <Badge tone={motivoChiusura((row.payload ?? {}) as { closesAt?: string; closed?: boolean }) === 'manuale' ? 'red' : 'amber'}>
                                {tr(motivoChiusura((row.payload ?? {}) as { closesAt?: string; closed?: boolean }) === 'manuale' ? 'Chiuso' : 'Scaduto')}
                              </Badge>
                            ) : (
                              <Badge tone={STATUS_TONE[row.status] ?? 'neutral'}>{tr(QR_STATUS_LABEL[row.status] ?? row.status)}</Badge>
                            )}
                            {row.hasPassword && (
                              <Badge tone="dark">
                                <Lock size={11} className="mr-1" aria-hidden />
                                {tr("Password")}
                              </Badge>
                            )}
                            {row.expiresAt && (
                              <Badge tone="yellow">
                                <CalendarClock size={11} className="mr-1" aria-hidden />
                                {tr("Scade il")}{' '}{formatDate(row.expiresAt)}
                              </Badge>
                            )}
                            {/* Piano Free: i QR dinamici restano attivi 6 mesi. */}
                            {row.planExpiresAt && row.status !== 'expired' && (
                              <Badge tone="yellow">
                                <CalendarClock size={11} className="mr-1" aria-hidden />
                                {tr("Attivo fino al {data}", { data: formatDate(row.planExpiresAt) })}
                              </Badge>
                            )}
                            {row.planExpiresAt && row.status === 'expired' && (
                              <Link href="/prezzi" className="text-label font-bold text-ink underline decoration-yellow-500 decoration-2 underline-offset-2 hover:decoration-ink">
                                {tr("Riattivalo con Starter o Pro")}
                              </Link>
                            )}
                          </div>

                          <dl className="mt-3 space-y-1 text-label text-ink-muted">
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
                                <dd className="min-w-0 truncate font-medium text-ink">{row.shortUrl.replace(/^https?:\/\//, '')}</dd>
                                <button
                                  type="button"
                                  onClick={() => void copiaLink(row)}
                                  className={cn(
                                    'inline-flex shrink-0 items-center gap-1 rounded-pill px-2 py-0.5 text-label font-semibold transition-colors',
                                    copied === row.id
                                      ? 'bg-green-100 text-green-500'
                                      : 'bg-canvas text-ink-muted hover:bg-indigo-100 hover:text-indigo-500',
                                  )}
                                >
                                  {copied === row.id ? <Check size={11} strokeWidth={3} /> : <Copy size={11} />}
                                  {copied === row.id ? tr("Copiato") : tr("Copia")}
                                </button>
                              </div>
                            )}
                            <p className="text-label text-ink-subtle">{tr("Creato il")}{' '}{formatDate(row.createdAt)}</p>
                          </dl>
                          <p className="mt-2 text-label text-ink-muted sm:hidden">
                            <span className="text-body-lg font-extrabold tabular-nums text-ink">{formatNumber(row.scans)}</span>{' '}
                            {tr("scansioni")}{row.mode === 'static' ? tr(" (statico)") : ''}
                          </p>
                        </div>

                        {/* scansioni: da `sm` in colonna a destra; su telefono stanno sotto la data, per lasciare spazio ai dati */}
                        <div className="hidden shrink-0 items-center gap-6 sm:flex sm:flex-col sm:items-end sm:justify-between">
                          <div className="text-left sm:text-right">
                            <p className="text-[24px] leading-none font-extrabold tracking-[-0.02em] text-ink">
                              {formatNumber(row.scans)}
                            </p>
                            <p className="mt-0.5 text-label text-ink-muted">
                              {tr("scansioni")}{row.mode === 'static' ? tr(" (statico)") : ''}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* azioni, tutte in chiaro */}
                      <ScorriOrizzontale fade="from-canvas" className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-line bg-canvas px-4 py-3 sm:flex-wrap sm:overflow-visible md:px-5 [&>*]:shrink-0 [&>*]:whitespace-nowrap">
                        <Button
                          variant="dark"
                          size="sm"
                          rounded="input"
                          uppercase={false}
                          loading={busy === `dl-${row.id}`}
                          iconLeft={<Download size={14} />}
                          onClick={() => setDaScaricare(row)}
                        >
                          {tr("Scarica")}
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
                            {tr("Statistiche")}
                          </ButtonLink>
                        )}
                        {row.mode === 'dynamic' && row.backendType === 'url' && (row.rules?.length ?? 0) > 0 && (
                          <ButtonLink
                            to={`/dashboard/smart-url/${row.id}`}
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            iconLeft={<Pencil size={14} />}
                          >
                            {tr("Modifica regole")}
                          </ButtonLink>
                        )}
                        {row.mode === 'dynamic' && row.backendType === 'url' && !(row.rules?.length) && (
                          <Button
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            iconLeft={<Pencil size={14} />}
                            onClick={() => {
                              setEditing(row);
                              setNuovaUrl(row.target);
                            }}
                          >
                            {tr("Modifica link")}
                          </Button>
                        )}
                        {row.mode === 'dynamic' && row.backendType === 'menu' && (
                          <ButtonLink
                            to={`/dashboard/menu/${row.id}`}
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            iconLeft={<Pencil size={14} />}
                          >
                            {tr("Modifica menu")}
                          </ButtonLink>
                        )}
                        {row.mode === 'dynamic' && row.backendType === 'denqrpage' && (
                          <ButtonLink
                            to={`/dashboard/pagine/${row.id}`}
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            iconLeft={<Pencil size={14} />}
                          >
                            {tr("Modifica pagina")}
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
                            {inPausa ? tr("Riattiva") : tr("Metti in pausa")}
                          </Button>
                        )}
                        {row.mode === 'dynamic' && (
                          <Button
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            className={row.expiresAt ? 'border-yellow-500 text-yellow-600' : undefined}
                            iconLeft={<CalendarClock size={14} />}
                            onClick={() => apriImpostazione(row, 'scadenza')}
                          >
                            {row.expiresAt ? tr("Scadenza") : tr("Imposta scadenza")}
                          </Button>
                        )}
                        {row.mode === 'dynamic' && (
                          <Button
                            variant="outline"
                            size="sm"
                            rounded="input"
                            uppercase={false}
                            className={row.hasPassword ? 'border-indigo-500 text-indigo-500' : undefined}
                            iconLeft={<Lock size={14} />}
                            onClick={() => apriImpostazione(row, 'password')}
                          >
                            {row.hasPassword ? tr("Password") : tr("Proteggi")}
                          </Button>
                        )}

                        <div className="ml-auto flex items-center gap-2">
                          <Dropdown
                            align="right"
                            className="inline-flex"
                            trigger={() => (
                              <span className="flex size-8 items-center justify-center rounded-input text-ink-muted transition-colors hover:bg-white hover:text-ink">
                                <MoreHorizontal size={16} />
                                <span className="sr-only">{tr("Altre azioni per")}{' '}{row.name}</span>
                              </span>
                            )}
                            items={[
                              { label: 'Anteprima grande', icon: <QrCode size={15} />, onSelect: () => setPreview(row) },
                              { label: 'Duplica', icon: <Copy size={15} />, divider: true, onSelect: () => void handleDuplicate(row) },
                            ]}
                          />
                          <button
                            type="button"
                            onClick={() => setToDelete([row])}
                            className="inline-flex h-8 items-center gap-1.5 rounded-input border border-red-100 bg-red-100/60 px-3 text-label font-semibold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                          >
                            <Trash2 size={14} />
                            {tr("Elimina")}
                          </button>
                        </div>
                      </ScorriOrizzontale>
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
              {tr("Chiudi")}
            </Button>
            <Button
              variant="primary"
              iconLeft={<Download size={15} />}
              onClick={() => {
                if (preview) setDaScaricare(preview);
                setPreview(null);
              }}
            >
              {tr("Scarica")}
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
            />
            <dl className="grid flex-1 gap-3 text-body">
              <Riga k="Tipo" v={QR_TYPES_BY_ID.get(preview.typeId)?.name ?? preview.typeId} />
              <Riga k="Modalità" v={preview.mode === 'dynamic' ? 'Dinamico' : 'Statico'} />
              <Riga k="Stato" v={preview.status === 'active' && preview.typeId === 'denqrform' && motivoChiusura((preview.payload ?? {}) as { closesAt?: string; closed?: boolean }) ? (motivoChiusura((preview.payload ?? {}) as { closesAt?: string; closed?: boolean }) === 'manuale' ? 'Chiuso' : 'Scaduto') : QR_STATUS_LABEL[preview.status]} />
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
        title={tr("Rinomina QR Code")}
        description={tr("Il nome serve solo a te, per ritrovarlo: il codice stampato non cambia.")}
        footer={
          <>
            <Button variant="outline" onClick={() => setRenaming(null)}>
              {tr("Annulla")}
            </Button>
            <Button variant="primary" loading={savingName} onClick={() => void handleRename()}>
              {tr("Salva nome")}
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
            label={tr("Nome")}
            value={nuovoNome}
            onChange={(e) => setNuovoNome(e.target.value)}
            autoFocus
            maxLength={120}
          />
        </form>
      </Modal>

      {/* --------------------------------------------- modifica link -- */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        size="sm"
        title={tr("Modifica la destinazione")}
        description={tr("Il QR stampato resta lo stesso: da adesso porterà al nuovo indirizzo.")}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {tr("Annulla")}
            </Button>
            <Button variant="primary" loading={savingUrl} onClick={() => void handleChangeUrl()}>
              {tr("Salva destinazione")}
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleChangeUrl();
          }}
        >
          <Input
            label={tr("Nuovo indirizzo")}
            type="url"
            value={nuovaUrl}
            onChange={(e) => setNuovaUrl(e.target.value)}
            placeholder={tr("https://")}
            autoFocus
          />
        </form>
      </Modal>

      {/* ------------------------------------------ scadenza / password -- */}
      <Modal
        open={Boolean(impostazioni)}
        onClose={() => setImpostazioni(null)}
        size="sm"
        title={impostazioni?.cosa === 'scadenza' ? tr("Scadenza del QR Code") : tr("Password del QR Code")}
        description={
          impostazioni?.cosa === 'scadenza'
            ? tr("Dopo questa data chi scansiona vede una pagina \"scaduto\". Puoi toglierla quando vuoi.")
            : tr("Prima di aprire la destinazione, chi scansiona dovrà inserire questa password.")
        }
        footer={
          <>
            {impostazioni &&
              ((impostazioni.cosa === 'scadenza' && impostazioni.qr.expiresAt) ||
                (impostazioni.cosa === 'password' && impostazioni.qr.hasPassword)) && (
                <Button
                  variant="ghost"
                  uppercase={false}
                  className="mr-auto text-red-500"
                  loading={savingImpostazione}
                  onClick={() => void salvaImpostazione(true)}
                >
                  {impostazioni.cosa === 'scadenza' ? tr("Togli scadenza") : tr("Togli password")}
                </Button>
              )}
            <Button variant="outline" onClick={() => setImpostazioni(null)}>
              {tr("Annulla")}
            </Button>
            <Button
              variant="primary"
              loading={savingImpostazione}
              disabled={!valoreImpostazione || (impostazioni?.cosa === 'password' && valoreImpostazione.length < 4)}
              onClick={() => void salvaImpostazione()}
            >
              {tr("Salva")}
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void salvaImpostazione();
          }}
        >
          {impostazioni?.cosa === 'scadenza' ? (
            <Input
              label={tr("Valido fino al")}
              type="date"
              value={valoreImpostazione}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setValoreImpostazione(e.target.value)}
              autoFocus
            />
          ) : (
            <Input
              label={tr("Password (almeno 4 caratteri)")}
              type="text"
              value={valoreImpostazione}
              onChange={(e) => setValoreImpostazione(e.target.value)}
              autoFocus
              maxLength={72}
            />
          )}
        </form>
      </Modal>

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />

      <DownloadDialog
        open={Boolean(daScaricare)}
        onClose={() => setDaScaricare(null)}
        nome={daScaricare?.name ?? 'qr-code'}
        contenuto={daScaricare ? buildQrPreview(daScaricare)?.content : undefined}
        design={daScaricare?.design}
        loading={Boolean(daScaricare && busy === `dl-${daScaricare.id}`)}
        formatiDisponibili={
          (funzioni as { download_formats?: DownloadFormat[] } | undefined)?.download_formats ?? ['png', 'svg']
        }
        onFormatoBloccato={(f) =>
          setBloccata({
            titolo: tr("Il formato {v1} è dei piani a pagamento", { v1: f.toUpperCase() }),
            testo:
              f === 'pdf'
                ? 'Il PDF pronto da stampare è incluso dal piano Starter in su. PNG e SVG restano sempre disponibili.'
                : 'L’EPS per tipografie e Illustrator è incluso dal piano Pro in su.',
            motivo: 'piano',
          })
        }
        onDownload={async (format, size) => {
          if (!daScaricare) return;
          await handleDownload(daScaricare, format, size);
          setDaScaricare(null);
        }}
      />

      {/* ----------------------------------------------- nel cestino -- */}
      <Modal
        open={Boolean(toDelete)}
        onClose={() => (deleting ? undefined : setToDelete(null))}
        size="sm"
        title={toDelete && toDelete.length > 1 ? tr("Spostare {v1} QR Code nel cestino?", { v1: toDelete.length }) : tr("Spostare nel cestino?")}
        description={
          toDelete?.some((q) => q.mode === 'dynamic')
            ? tr("I codici dinamici smettono di funzionare finché restano nel cestino: chi li scansiona vede \"non trovato\". Dal cestino puoi ripristinarli entro 30 giorni; dopo vengono eliminati per sempre.")
            : tr("I codici statici stampati continuano a funzionare (il contenuto è dentro il codice). Dal cestino puoi ripristinarli entro 30 giorni; dopo vengono eliminati per sempre.")
        }
        footer={
          <>
            <Button variant="outline" disabled={deleting} onClick={() => setToDelete(null)}>
              {tr("Annulla")}
            </Button>
            <Button
              variant="dark"
              loading={deleting}
              className="!bg-red-500 hover:!bg-red-500/90"
              iconLeft={<Trash2 size={14} />}
              onClick={() => void handleDelete()}
            >
              {tr("Sposta nel cestino")}
            </Button>
          </>
        }
      >
        <ul className="max-h-40 space-y-1 overflow-y-auto text-body text-ink-muted">
          {toDelete?.map((q) => (
            <li key={q.id}>
              <strong className="text-ink">{q.name}</strong>
              {q.scans > 0 && <> · {formatNumber(q.scans)}{' '}{tr("scansioni")}</>}
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}

function Riga({ k, v, ultima }: { k: string; v: string; ultima?: boolean }) {
  const tr = useT();
  return (
    <div className={cn('flex justify-between gap-4', !ultima && 'border-b border-line pb-2')}>
      <dt className="text-ink-muted">{tr(k)}</dt>
      <dd className="text-right font-semibold break-all">{tr(v)}</dd>
    </div>
  );
}
