'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart3, ExternalLink, Pencil, Plus, Smartphone } from 'lucide-react';
import { PAGE_TEMPLATE_PRESETS, type DenqrPageData, type PageTemplate } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { useSession } from '@/hooks/useSession';
import { listQrCodes } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { buildQrPreview } from '@/lib/qrPreview';
import type { QrCodeRecord } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';

/** Le DenQr Page dell'organizzazione: ognuna è un QR dinamico con la sua pagina. */
export function PagineListaPage() {
  const tr = useT();
  const { me } = useSession({ redirect: false });
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pianoConPagina = (me?.entitlements?.features as { denqr_page?: boolean } | undefined)?.denqr_page === true;
  const quota = me?.entitlements?.quotas?.denqr_page;
  const nomePiano = me?.entitlements?.planName ?? '';

  useEffect(() => {
    listQrCodes({ typeId: 'denqrpage', status: 'all' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare le pagine.')));
  }, []);

  return (
    <>
      <PageHeader
        title={tr("DenQr Page")}
        description={tr("Un QR, una pagina: link, social, contatti e foto che cambi quando vuoi, senza ristampare il codice.")}
        actions={
          <ButtonLink to="/dashboard/pagine/nuova" variant="primary" size="sm" iconLeft={<Plus size={14} />}>
            {tr("Nuova pagina")}
          </ButtonLink>
        }
      />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {me && !pianoConPagina && (
        <Alert tone="info" className="mb-4">
          {tr("Puoi creare e provare la tua pagina; per pubblicarla serve il piano Starter (5 pagine) o Pro (10 pagine).")}{' '}
          <Link href="/prezzi" className="font-semibold underline">{tr("Vedi i piani")}</Link>
        </Alert>
      )}

      {me && pianoConPagina && quota && quota.limit !== null && (
        <div className={cn('mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border p-4', quota.exceeded ? 'border-ink-deep bg-yellow-100' : 'border-line bg-surface')}>
          <div className="min-w-0 flex-1">
            <p className="text-body font-semibold text-ink">
              {tr("Pagine pubblicate:")}{' '}{quota.used}{' '}{tr("di")}{' '}{quota.limit}
              <span className="font-normal text-ink-muted">{' '}{tr("· piano")}{' '}{tr(nomePiano)}</span>
            </p>
            <div className="mt-2 h-2 max-w-xs overflow-hidden rounded-pill bg-canvas-soft" aria-hidden>
              <div className="h-full rounded-pill bg-yellow-500" style={{ width: `${Math.min(100, (quota.used / Math.max(1, quota.limit)) * 100)}%` }} />
            </div>
            {quota.exceeded && (
              <p className="mt-2 text-body text-ink-muted">
                {tr("Per crearne un'altra archivia una pagina che non ti serve")}{quota.limit < 10 ? tr(" oppure passa a Pro, che ne include 10") : ''}.
              </p>
            )}
          </div>
          {quota.exceeded && quota.limit < 10 && <ButtonLink to="/prezzi" variant="primary" size="sm">{tr("Passa a Pro")}</ButtonLink>}
        </div>
      )}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Smartphone}
            title={tr("Nessuna pagina ancora")}
            description={tr("Crea la tua pagina digitale con link, social, contatti, foto e WhatsApp. Scegli un modello, personalizzala in pochi minuti e collegala al tuo QR.")}
            action={<ButtonLink to="/dashboard/pagine/nuova" variant="primary" iconLeft={<Plus size={14} />}>{tr("Crea la tua pagina")}</ButtonLink>}
            className="py-14"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const p = (r.payload ?? {}) as Partial<DenqrPageData>;
            const modello = PAGE_TEMPLATE_PRESETS[(p.template ?? 'minimal') as PageTemplate];
            const pulsanti = (p.blocks ?? []).filter((b) => b.enabled !== false).length;
            return (
              <Card key={r.id} padding="md">
                <div className="flex items-start gap-4">
                  <div className="shrink-0">
                    <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={84} showBrackets={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-lg font-bold text-ink">{p.name || r.name}</p>
                    {r.pageUrl ? (
                      <a href={r.pageUrl} target="_blank" rel="noopener noreferrer" className="block truncate text-label font-semibold text-ink-deep underline-offset-2 hover:underline">
                        {r.pageUrl.replace(/^https?:\/\//, '')}
                      </a>
                    ) : (
                      p.role && <p className="truncate text-label text-ink-muted">{tr(p.role)}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={r.status === 'active' ? 'green' : r.status === 'paused' ? 'yellow' : 'neutral'}>
                        {r.status === 'active' ? tr("Online") : r.status === 'paused' ? tr("In pausa") : r.status}
                      </Badge>
                      {modello && <Badge tone="neutral">{tr(modello.nome)}</Badge>}
                    </div>
                    <p className="mt-2 text-label text-ink-muted">
                      {tr(pulsanti)} {pulsanti === 1 ? tr("pulsante") : tr("pulsanti")} · {formatNumber(r.scans)}{' '}{tr("scansioni")}
                    </p>
                    <p className="text-label text-ink-muted">{tr("Aggiornata il")}{' '}{formatDate(r.updatedAt)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <ButtonLink to={`/dashboard/pagine/${r.id}`} variant="primary" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={14} />}>
                    {tr("Modifica")}
                  </ButtonLink>
                  <ButtonLink to={`/dashboard/pagine/${r.id}?scheda=statistiche`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<BarChart3 size={14} />}>
                    {tr("Statistiche")}
                  </ButtonLink>
                  {(r.pageUrl || r.shortUrl) && (
                    <ButtonLink href={r.pageUrl || r.shortUrl} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                      {tr("Apri")}
                    </ButtonLink>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
