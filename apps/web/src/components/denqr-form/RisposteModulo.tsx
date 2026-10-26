'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCheck, Download, Inbox, Monitor, Smartphone, Tablet, Trash2, X } from 'lucide-react';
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
import { useT } from '@/i18n/Traduzioni';

const numero = new Intl.NumberFormat('it-IT', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
const quando = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const testoRisposta = (a?: RispostaModulo['answers'][number]) =>
  !a ? '' : a.kind === 'stelle' ? `${'★'.repeat(Number(a.value))}${'☆'.repeat(5 - Number(a.value))}` : rispostaComeTesto(a.value);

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
  const tr = useT();
  const [dati, setDati] = useState<PaginaRisposte | null>(null);
  const [altre, setAltre] = useState<RispostaModulo[]>([]);
  const [pagina, setPagina] = useState(1);
  const [errore, setErrore] = useState<string | null>(null);
  const [scarico, setScarico] = useState(false);
  const [daEliminare, setDaEliminare] = useState<RispostaModulo | null>(null);
  const [elimino, setElimino] = useState(false);
  const [aperta, setAperta] = useState<RispostaModulo | null>(null);

  /* Le colonne: le domande che compaiono nelle risposte, al massimo 4. */
  const conPunteggio = altre.some((r) => r.score != null);
  const colonne = useMemo(() => {
    const viste = new Map<string, string>();
    for (const r of altre) for (const a of r.answers) if (!viste.has(a.id)) viste.set(a.id, a.label);
    return [...viste].slice(0, 4).map(([id, label]) => ({ id, label }));
  }, [altre]);

  /* Aprire una risposta la segna come letta. */
  const apri = (r: RispostaModulo) => {
    setAperta(r);
    if (r.readAt) return;
    const ora = new Date().toISOString();
    setAltre((l) => l.map((x) => (x.id === r.id ? { ...x, readAt: ora } : x)));
    setDati((d) => (d ? { ...d, nonLette: Math.max(0, d.nonLette - 1) } : d));
    void segnaRisposteLette(qrId, { ids: [r.id] }).catch(() => undefined);
  };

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
      setAperta(null);
    } catch (e) {
      setErrore(friendlyError(e, 'Eliminazione non riuscita.'));
    } finally {
      setElimino(false);
    }
  };

  if (errore && !dati) return <Alert tone="error">{tr(errore)}</Alert>;

  return (
    <div className="space-y-5">
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        <Numero etichetta={tr("Risposte totali")} valore={dati?.totale} evidenza />
        <Numero etichetta={tr("Ultimi 7 giorni")} valore={dati?.ultimi7} />
        <Numero etichetta={tr("Da leggere")} valore={dati?.nonLette} />
      </ul>

      {errore && <Alert tone="error">{tr(errore)}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-body-lg font-semibold text-ink">{tr("Le risposte")}</h3>
        <div className="flex flex-wrap gap-2">
          {dati && dati.nonLette > 0 && (
            <Button variant="outline" size="sm" iconLeft={<CheckCheck size={15} />} onClick={() => void tutteLette()}>
              {tr("Segna tutte come lette")}
            </Button>
          )}
          <Button variant="dark" size="sm" iconLeft={<Download size={15} />} loading={scarico} disabled={!dati?.totale} onClick={() => void csv()}>
            {tr("Scarica CSV")}
          </Button>
        </div>
      </div>

      {!dati ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : altre.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Inbox}
            title={tr("Ancora nessuna risposta")}
            description={tr("Stampa il QR o condividi il link del modulo: ogni risposta comparirà qui, con data e dispositivo.")}
            className="py-14"
          />
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-line text-label text-ink-muted">
                  <th scope="col" className="w-14 px-4 py-3 font-semibold">#</th>
                  {colonne.map((c) => (
                    <th key={c.id} scope="col" className="px-4 py-3 font-semibold">{tr(c.label)}</th>
                  ))}
                  {conPunteggio && <th scope="col" className="px-4 py-3 font-semibold">{tr("Punteggio")}</th>}
                  <th scope="col" className="px-4 py-3 font-semibold">{tr("Ricevuta")}</th>
                </tr>
              </thead>
              <tbody>
                {altre.map((r, i) => {
                  const perId = new Map(r.answers.map((a) => [a.id, a]));
                  return (
                    <tr
                      key={r.id}
                      onClick={() => apri(r)}
                      className={cn('cursor-pointer border-b border-line last:border-0 transition-colors hover:bg-yellow-100/60', aperta?.id === r.id && 'bg-yellow-100', !r.readAt && 'font-semibold')}
                    >
                      <td className="px-4 py-3 text-body tabular-nums text-ink-muted">
                        <span className="inline-flex items-center gap-1.5">
                          {!r.readAt && <span className="size-2 rounded-pill bg-yellow-500 ring-2 ring-ink-deep/20" aria-label={tr("Nuova")} />}
                          {numero.format(dati.totale - i)}
                        </span>
                      </td>
                      {colonne.map((c) => (
                        <td key={c.id} className="max-w-[220px] truncate px-4 py-3 text-body text-ink">
                          {testoRisposta(perId.get(c.id)) || <span className="text-ink-subtle">—</span>}
                        </td>
                      ))}
                      {conPunteggio && (
                        <td className="px-4 py-3 text-body whitespace-nowrap tabular-nums text-ink">{r.score != null ? `${r.score} / ${r.scoreMax}` : <span className="text-ink-subtle">—</span>}</td>
                      )}
                      <td className="px-4 py-3 text-label whitespace-nowrap text-ink-muted">{quando.format(new Date(r.createdAt))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pannello laterale con la risposta completa, come nel video. */}
      {aperta && (
        <>
          <button type="button" aria-label={tr("Chiudi")} onClick={() => setAperta(null)} className="fixed inset-0 z-[90] bg-ink/30" />
          <aside role="dialog" aria-label={tr("Risposta")} className="fixed inset-y-0 right-0 z-[91] flex w-full max-w-[440px] animate-fade-up flex-col bg-surface shadow-[0_0_60px_-10px_rgba(14,15,12,0.4)]">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-body-lg font-semibold text-ink">{tr("Risposta #")}{numero.format(dati!.totale - altre.findIndex((x) => x.id === aperta.id))}</p>
                <p className="text-label text-ink-muted">
                  {quando.format(new Date(aperta.createdAt))}
                  {aperta.deviceType && DISPOSITIVO[aperta.deviceType] ? ` · ${DISPOSITIVO[aperta.deviceType]!.nome}` : ''}
                  {aperta.countryName ? ` · ${aperta.countryName}` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setAperta(null)} aria-label={tr("Chiudi")} className="flex size-9 items-center justify-center rounded-pill text-ink hover:bg-canvas-soft">
                <X size={18} />
              </button>
            </div>
            <dl className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {aperta.score != null && (
                <div className="rounded-[12px] bg-yellow-100 px-3 py-2.5">
                  <dt className="text-label font-semibold text-ink-deep">{tr("Punteggio del quiz")}</dt>
                  <dd className="mt-0.5 text-body-lg font-semibold text-ink">{aperta.score} / {aperta.scoreMax}{aperta.scoreMax ? ` (${Math.round((aperta.score / aperta.scoreMax) * 100)}%)` : ''}</dd>
                </div>
              )}
              {aperta.answers.map((a) => (
                <div key={a.id}>
                  <dt className="text-label font-semibold text-ink-muted">{tr(a.label)}</dt>
                  <dd className="mt-1 rounded-[12px] bg-canvas-soft px-3 py-2.5 text-body-lg break-words whitespace-pre-line text-ink">{testoRisposta(a)}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-2 border-t border-line px-5 py-4">
              <Button variant="outline" iconLeft={<Trash2 size={15} />} onClick={() => setDaEliminare(aperta)} className="text-red-500">
                {tr("Elimina")}
              </Button>
              <Button variant="dark" className="ml-auto" onClick={() => setAperta(null)}>
                {tr("Chiudi")}
              </Button>
            </div>
          </aside>
        </>
      )}

      {dati && altre.length < dati.totale && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => void carica(pagina + 1)}>
            {tr("Mostra altre risposte")}
          </Button>
        </div>
      )}

      <Modal
        open={Boolean(daEliminare)}
        onClose={() => setDaEliminare(null)}
        title={tr("Eliminare questa risposta?")}
        description={tr("La risposta sparisce dall’elenco e dal CSV. Non si può recuperare.")}
        size="sm"
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setDaEliminare(null)}>
            {tr("Annulla")}
          </Button>
          <Button variant="dark" loading={elimino} onClick={() => void elimina()}>
            {tr("Elimina risposta")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function Numero({ etichetta, valore, evidenza }: { etichetta: string; valore?: number; evidenza?: boolean }) {
  const tr = useT();
  return (
    <li className={cn('min-w-0 rounded-[20px] border p-3 sm:p-4 md:p-5', evidenza ? 'border-ink-deep bg-ink-deep text-white' : 'border-line bg-surface')}>
      {valore === undefined ? <Skeleton className="h-9 w-16" /> : <p className="font-display-wise text-[34px] leading-none tabular-nums">{numero.format(valore)}</p>}
      <p className={cn('mt-2 text-label font-semibold break-words hyphens-auto', evidenza ? 'text-white/80' : 'text-ink-muted')}>{tr(etichetta)}</p>
    </li>
  );
}
