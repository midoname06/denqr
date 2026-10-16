'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ClipboardList, ExternalLink, Inbox, Pencil, Plus, Search } from 'lucide-react';
import type { DenqrFormData } from '@qrv/core';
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
import { getQrCode, listQrCodes, riepilogoModuli, type RiepilogoModulo } from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import type { GeneratedQr } from '@/services/qrService';
import type { QrCodeRecord } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

/**
 * I DenQr Form dell'organizzazione, in tabella come "Gestisci moduli" del
 * video: totali in alto (risposte e scansioni), poi una riga per modulo con
 * Modifica / Risposte, data, numero di risposte, QR e scansioni.
 */
export function ModuliListaPage() {
  const { me } = useSession({ redirect: false });
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [conti, setConti] = useState<Map<string, RiepilogoModulo>>(new Map());
  const [cerca, setCerca] = useState('');
  const [error, setError] = useState<string | null>(null);
  const pianoConModulo = (me?.entitlements?.features as { denqr_form?: boolean } | undefined)?.denqr_form === true;

  useEffect(() => {
    listQrCodes({ typeId: 'denqrform', status: 'all' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare i moduli.')));
    riepilogoModuli()
      .then((l) => setConti(new Map(l.map((x) => [x.qrId, x]))))
      .catch(() => undefined);
  }, []);

  const visibili = (rows ?? []).filter((r) => {
    const t = ((r.payload as Partial<DenqrFormData>)?.title || r.name).toLowerCase();
    return t.includes(cerca.trim().toLowerCase());
  });
  const totRisposte = [...conti.values()].reduce((a, x) => a + x.totale, 0);
  const totScansioni = (rows ?? []).reduce((a, r) => a + (r.scans ?? 0), 0);

  return (
    <>
      <PageHeader
        title="I miei moduli"
        description="Le risposte arrivano qui. Ogni modulo ha il suo QR, che non cambia anche se modifichi le domande."
        actions={
          <div className="flex items-center gap-5">
            <Totale etichetta="Risposte" valore={totRisposte} />
            <Totale etichetta="Scansioni dei QR" valore={totScansioni} />
          </div>
        }
      />

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {me && !pianoConModulo && (
        <Alert tone="info" className="mb-4">
          Puoi creare e provare il tuo modulo; per pubblicarlo serve il piano Starter o Pro.{' '}
          <Link href="/prezzi" className="font-semibold underline">Vedi i piani</Link>
        </Alert>
      )}

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <ButtonLink to="/dashboard/moduli/nuovo" variant="primary" size="sm" iconLeft={<Plus size={14} />}>
            Crea modulo
          </ButtonLink>
          <label className="relative ml-auto w-full sm:w-64">
            <span className="sr-only">Cerca un modulo</span>
            <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              value={cerca}
              onChange={(e) => setCerca(e.target.value)}
              placeholder="Cerca"
              className="h-10 w-full rounded-pill border border-line-strong bg-surface pr-3 pl-9 text-body text-ink focus:border-ink focus:outline-none"
            />
          </label>
        </div>

        {!rows ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Nessun modulo ancora"
            description="Crea un modulo con le tue domande, stampalo come QR e ricevi le risposte qui, pronte da scaricare in CSV."
            action={<ButtonLink to="/dashboard/moduli/nuovo" variant="primary" iconLeft={<Plus size={14} />}>Crea il tuo modulo</ButtonLink>}
            className="py-14"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line text-label text-ink-muted">
                  <th scope="col" className="px-4 py-3 font-semibold">Modulo</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Azioni</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Creato il</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Risposte</th>
                  <th scope="col" className="px-4 py-3 font-semibold">QR Code</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Scansioni</th>
                </tr>
              </thead>
              <tbody>
                {visibili.map((r) => {
                  const p = (r.payload ?? {}) as Partial<DenqrFormData>;
                  const c = conti.get(r.id);
                  return (
                    <tr key={r.id} className="border-b border-line last:border-0 hover:bg-canvas-soft/50">
                      <td className="px-4 py-3">
                        <p className="max-w-[260px] truncate text-body font-semibold text-ink">{p.title || r.name}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone={r.status === 'active' ? 'green' : r.status === 'paused' ? 'yellow' : 'neutral'}>
                            {r.status === 'active' ? 'Online' : r.status === 'paused' ? 'In pausa' : r.status}
                          </Badge>
                          <span className="text-label text-ink-muted">Modificato il {formatDate(r.updatedAt)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1.5">
                          <ButtonLink to={`/dashboard/moduli/${r.id}`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />}>
                            Modifica
                          </ButtonLink>
                          <ButtonLink to={`/dashboard/moduli/${r.id}?scheda=risposte`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Inbox size={13} />}>
                            Risposte{c?.nonLette ? ` · ${c.nonLette} nuove` : ''}
                          </ButtonLink>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-body text-ink">{formatDate(r.createdAt)}</td>
                      <td className="px-4 py-3 text-right font-display-wise text-[24px] tabular-nums text-ink">{formatNumber(c?.totale ?? 0)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={52} showBrackets={false} />
                          {r.shortUrl && (
                            <a href={r.shortUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-pill px-2 text-label font-semibold text-ink-deep hover:bg-yellow-100">
                              <ExternalLink size={13} aria-hidden /> Apri
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-body-lg font-semibold tabular-nums text-ink">{formatNumber(r.scans)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {visibili.length === 0 && <p className="p-6 text-center text-body text-ink-muted">Nessun modulo corrisponde a “{cerca}”.</p>}
          </div>
        )}
      </Card>
    </>
  );
}

function Totale({ etichetta, valore }: { etichetta: string; valore: number }) {
  return (
    <div className="text-right">
      <p className="text-label text-ink-muted">{etichetta}</p>
      <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink-deep">{formatNumber(valore)}</p>
    </div>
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
