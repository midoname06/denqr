'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import type { DenqrPageData } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { PageBuilder } from '@/components/denqr-page/PageBuilder';
import { StatistichePagina } from '@/components/denqr-page/StatistichePagina';
import { cn } from '@/utils/cn';
import { getQrCode } from '@/services/qrCodesService';
import { buildQrPreview } from '@/lib/qrPreview';
import { friendlyError } from '@/lib/api';
import type { GeneratedQr } from '@/services/qrService';
import type { QrCodeRecord } from '@/types/qr';
import { useT } from '@/i18n/Traduzioni';

/** Nuova DenQr Page: editor + anteprima live, "Pubblica" crea il QR dinamico. */
export function PaginaNuovaPage() {
  const tr = useT();
  return (
    <>
      <PageHeader
        title={tr("Nuova DenQr Page")}
        description={tr("Una pagina con link, social, contatti e foto, collegata a un QR che non dovrai mai ristampare.")}
        actions={
          <ButtonLink to="/dashboard/pagine" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
            {tr("Le mie pagine")}
          </ButtonLink>
        }
      />
      <PageBuilder />
    </>
  );
}

/** Modifica di una DenQr Page già pubblicata: salva sul QR stampato. */
export function PaginaModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [scheda, setScheda] = useState<'modifica' | 'statistiche'>('modifica');
  /* `?scheda=statistiche` apre direttamente le statistiche (pulsante nella lista). */
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('scheda') === 'statistiche') setScheda('statistiche');
  }, []);

  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrpage') throw new Error('Questo QR non è una DenQr Page');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Pagina non trovata.')));
  }, [id]);

  /* Il QR già stampato, nella forma che usano anteprima e download. */
  const salvato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const anteprima = buildQrPreview(qr);
    if (!anteprima) return undefined;
    return {
      id: qr.id,
      persisted: true,
      typeId: 'denqrpage',
      name: qr.name,
      content: anteprima.content,
      matrix: anteprima.matrix,
      design: qr.design,
      mode: 'dynamic',
      shortUrl: qr.shortUrl,
    };
  }, [qr]);

  const nome = (qr?.payload as { name?: string } | undefined)?.name;

  return (
    <>
      <PageHeader
        title={nome ? tr("DenQr Page · {v1}", { v1: nome }) : tr("Modifica pagina")}
        description={tr("Cambia foto, testi, pulsanti, social e colori: il QR stampato resta lo stesso e mostra subito la nuova versione.")}
        actions={
          <>
            {(qr?.pageUrl || qr?.shortUrl) && (
              <ButtonLink href={qr.pageUrl || qr.shortUrl} variant="outline" size="sm" iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                {tr("Apri la pagina")}
              </ButtonLink>
            )}
            <ButtonLink to="/dashboard/pagine" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
              {tr("Le mie pagine")}
            </ButtonLink>
          </>
        }
      />
      {errore ? (
        <Alert tone="error">
          {tr(errore)}{' '}
          <Link href="/dashboard/pagine" className="font-semibold underline">{tr("Torna alle pagine")}</Link>
        </Alert>
      ) : !qr ? (
        <Skeleton className="h-[620px] w-full" />
      ) : (
        <>
          <div role="tablist" aria-label={tr("Sezioni della pagina")} className="mb-6 inline-flex rounded-pill border border-line bg-surface p-1">
            {(['modifica', 'statistiche'] as const).map((s) => (
              <button key={s} type="button" role="tab" aria-selected={scheda === s} onClick={() => setScheda(s)}
                className={cn('min-h-10 rounded-pill px-5 text-body font-semibold transition-colors', scheda === s ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}>
                {s === 'modifica' ? tr("Modifica pagina") : tr("Statistiche")}
              </button>
            ))}
          </div>
          {/* Il builder resta montato (solo nascosto): passando alle statistiche le modifiche non salvate non si perdono. */}
          {scheda === 'statistiche' && <StatistichePagina qrId={qr.id} />}
          <div className={cn(scheda !== 'modifica' && 'hidden')}>
            <PageBuilder qrId={qr.id} datiSalvati={qr.payload as Partial<DenqrPageData>} qrSalvato={salvato} slugSalvato={qr.pageSlug ?? null} />
          </div>
        </>
      )}
    </>
  );
}
