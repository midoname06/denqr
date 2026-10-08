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
import { buildQrPreview } from '@/lib/qrPreview';
import type { QrCodeRecord } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';

/** Le DenQr Page dell'organizzazione: ognuna è un QR dinamico con la sua pagina. */
export function PagineListaPage() {
  const { me } = useSession({ redirect: false });
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pianoConPagina = (me?.entitlements?.features as { denqr_page?: boolean } | undefined)?.denqr_page === true;

  useEffect(() => {
    listQrCodes({ typeId: 'denqrpage', status: 'all' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare le pagine.')));
  }, []);

  return (
    <>
      <PageHeader
        title="DenQr Page"
        description="Un QR, una pagina: link, social, contatti e foto che cambi quando vuoi, senza ristampare il codice."
        actions={
          <ButtonLink to="/dashboard/pagine/nuova" variant="primary" size="sm" iconLeft={<Plus size={14} />}>
            Nuova pagina
          </ButtonLink>
        }
      />

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {me && !pianoConPagina && (
        <Alert tone="info" className="mb-4">
          Puoi creare e provare la tua pagina; per pubblicarla serve il piano Starter o Pro.{' '}
          <Link href="/prezzi" className="font-semibold underline">Vedi i piani</Link>
        </Alert>
      )}

      {!rows ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Smartphone}
            title="Nessuna pagina ancora"
            description="Crea la tua pagina digitale con link, social, contatti, foto e WhatsApp. Scegli un modello, personalizzala in pochi minuti e collegala al tuo QR."
            action={<ButtonLink to="/dashboard/pagine/nuova" variant="primary" iconLeft={<Plus size={14} />}>Crea la tua pagina</ButtonLink>}
            className="py-14"
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                      p.role && <p className="truncate text-label text-ink-muted">{p.role}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={r.status === 'active' ? 'green' : r.status === 'paused' ? 'yellow' : 'neutral'}>
                        {r.status === 'active' ? 'Online' : r.status === 'paused' ? 'In pausa' : r.status}
                      </Badge>
                      {modello && <Badge tone="neutral">{modello.nome}</Badge>}
                    </div>
                    <p className="mt-2 text-label text-ink-muted">
                      {pulsanti} {pulsanti === 1 ? 'pulsante' : 'pulsanti'} · {formatNumber(r.scans)} scansioni
                    </p>
                    <p className="text-label text-ink-muted">Aggiornata il {formatDate(r.updatedAt)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <ButtonLink to={`/dashboard/pagine/${r.id}`} variant="primary" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={14} />}>
                    Modifica
                  </ButtonLink>
                  <ButtonLink to={`/dashboard/pagine/${r.id}?scheda=statistiche`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<BarChart3 size={14} />}>
                    Statistiche
                  </ButtonLink>
                  {(r.pageUrl || r.shortUrl) && (
                    <ButtonLink href={r.pageUrl || r.shortUrl} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                      Apri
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
