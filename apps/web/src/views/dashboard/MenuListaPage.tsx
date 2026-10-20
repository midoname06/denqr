'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Pencil, Plus, UtensilsCrossed } from 'lucide-react';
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
import { useT } from '@/i18n/Traduzioni';

const LAYOUT_NOME: Record<string, string> = {
  'testo-tab': 'Testo con tab',
  'lista-foto-sezione': 'Lista con foto di sezione',
  'card-scorrimento': 'Card a scorrimento',
  copertine: 'Copertine di sezione',
  'tab-foto-sinistra': 'Tab con foto a sinistra',
  griglia: 'Griglia a 2 colonne',
};

/** I menu digitali dell'organizzazione: ognuno è un QR dinamico con la sua pagina. */
export function MenuListaPage() {
  const tr = useT();
  const { me } = useSession({ redirect: false });
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pianoConMenu = (me?.entitlements?.features as { menu?: boolean } | undefined)?.menu === true;

  useEffect(() => {
    listQrCodes({ typeId: 'menu', status: 'all' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare i menu.')));
  }, []);

  return (
    <>
      <PageHeader
        title={tr("Menu digitale")}
        description={tr("Ogni menu è un QR dinamico: cambi piatti e prezzi quando vuoi e il codice stampato mostra subito la nuova versione.")}
        actions={
          <ButtonLink to="/genera/menu" variant="primary" size="sm" iconLeft={<Plus size={14} />}>
            {tr("Nuovo menu")}
          </ButtonLink>
        }
      />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {me && !pianoConMenu && (
        <Alert tone="info" className="mb-4">
          {tr("Il menu digitale è incluso nei piani a pagamento.")}{' '}
          <Link href="/prezzi" className="font-semibold underline">{tr("Vedi i piani")}</Link>
        </Alert>
      )}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={UtensilsCrossed}
            title={tr("Nessun menu ancora")}
            description={tr("Crea il menu del tuo locale: sezioni, piatti, prezzi e foto, in 6 stili diversi. Ci vogliono pochi minuti, e i menu pronti ti danno una base già compilata.")}
            action={<ButtonLink to="/genera/menu" variant="primary" iconLeft={<Plus size={14} />}>{tr("Crea il primo menu")}</ButtonLink>}
            className="py-14"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const p = (r.payload ?? {}) as { venue?: string; layout?: string; sections?: { items?: unknown[] }[] };
            const piatti = (p.sections ?? []).reduce((a, s) => a + (s.items?.length ?? 0), 0);
            return (
              <Card key={r.id} padding="md">
                <div className="flex items-start gap-4">
                  <div className="shrink-0">
                    <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={84} showBrackets={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-lg font-bold text-ink">{p.venue || r.name}</p>
                    <p className="truncate text-label text-ink-muted">{r.name}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={r.status === 'active' ? 'green' : r.status === 'paused' ? 'yellow' : 'neutral'}>
                        {r.status === 'active' ? tr("Attivo") : r.status === 'paused' ? tr("In pausa") : r.status}
                      </Badge>
                      <Badge tone="neutral">{LAYOUT_NOME[p.layout ?? ''] ?? tr("Menu")}</Badge>
                    </div>
                    <p className="mt-2 text-label text-ink-muted">
                      {(p.sections ?? []).length}{' '}{tr("sezioni ·")}{' '}{tr(piatti)}{' '}{tr("piatti ·")}{' '}{formatNumber(r.scans)}{' '}{tr("scansioni")}
                    </p>
                    <p className="text-label text-ink-subtle">{tr("Aggiornato il")}{' '}{formatDate(r.updatedAt)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <ButtonLink to={`/dashboard/menu/${r.id}`} variant="primary" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={14} />}>
                    {tr("Modifica menu")}
                  </ButtonLink>
                  {r.shortUrl && (
                    <ButtonLink href={r.shortUrl} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                      {tr("Apri")}
                    </ButtonLink>
                  )}
                  <ButtonLink to={`/dashboard/qr-code?q=${encodeURIComponent(r.name)}&tipo=menu`} variant="ghost" size="sm" rounded="input" uppercase={false}>
                    {tr("Scarica il QR")}
                  </ButtonLink>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
