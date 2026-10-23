'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, FileAudio, FileImage, FileText, FileVideo, Files, QrCode, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { eliminaFile, listMieiFile, type MioFile, type QuotaFile } from '@/services/filesService';
import { friendlyError } from '@/lib/api';
import { formatBytes, formatDate } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';

function iconaDi(mime: string) {
  if (mime.startsWith('image/')) return FileImage;
  if (mime.startsWith('audio/')) return FileAudio;
  if (mime.startsWith('video/')) return FileVideo;
  return FileText;
}

/**
 * Dashboard → I miei file: tutti i file caricati dall'organizzazione (QR File,
 * foto delle vCard, immagini di pagine e menu), con i QR che li usano. Serve
 * soprattutto sul piano Free, che ha un numero massimo di file: eliminarne uno
 * libera subito il posto, invece di aspettare la scadenza.
 */
export function FilePage() {
  const tr = useT();
  const [dati, setDati] = useState<{ file: MioFile[]; quota: { file: QuotaFile; spazio: QuotaFile } } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [daEliminare, setDaEliminare] = useState<MioFile | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const carica = () =>
    listMieiFile()
      .then((r) => {
        setDati(r);
        setErrore(null);
      })
      .catch((e) => setErrore(friendlyError(e, 'Impossibile caricare i file.')));

  useEffect(() => {
    void carica();
  }, []);

  async function conferma() {
    if (!daEliminare) return;
    setEliminando(true);
    try {
      await eliminaFile(daEliminare.id);
      setDaEliminare(null);
      await carica();
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile eliminare il file.'));
      setDaEliminare(null);
    } finally {
      setEliminando(false);
    }
  }

  const quota = dati?.quota;

  return (
    <>
      <PageHeader title={tr("I miei file")} description={tr("I file che hai caricato nei tuoi QR Code: PDF, immagini, audio e video.")} />

      {errore && (
        <Alert tone="error" className="mb-4">
          {tr(errore)}
        </Alert>
      )}

      {quota && (
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card padding="md">
            <p className="text-label font-semibold text-ink-muted">{tr("File caricati")}</p>
            <p className="mt-1 text-[22px] font-extrabold text-ink">
              {quota.file.limit === null ? quota.file.used : tr('{n} di {max}', { n: quota.file.used, max: quota.file.limit })}
            </p>
            <p className="mt-1 text-label text-ink-muted">
              {quota.file.limit === null
                ? tr("Nessun limite di numero: conta solo lo spazio.")
                : quota.file.exceeded
                  ? tr("Hai raggiunto il limite: elimina un file per caricarne un altro, oppure passa a Starter.")
                  : tr('Puoi caricarne ancora {n}.', { n: quota.file.remaining ?? 0 })}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-label font-semibold text-ink-muted">{tr("Spazio usato")}</p>
            <p className="mt-1 text-[22px] font-extrabold text-ink">
              {formatBytes(quota.spazio.used)}
              {quota.spazio.limit !== null && <span className="text-body font-semibold text-ink-muted">{' '}{tr('di {max}', { max: formatBytes(quota.spazio.limit) })}</span>}
            </p>
            {quota.spazio.limit !== null && (
              <div className="mt-2 h-2 overflow-hidden rounded-pill bg-canvas" aria-hidden>
                <div className="h-full rounded-pill bg-green-500" style={{ width: `${Math.min(100, (quota.spazio.used / Math.max(1, quota.spazio.limit)) * 100)}%` }} />
              </div>
            )}
          </Card>
        </div>
      )}

      {dati === null && !errore ? (
        <ul className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i}>
              <Skeleton className="h-20 w-full rounded-card" />
            </li>
          ))}
        </ul>
      ) : dati && dati.file.length === 0 ? (
        <Card>
          <EmptyState
            icon={Files}
            title={tr("Nessun file caricato")}
            description={tr("Quando carichi un PDF, una foto o un audio in un QR Code, lo trovi qui.")}
          />
        </Card>
      ) : (
        <ul className="space-y-3">
          {dati?.file.map((f) => {
            const Icona = iconaDi(f.mimeType);
            return (
              <li key={f.id}>
                <Card padding="md" className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-card bg-yellow-100 text-yellow-600" aria-hidden>
                      <Icona size={20} strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <p className="break-words text-body font-bold text-ink">{f.nome}</p>
                      <p className="mt-0.5 text-label text-ink-muted">
                        {formatBytes(f.size)} · {tr('caricato il {data}', { data: formatDate(f.createdAt) })}
                        {f.expiresAt && <> · <span className="font-semibold text-yellow-600">{tr('si elimina il {data}', { data: formatDate(f.expiresAt) })}</span></>}
                      </p>
                      {f.usatoDa.length > 0 ? (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {f.usatoDa.map((q) => (
                            <li key={q.id}>
                              <Link
                                href={`/dashboard/qr-code?q=${encodeURIComponent(q.name)}`}
                                className="inline-flex items-center gap-1 rounded-pill bg-indigo-100 px-2.5 py-1 text-caption font-semibold text-indigo-600 hover:underline"
                              >
                                <QrCode size={12} aria-hidden /> {q.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-caption font-semibold text-ink-subtle">{tr("Non usato da nessun QR Code")}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:shrink-0">
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-input border border-line-strong px-3 text-label font-semibold text-ink hover:bg-canvas"
                    >
                      <ExternalLink size={14} aria-hidden /> {tr("Apri")}
                    </a>
                    <a
                      href={`${f.url}?download=1`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-input border border-line-strong px-3 text-label font-semibold text-ink hover:bg-canvas"
                    >
                      <Download size={14} aria-hidden /> {tr("Scarica")}
                    </a>
                    <Button variant="outline" size="sm" className="text-red-500" iconLeft={<Trash2 size={14} />} onClick={() => setDaEliminare(f)}>
                      {tr("Elimina")}
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={daEliminare !== null}
        onClose={() => setDaEliminare(null)}
        size="sm"
        title={tr("Eliminare il file?")}
        footer={
          <>
            <Button variant="outline" onClick={() => setDaEliminare(null)}>
              {tr("Annulla")}
            </Button>
            <button
              type="button"
              disabled={eliminando}
              onClick={() => void conferma()}
              className="inline-flex h-10 items-center gap-2 rounded-input bg-red-500 px-4 text-body font-semibold text-white transition-colors hover:bg-red-500/90 disabled:opacity-60"
            >
              <Trash2 size={15} aria-hidden /> {eliminando ? tr("Eliminazione…") : tr("Elimina il file")}
            </button>
          </>
        }
      >
        {daEliminare && (
          <div className="space-y-3 text-body text-ink-muted">
            <p>
              <span className="font-semibold text-ink">{daEliminare.nome}</span>{' '}
              {tr("verrà eliminato per sempre e non si potrà recuperare.")}
            </p>
            {daEliminare.usatoDa.length > 0 && (
              <Alert tone="error">
                {tr('Lo usano questi QR Code, che non lo mostreranno più: {qr}.', { qr: daEliminare.usatoDa.map((q) => q.name).join(', ') })}
              </Alert>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
