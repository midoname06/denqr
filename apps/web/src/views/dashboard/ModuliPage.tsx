'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ClipboardList, ExternalLink, Inbox, Pencil, Plus } from 'lucide-react';
import { formCampiDaCompilare, type DenqrFormData } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { FormBuilder } from '@/components/denqr-form/FormBuilder';
import { RisposteModulo } from '@/components/denqr-form/RisposteModulo';
import { useSession } from '@/hooks/useSession';
import { getQrCode, listQrCodes } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import type { GeneratedQr } from '@/services/qrService';
import type { QrCodeRecord } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

/** I DenQr Form dell'organizzazione: ognuno è un QR dinamico con il suo modulo. */
export function ModuliListaPage() {
  const { me } = useSession({ redirect: false });
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pianoConModulo = (me?.entitlements?.features as { denqr_form?: boolean } | undefined)?.denqr_form === true;

  useEffect(() => {
    listQrCodes({ typeId: 'denqrform', status: 'all' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare i moduli.')));
  }, []);

  return (
    <>
      <PageHeader
        title="DenQr Form"
        description="Moduli che si aprono inquadrando un QR: iscrizioni, sondaggi, prenotazioni e feedback, con le risposte qui."
        actions={
          <ButtonLink to="/dashboard/moduli/nuovo" variant="primary" size="sm" iconLeft={<Plus size={14} />}>
            Nuovo modulo
          </ButtonLink>
        }
      />

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {me && !pianoConModulo && (
        <Alert tone="info" className="mb-4">
          Puoi creare e provare il tuo modulo; per pubblicarlo serve il piano Starter o Pro.{' '}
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
            icon={ClipboardList}
            title="Nessun modulo ancora"
            description="Crea un modulo con le tue domande, stampalo come QR e ricevi le risposte qui, pronte da scaricare in CSV."
            action={<ButtonLink to="/dashboard/moduli/nuovo" variant="primary" iconLeft={<Plus size={14} />}>Crea il tuo modulo</ButtonLink>}
            className="py-14"
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const p = (r.payload ?? {}) as Partial<DenqrFormData>;
            const domande = formCampiDaCompilare({ fields: p.fields ?? [] }).length;
            return (
              <Card key={r.id} padding="md">
                <div className="flex items-start gap-4">
                  <div className="shrink-0">
                    <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={84} showBrackets={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-lg font-semibold text-ink">{p.title || r.name}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={r.status === 'active' ? 'green' : r.status === 'paused' ? 'yellow' : 'neutral'}>
                        {r.status === 'active' ? 'Online' : r.status === 'paused' ? 'In pausa' : r.status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-label text-ink-muted">
                      {domande} {domande === 1 ? 'domanda' : 'domande'} · {formatNumber(r.scans)} scansioni
                    </p>
                    <p className="text-label text-ink-muted">Aggiornato il {formatDate(r.updatedAt)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <ButtonLink to={`/dashboard/moduli/${r.id}?scheda=risposte`} variant="primary" size="sm" rounded="input" uppercase={false} iconLeft={<Inbox size={14} />}>
                    Risposte
                  </ButtonLink>
                  <ButtonLink to={`/dashboard/moduli/${r.id}`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={14} />}>
                    Modifica
                  </ButtonLink>
                  {r.shortUrl && (
                    <ButtonLink href={r.shortUrl} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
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

/** Nuovo DenQr Form: editor + anteprima, "Pubblica" crea il QR dinamico. */
export function ModuloNuovoPage() {
  return (
    <>
      <PageHeader
        title="Nuovo modulo"
        description="Scrivi le domande, scegli i colori e pubblica: chi inquadra il QR compila il modulo dal telefono."
        actions={
          <ButtonLink to="/dashboard/moduli" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
            I miei moduli
          </ButtonLink>
        }
      />
      <FormBuilder />
    </>
  );
}

/** Un DenQr Form già pubblicato: modifica (salva sul QR stampato) e risposte. */
export function ModuloModificaPage({ id }: { id: string }) {
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [scheda, setScheda] = useState<'risposte' | 'modifica'>('modifica');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('scheda') === 'risposte') setScheda('risposte');
  }, []);

  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrform') throw new Error('Questo QR non è un DenQr Form');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Modulo non trovato.')));
  }, [id]);

  const salvato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const anteprima = buildQrPreview(qr);
    if (!anteprima) return undefined;
    return {
      id: qr.id,
      persisted: true,
      typeId: 'denqrform',
      name: qr.name,
      content: anteprima.content,
      matrix: anteprima.matrix,
      design: qr.design,
      mode: 'dynamic',
      shortUrl: qr.shortUrl,
    };
  }, [qr]);

  const titolo = (qr?.payload as { title?: string } | undefined)?.title;

  return (
    <>
      <PageHeader
        title={titolo ? `DenQr Form · ${titolo}` : 'Modulo'}
        description="Le risposte arrivano qui. Puoi cambiare domande e colori: il QR stampato resta lo stesso."
        actions={
          <>
            {qr?.shortUrl && (
              <ButtonLink href={qr.shortUrl} variant="outline" size="sm" iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                Apri il modulo
              </ButtonLink>
            )}
            <ButtonLink to="/dashboard/moduli" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
              I miei moduli
            </ButtonLink>
          </>
        }
      />
      {errore ? (
        <Alert tone="error">
          {errore}{' '}
          <Link href="/dashboard/moduli" className="font-semibold underline">Torna ai moduli</Link>
        </Alert>
      ) : !qr ? (
        <Skeleton className="h-[620px] w-full" />
      ) : (
        <>
          <div role="tablist" aria-label="Sezioni del modulo" className="mb-6 inline-flex rounded-pill border border-line bg-surface p-1">
            {(['risposte', 'modifica'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={scheda === s}
                onClick={() => setScheda(s)}
                className={cn('min-h-10 rounded-pill px-5 text-body font-semibold transition-colors', scheda === s ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
              >
                {s === 'risposte' ? 'Risposte' : 'Modifica modulo'}
              </button>
            ))}
          </div>
          {scheda === 'risposte' && <RisposteModulo qrId={qr.id} />}
          {/* L'editor resta montato (solo nascosto): passando alle risposte le modifiche non salvate non si perdono. */}
          <div className={cn(scheda !== 'modifica' && 'hidden')}>
            <FormBuilder qrId={qr.id} datiSalvati={qr.payload as Partial<DenqrFormData>} qrSalvato={salvato} />
          </div>
        </>
      )}
    </>
  );
}
