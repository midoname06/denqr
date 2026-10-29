'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { pianoQuiz, type PianoQuiz } from '@/services/qrCodesService';
import { formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';
import { Contatore, InvitoUpgrade } from './idealabPiano';

/**
 * DenQr Quiz e piano dell'account: quiz attivi, partecipazioni del mese,
 * domande per quiz, e l'invito all'upgrade quando un limite è raggiunto.
 * I limiti veri li controlla il server; qui si mostrano.
 */

export function usePianoQuiz() {
  const [piano, setPiano] = useState<PianoQuiz | null>(null);
  const ricarica = useCallback(() => {
    pianoQuiz()
      .then(setPiano)
      .catch(() => undefined);
  }, []);
  useEffect(() => ricarica(), [ricarica]);
  return { piano, ricarica };
}

const raggiunto = (q: { usati: number; limite: number | null }) => q.limite !== null && q.limite > 0 && q.usati >= q.limite;

/** Il riquadro dei consumi in cima a Quiz, con l'invito all'upgrade se un limite è raggiunto. */
export function ConsumoPianoQuiz({ piano }: { piano: PianoQuiz | null }) {
  const tr = useT();
  if (!piano) return null;
  const quizPieni = raggiunto(piano.quiz);
  const partecipazioniPiene = raggiunto(piano.partecipazioni);
  const avvisi = [
    quizPieni && tr("Hai usato tutti i quiz attivi del piano {v1}.", { v1: piano.piano.nome }),
    partecipazioniPiene && tr("Questo mese i tuoi quiz hanno raggiunto le partecipazioni previste dal piano {v1}: ripartono il mese prossimo.", { v1: piano.piano.nome }),
  ].filter(Boolean) as string[];

  return (
    <Card padding="md" className="mb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-body-lg font-bold text-ink">
          {tr("Il tuo piano: {v1}", { v1: piano.piano.nome })}
          <span className={cn('ml-2 text-body font-semibold', quizPieni ? 'text-red-600' : 'text-ink-muted')}>
            {piano.quiz.limite === null
              ? tr("{v1} quiz attivi · illimitati", { v1: formatNumber(piano.quiz.usati) })
              : tr("{v1} di {v2} quiz utilizzati", { v1: formatNumber(piano.quiz.usati), v2: formatNumber(piano.quiz.limite) })}
          </span>
        </h2>
        <p className="text-label text-ink-muted">{tr("Le partecipazioni ripartono da zero il primo giorno di ogni mese.")}</p>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Contatore etichetta="Quiz attivi" usati={piano.quiz.usati} limite={piano.quiz.limite} />
        <Contatore etichetta="Partecipazioni questo mese" usati={piano.partecipazioni.usati} limite={piano.partecipazioni.limite} />
        <div className="min-w-0">
          <p className="text-label text-ink-muted">{tr("Nel tuo piano")}</p>
          <p className="mt-1 text-body font-semibold text-ink">
            {piano.domande === null ? tr("Domande illimitate per quiz") : tr("Fino a {v1} domande per quiz", { v1: piano.domande })}
          </p>
          <p className="text-label text-ink-muted">{piano.statisticheComplete ? tr("Classifica e statistiche complete") : tr("Classifica e statistiche complete da Starter")}</p>
        </div>
      </div>
      {piano.archiviatiPerPiano > 0 && (
        <p className="mt-4 text-label text-ink-muted">
          {piano.archiviatiPerPiano === 1
            ? tr("1 quiz è stato archiviato perché supera il limite del piano: è nel Cestino con tutti i risultati e non si elimina da solo.")
            : tr("{v1} quiz sono stati archiviati perché superano il limite del piano: sono nel Cestino con tutti i risultati e non si eliminano da soli.", { v1: piano.archiviatiPerPiano })}
        </p>
      )}
      {avvisi.length > 0 && <InvitoUpgrade piano={piano} testo={avvisi.join(' ')} className="mt-4" />}
    </Card>
  );
}
