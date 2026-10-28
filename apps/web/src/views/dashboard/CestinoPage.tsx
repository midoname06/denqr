'use client';

import { useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { QrPreview } from '@/components/qr/QrPreview';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { deleteQrCode, listQrCodes, restoreQrCode } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import { segnalaQrCambiati } from '@/lib/eventi';
import { buildQrPreview } from '@/lib/qrPreview';
import type { QrCodeRecord } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';
import { CESTINO_GIORNI, eliminazioneDalCestino } from '@qrv/core';

/**
 * Cestino: i QR spostati qui dalla lista. Un dinamico nel cestino risponde
 * "non trovato" a chi lo scansiona, ma tiene il suo shortCode: ripristinato,
 * le stampe ricominciano a funzionare. L'eliminazione definitiva è solo qui,
 * a due passi dal pulsante rosso della lista, oppure automatica dopo
 * CESTINO_GIORNI giorni (cestinoService nell'API).
 */
export function CestinoPage() {
  const tr = useT();
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<QrCodeRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listQrCodes({ status: 'archived' })
      .then((res) => active && setRows(res))
      .catch((err) => active && setError(friendlyError(err, 'Impossibile caricare il cestino.')));
    return () => {
      active = false;
    };
  }, []);

  async function ripristina(qr: QrCodeRecord) {
    setBusy(qr.id);
    setError(null);
    try {
      await restoreQrCode(qr.id);
      setRows((prev) => prev?.filter((r) => r.id !== qr.id) ?? prev);
      segnalaQrCambiati();
    } catch (err) {
      setError(friendlyError(err, 'Impossibile ripristinare il QR Code.'));
    } finally {
      setBusy(null);
    }
  }

  async function eliminaDefinitivamente() {
    if (!toDelete) return;
    setBusy(toDelete.id);
    setError(null);
    try {
      await deleteQrCode(toDelete.id);
      setRows((prev) => prev?.filter((r) => r.id !== toDelete.id) ?? prev);
      setToDelete(null);
    } catch (err) {
      setError(friendlyError(err, 'Impossibile eliminare il QR Code.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title={tr("Cestino")}
        description={
          rows === null
            ? tr("Caricamento…")
            : rows.length === 0
              ? tr("Nessun QR Code nel cestino")
              : tr("{v1} QR Code nel cestino · i dinamici qui dentro non funzionano", { v1: rows.length })
        }
      />

      <Alert tone="info" className="mb-4">
        {tr("I QR Code restano nel cestino {v1} giorni: poi vengono eliminati per sempre, in automatico.", { v1: CESTINO_GIORNI })}
      </Alert>

      {error && (
        <Alert tone="error" className="mb-4">
          {tr(error)}
        </Alert>
      )}

      {rows === null ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Trash2}
            title={tr("Il cestino è vuoto")}
            description={tr("Quando sposti un QR Code nel cestino lo trovi qui per {v1} giorni: puoi ripristinarlo o eliminarlo per sempre.", { v1: CESTINO_GIORNI })}
            action={
              <ButtonLink to="/dashboard/qr-code" variant="outline" size="md" uppercase={false}>
                {tr("Vai ai miei QR Code")}
              </ButtonLink>
            }
          />
        </Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const type = QR_TYPES_BY_ID.get(row.typeId);
            return (
              <li key={row.id}>
                <Card padding="none" className="overflow-hidden">
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:p-5">
                    <div className="shrink-0 self-start rounded-input border border-line bg-white p-1.5 opacity-60 grayscale">
                      <QrPreview
                        matrix={buildQrPreview(row)?.matrix}
                        payload={row.id}
                        design={row.design}
                        size={72}
                        showBrackets={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-body-lg font-bold text-ink">{row.name}</h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge tone="neutral">{tr(type?.name) ?? row.typeId}</Badge>
                        <Badge tone={row.mode === 'dynamic' ? 'indigo' : 'neutral'}>
                          {row.mode === 'dynamic' ? tr("Dinamico") : tr("Statico")}
                        </Badge>
                        <Badge tone="red">{tr("Nel cestino")}</Badge>
                      </div>
                      <p className="mt-2 truncate text-label text-ink-muted" title={row.target}>
                        {row.target}
                      </p>
                      <p className="mt-0.5 text-label text-ink-subtle">
                        {formatNumber(row.scans)}{' '}{tr("scansioni · creato il")}{' '}{formatDate(row.createdAt)}
                      </p>
                      {row.archivedAt ? (
                        <p className="mt-0.5 text-label font-semibold text-red-600">
                          {tr("Eliminato per sempre il {v1}", { v1: formatDate(eliminazioneDalCestino(row.archivedAt).toISOString()) })}
                        </p>
                      ) : (
                        row.typeId === 'idealab' && (
                          <p className="mt-0.5 text-label text-ink-muted">
                            {tr("Archiviato perché supera gli spazi IdeaLab del tuo piano: non si elimina da solo. Si ripristina quando c’è posto.")}
                          </p>
                        )
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        rounded="input"
                        uppercase={false}
                        loading={busy === row.id}
                        iconLeft={<RotateCcw size={14} />}
                        onClick={() => void ripristina(row)}
                      >
                        {tr("Ripristina")}
                      </Button>
                      <button
                        type="button"
                        onClick={() => setToDelete(row)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-input border border-red-100 bg-red-100/60 px-3 text-label font-semibold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                      >
                        <Trash2 size={14} />
                        {tr("Elimina per sempre")}
                      </button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(toDelete)}
        onClose={() => (busy ? undefined : setToDelete(null))}
        size="sm"
        title={tr("Eliminare per sempre?")}
        description={tr("Il QR Code, le sue scansioni e le statistiche vengono cancellati. Non si può annullare.")}
        footer={
          <>
            <Button variant="outline" disabled={Boolean(busy)} onClick={() => setToDelete(null)}>
              {tr("Annulla")}
            </Button>
            <Button
              variant="dark"
              loading={Boolean(toDelete && busy === toDelete.id)}
              className="!bg-red-500 hover:!bg-red-500/90"
              iconLeft={<Trash2 size={14} />}
              onClick={() => void eliminaDefinitivamente()}
            >
              {tr("Elimina definitivamente")}
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-muted">
          {tr("Stai per eliminare")}{' '}<strong className="text-ink">{toDelete?.name}</strong>
          {toDelete && toDelete.scans > 0 && (
            <>
              {' '}
              {tr("con le sue")}{' '}<strong className="text-ink">{formatNumber(toDelete.scans)}{' '}{tr("scansioni")}</strong>
            </>
          )}
          .
        </p>
      </Modal>
    </>
  );
}
