'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import type { StatoVoto } from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { pianoVote, type PianoVote, type RisultatiVote } from '@/services/qrCodesService';
import { formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';
import { Contatore, InvitoUpgrade } from './idealabPiano';

/**
 * DenQr Vote e piano dell'account: votazioni attive, voti del mese, e
 * l'invito all'upgrade quando un limite è raggiunto. I limiti veri li
 * controlla il server; qui si mostrano. Anche stati e barre dei risultati,
 * condivisi da lista, pagina della votazione e schermo intero.
 */

export function usePianoVote() {
  const [piano, setPiano] = useState<PianoVote | null>(null);
  const ricarica = useCallback(() => {
    pianoVote()
      .then(setPiano)
      .catch(() => undefined);
  }, []);
  useEffect(() => ricarica(), [ricarica]);
  return { piano, ricarica };
}

export const STATI_VOTO: Record<StatoVoto, { nome: string; pastiglia: string; punto: string }> = {
  bozza: { nome: 'Bozza', pastiglia: 'bg-canvas-soft text-ink-muted', punto: 'bg-line-strong' },
  attiva: { nome: 'Attiva', pastiglia: 'bg-green-100 text-green-600', punto: 'bg-green-500 animate-pulse' },
  pausa: { nome: 'In pausa', pastiglia: 'bg-[#FFF4DC] text-[#8A5A00]', punto: 'bg-[#F5A524]' },
  chiusa: { nome: 'Chiusa', pastiglia: 'bg-ink text-white', punto: 'bg-white' },
};

export function PastigliaVoto({ stato, className }: { stato: StatoVoto; className?: string }) {
  const tr = useT();
  const s = STATI_VOTO[stato] ?? STATI_VOTO.bozza;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-label font-semibold', s.pastiglia, className)}>
      <span className={cn('size-2 rounded-pill', s.punto)} aria-hidden />
      {tr(s.nome)}
    </span>
  );
}

/** Barre dei risultati (animate al cambio dei numeri). `grande` per lo schermo intero. */
export function BarreRisultati({ r, grande }: { r: Pick<RisultatiVote, 'opzioni' | 'inTesta' | 'totale'>; grande?: boolean }) {
  const tr = useT();
  return (
    <ol className={cn('space-y-4', grande && 'space-y-7')}>
      {r.opzioni.map((o) => {
        const testa = r.totale > 0 && r.inTesta.includes(o.id);
        return (
          <li key={o.id}>
            <div className={cn('flex items-baseline justify-between gap-4', grande ? 'text-[clamp(20px,2.6vw,40px)]' : 'text-body')}>
              <span className={cn('flex min-w-0 items-center gap-2 font-semibold break-words', grande ? 'text-white' : 'text-ink')}>
                {testa && <Trophy className={cn('shrink-0', grande ? 'size-[0.9em] text-yellow-500' : 'size-4 text-ink-deep')} aria-label={tr("In testa")} />}
                {o.testo}
              </span>
              <span className={cn('shrink-0 tabular-nums', grande ? 'font-display-wise text-yellow-500' : 'font-bold text-ink')}>
                {o.percentuale}%{' '}
                <span className={cn('font-sans font-medium', grande ? 'text-[0.55em] text-white/70' : 'text-label text-ink-muted')}>· {formatNumber(o.voti)}</span>
              </span>
            </div>
            <div className={cn('mt-2 overflow-hidden rounded-pill', grande ? 'h-[clamp(16px,2.2vw,34px)] bg-white/10' : 'h-3 bg-canvas-soft')} aria-hidden>
              <div
                className={cn('h-full rounded-pill transition-[width] duration-700 ease-out', testa ? 'bg-yellow-500' : grande ? 'bg-white/45' : 'bg-line-strong')}
                style={{ width: `${o.percentuale}%` }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const raggiunto = (q: { usati: number; limite: number | null }) => q.limite !== null && q.limite > 0 && q.usati >= q.limite;

/** Il riquadro dei consumi in cima a DenQr Vote, con l'invito all'upgrade se un limite è raggiunto. */
export function ConsumoPianoVote({ piano }: { piano: PianoVote | null }) {
  const tr = useT();
  if (!piano) return null;
  const piene = raggiunto(piano.votazioni);
  const votiFiniti = raggiunto(piano.voti);
  const avvisi = [
    piene && tr("Hai già tutte le votazioni attive del piano {v1}: chiudine una o mettila in pausa per avviarne un'altra.", { v1: piano.piano.nome }),
    votiFiniti && tr("Questo mese le tue votazioni hanno ricevuto tutti i voti previsti dal piano {v1}: restano consultabili, ma accettano nuovi voti solo dal mese prossimo.", { v1: piano.piano.nome }),
  ].filter(Boolean) as string[];
  return (
    <Card padding="md" className="mb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-body-lg font-bold text-ink">{tr("Il tuo piano: {v1}", { v1: piano.piano.nome })}</h2>
        <p className="text-label text-ink-muted">{tr("I voti ripartono da zero il primo giorno di ogni mese.")}</p>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Contatore etichetta="Votazioni attive" usati={piano.votazioni.usati} limite={piano.votazioni.limite} />
        <Contatore etichetta="Voti questo mese" usati={piano.voti.usati} limite={piano.voti.limite} />
        <div className="min-w-0">
          <p className="text-label text-ink-muted">{tr("Nel tuo piano")}</p>
          <p className="mt-1 text-body font-semibold text-ink">{tr("Fino a {v1} risposte per votazione", { v1: piano.opzioni })}</p>
          <p className="text-label text-ink-muted">{piano.schermoIntero ? tr("Risultati a schermo intero inclusi") : tr("Schermo intero da Starter")}</p>
        </div>
      </div>
      {avvisi.length > 0 && <InvitoUpgrade piano={piano} testo={avvisi.join(' ')} className="mt-4" />}
    </Card>
  );
}
