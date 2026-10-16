'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCheck, Download, Inbox, Monitor, Smartphone, Tablet, Trash2 } from 'lucide-react';
import { rispostaComeTesto } from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import {
  eliminaRispostaModulo,
  risposteModulo,
  scaricaRisposteCsv,
  segnaRisposteLette,
  type PaginaRisposte,
  type RispostaModulo,
} from '@/services/qrCodesService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';

const numero = new Intl.NumberFormat('it-IT', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
const quando = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const DISPOSITIVO: Record<string, { nome: string; icona: typeof Smartphone }> = {
  mobile: { nome: 'Telefono', icona: Smartphone },
  tablet: { nome: 'Tablet', icona: Tablet },
  desktop: { nome: 'Computer', icona: Monitor },
};

/**
 * Risposte di un DenQr Form: tre numeri, esportazione CSV e l'elenco delle
 * risposte (la più recente in alto), ognuna con tutte le domande e la sua
 * risposta. Le nuove sono evidenziate finché non si segnano come lette.
 */
export function RisposteModulo({ qrId }: { qrId: string }) {
  const [dati, setDati] = useState<PaginaRisposte | null>(null);
  const [altre, setAltre] = useState<RispostaModulo[]>([]);
  const [pagina, setPagina] = useState(1);
  const [errore, setErrore] = useState<string | null>(null);
  const [scarico, setScarico] = useState(false);
  const [daEliminare, setDaEliminare] = useState<RispostaModulo | null>(null);
  const [elimino, setElimino] = useState(false);

  const carica = useCallback(
    (p: number) =>
      risposteModulo(qrId, p, 25)
        .then((r) => {
          setDati(r);
          setAltre((prima) => (p === 1 ? r.risposte : [...prima, ...r.risposte]));
          setPagina(p);
        })
        .catch((e) => setErrore(friendlyError(e, 'Impossibile caricare le risposte.'))),
    [qrId],
  );

  useEffect(() => {
    void carica(1);
  }, [carica]);

  const csv = async () => {
    setScarico(true);
    try {
      const { blob, fileName } = await scaricaRisposteCsv(qrId);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName ?? 'risposte.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) {
      setErrore(friendlyError(e, 'Esportazione non riuscita.'));
    } finally {
      setScarico(false);
    }
  };

  const tutteLette = async () => {
    try {
      await segnaRisposteLette(qrId, { tutte: true });
      const ora = new Date().toISOString();
      setAltre((l) => l.map((r) => ({ ...r, readAt: r.readAt ?? ora })));
      setDati((d) => (d ? { ...d, nonLette: 0 } : d));
    } catch (e) {
      setErrore(friendlyError(e, 'Operazione non riuscita.'));
    }
  };

  const elimina = async () => {
    if (!daEliminare) return;
    setElimino(true);
    try {
      await eliminaRispostaModulo(qrId, daEliminare.id);
      setAltre((l) => l.filter((r) => r.id !== daEliminare.id));
      setDati((d) => (d ? { ...d, totale: d.totale - 1, nonLette: d.nonLette - (daEliminare.readAt ? 0 : 1) } : d));
      setDaEliminare(null);
    } catch (e) {
      setErrore(friendlyError(e, 'Eliminazione non riuscita.'));
    } finally {
      setElimino(false);
    }
  };

  if (errore && !dati) return <Alert tone="error">{errore}</Alert>;

  return (
    <div className="space-y-5">
      <ul className="grid grid-cols-3 gap-3">
        <Numero etichetta="Risposte totali" valore={dati?.totale} evidenza />
        <Numero etichetta="Ultimi 7 giorni" valore={dati?.ultimi7} />
        <Numero etichetta="Da leggere" valore={dati?.nonLette} />
      </ul>

      {errore && <Alert tone="error">{errore}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-body-lg font-semibold text-ink">Le risposte</h3>
        <div className="flex flex-wrap gap-2">
          {dati && dati.nonLette > 0 && (
            <Button variant="outline" size="sm" iconLeft={<CheckCheck size={15} />} onClick={() => void tutteLette()}>
              Segna tutte come lette
            </Button>
          )}
          <Button variant="dark" size="sm" iconLeft={<Download size={15} />} loading={scarico} disabled={!dati?.totale} onClick={() => void csv()}>
            Scarica CSV
          </Button>
        </div>
      </div>

      {!dati ? (
        <div className="space-y-3">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : altre.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Inbox}
            title="Ancora nessuna risposta"
            description="Stampa il QR o condividi il link del modulo: ogni risposta comparirà qui, con data e dispositivo."
            className="py-14"
          />
        </Card>
      ) : (
        <ol className="space-y-3">
          {altre.map((r, i) => {
            const nuova = !r.readAt;
            const disp = r.deviceType ? DISPOSITIVO[r.deviceType] : null;
            const IconaDisp = disp?.icona;
            return (
              <li key={r.id} className={cn('rounded-card border bg-surface p-5', nuova ? 'border-ink-deep' : 'border-line')}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-body font-semibold text-ink">#{numero.format(dati.totale - i)}</span>
                  <span className="text-label text-ink-muted">{quando.format(new Date(r.createdAt))}</span>
                  {nuova && <span className="rounded-pill bg-yellow-500 px-2 py-0.5 text-caption font-semibold text-ink">Nuova</span>}
                  <span className="ml-auto flex items-center gap-3 text-label text-ink-muted">
                    {IconaDisp && (
                      <span className="inline-flex items-center gap-1">
                        <IconaDisp size={14} aria-hidden /> {disp?.nome}
                      </span>
                    )}
                    {r.countryName && <span>{r.countryName}</span>}
                    <button
                      type="button"
                      onClick={() => setDaEliminare(r)}
                      aria-label="Elimina questa risposta"
                      className="flex size-9 items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-red-100 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </span>
                </div>
                <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {r.answers.map((a) => (
                    <div key={a.id} className={cn('min-w-0', a.kind === 'paragrafo' && 'sm:col-span-2')}>
                      <dt className="text-label text-ink-muted">{a.label}</dt>
                      <dd className="mt-0.5 text-body-lg break-words whitespace-pre-line text-ink">
                        {a.kind === 'stelle' ? `${'★'.repeat(Number(a.value))}${'☆'.repeat(5 - Number(a.value))}` : rispostaComeTesto(a.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ol>
      )}

      {dati && altre.length < dati.totale && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => void carica(pagina + 1)}>
            Mostra altre risposte
          </Button>
        </div>
      )}

      <Modal
        open={Boolean(daEliminare)}
        onClose={() => setDaEliminare(null)}
        title="Eliminare questa risposta?"
        description="La risposta sparisce dall’elenco e dal CSV. Non si può recuperare."
        size="sm"
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDaEliminare(null)}>
            Annulla
          </Button>
          <Button variant="dark" loading={elimino} onClick={() => void elimina()}>
            Elimina risposta
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function Numero({ etichetta, valore, evidenza }: { etichetta: string; valore?: number; evidenza?: boolean }) {
  return (
    <li className={cn('rounded-[20px] border p-4 md:p-5', evidenza ? 'border-ink-deep bg-ink-deep text-white' : 'border-line bg-surface')}>
      {valore === undefined ? <Skeleton className="h-9 w-16" /> : <p className="font-display-wise text-[34px] leading-none tabular-nums">{numero.format(valore)}</p>}
      <p className={cn('mt-2 text-label font-semibold', evidenza ? 'text-white/80' : 'text-ink-muted')}>{etichetta}</p>
    </li>
  );
}
