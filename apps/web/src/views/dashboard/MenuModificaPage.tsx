'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import type { MenuPageData } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { MenuBuilder } from '@/components/qr/MenuBuilder';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import { getQrCode } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import type { QrCodeRecord } from '@/types/qr';
import { useT } from '@/i18n/Traduzioni';

/** Modifica del menu digitale di un QR già creato: stesso builder, salva sul QR stampato. */
export function MenuModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'menu') throw new Error('Questo QR non è un menu');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'QR Code non trovato.')));
  }, [id]);

  const type = QR_TYPES_BY_ID.get('menu');

  return (
    <>
      <PageHeader
        title={qr ? tr("Menu · {v1}", { v1: qr.name }) : tr("Modifica menu")}
        description={tr("Cambia sezioni, piatti, prezzi e aspetto: il QR stampato resta lo stesso e mostra subito la nuova versione.")}
        actions={
          <>
            {qr?.shortUrl && (
              <ButtonLink href={qr.shortUrl} variant="outline" size="sm" iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                {tr("Apri il menu")}
              </ButtonLink>
            )}
            <ButtonLink to="/dashboard/qr-code" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
              {tr("I miei QR")}
            </ButtonLink>
          </>
        }
      />
      {errore ? (
        <Alert tone="error">
          {tr(errore)}{' '}
          <Link href="/dashboard/qr-code" className="font-semibold underline">{tr("Torna ai QR Code")}</Link>
        </Alert>
      ) : !qr || !type ? (
        <Skeleton className="h-[520px] w-full" />
      ) : (
        <MenuBuilder type={type} qrId={qr.id} datiSalvati={qr.payload as Partial<MenuPageData>} />
      )}
    </>
  );
}
