'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { pianoIdeaLab, type PianoIdeaLab } from '@/services/qrCodesService';
import { formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * DenQr IdeaLab e piano dell'account: quanto si è usato (spazi attivi, idee
 * ed email del mese) e l'invito a passare a un piano superiore quando un
 * limite è raggiunto. I limiti veri li controlla il server; qui si mostrano.
 */

export function usePianoIdeaLab() {
  const [piano, setPiano] = useState<PianoIdeaLab | null>(null);
  const ricarica = useCallback(() => {
    pianoIdeaLab()
      .then(setPiano)
      .catch(() => undefined);
  }, []);
  useEffect(() => ricarica(), [ricarica]);
  return { piano, ricarica };
}

const raggiunto = (q: { usati: number; limite: number | null }) => q.limite !== null && q.limite > 0 && q.usati >= q.limite;

/** Dove si cambia piano: dal Free la pagina dei prezzi, dagli altri la fatturazione. */
export const linkUpgrade = (piano: { piano: { codice: string } } | null) => (!piano || piano.piano.codice === 'free' ? '/prezzi' : '/dashboard/fatturazione');

/** Invito all'upgrade, con il testo di cosa è stato raggiunto. */
export function InvitoUpgrade({ piano, testo, className }: { piano: { piano: { codice: string } } | null; testo: string; className?: string }) {
  const tr = useT();
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 rounded-input border border-yellow-500/60 bg-yellow-100/60 px-4 py-3', className)}>
      <p className="min-w-0 flex-1 basis-64 text-body text-ink">{testo}</p>
      <ButtonLink to={linkUpgrade(piano)} variant="primary" size="sm" uppercase={false} iconRight={<ArrowUpRight size={14} />}>
        {tr("Passa a un piano superiore")}
      </ButtonLink>
    </div>
  );
}

export function Contatore({ etichetta, usati, limite, assente }: { etichetta: string; usati: number; limite: number | null; assente?: string }) {
  const tr = useT();
  const pieno = limite !== null && limite > 0 && usati >= limite;
  const percento = limite && limite > 0 ? Math.min(100, Math.round((usati / limite) * 100)) : 0;
  return (
    <div className="min-w-0">
      <p className="text-label text-ink-muted">{tr(etichetta)}</p>
      {assente ? (
        <p className="mt-1 text-body font-semibold text-ink-muted">{tr(assente)}</p>
      ) : limite === null ? (
        <p className="mt-1 text-body font-semibold text-ink">
          {tr("{v1} · illimitate", { v1: formatNumber(usati) })}
        </p>
      ) : (
        <>
          <p className={cn('mt-1 text-body font-semibold tabular-nums', pieno ? 'text-red-600' : 'text-ink')}>
            {tr("{v1} di {v2}", { v1: formatNumber(usati), v2: formatNumber(limite) })}
          </p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-canvas-soft" aria-hidden>
            <div className={cn('h-full rounded-pill', pieno ? 'bg-red-500' : 'bg-ink')} style={{ width: `${percento}%` }} />
          </div>
        </>
      )}
    </div>
  );
}

/** Il riquadro dei consumi in cima a IdeaLab, con l'invito all'upgrade se un limite è raggiunto. */
export function ConsumoPianoIdeaLab({ piano }: { piano: PianoIdeaLab | null }) {
  const tr = useT();
  if (!piano) return null;
  const spaziPieni = raggiunto(piano.spazi);
  const ideePiene = raggiunto(piano.idee);
  const emailPiene = raggiunto(piano.email);
  const spazi =
    piano.spazi.limite === null
      ? tr("{v1} spazi attivi · illimitati", { v1: formatNumber(piano.spazi.usati) })
      : tr("{v1} di {v2} spazi utilizzati", { v1: formatNumber(piano.spazi.usati), v2: formatNumber(piano.spazi.limite) });
  const avvisi = [
    spaziPieni && tr("Hai usato tutti gli spazi IdeaLab del piano {v1}.", { v1: piano.piano.nome }),
    ideePiene && tr("Questo mese i tuoi laboratori hanno ricevuto tutte le idee previste dal piano {v1}: le nuove ripartono il mese prossimo.", { v1: piano.piano.nome }),
    emailPiene && tr("Hai inviato tutte le email ai partecipanti previste questo mese dal piano {v1}.", { v1: piano.piano.nome }),
  ].filter(Boolean) as string[];

  return (
    <Card padding="md" className="mb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-body-lg font-bold text-ink">
          {tr("Il tuo piano: {v1}", { v1: piano.piano.nome })}
          <span className={cn('ml-2 text-body font-semibold', spaziPieni ? 'text-red-600' : 'text-ink-muted')}>{spazi}</span>
        </h2>
        <p className="text-label text-ink-muted">{tr("Idee ed email ripartono da zero il primo giorno di ogni mese.")}</p>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Contatore etichetta="Spazi IdeaLab attivi" usati={piano.spazi.usati} limite={piano.spazi.limite} />
        <Contatore etichetta="Idee ricevute questo mese" usati={piano.idee.usati} limite={piano.idee.limite} />
        <Contatore
          etichetta="Email ai partecipanti questo mese"
          usati={piano.email.usati}
          limite={piano.email.limite}
          assente={piano.email.limite === 0 ? 'Non incluse nel tuo piano' : undefined}
        />
      </div>
      {piano.archiviatiPerPiano > 0 && (
        <p className="mt-4 text-label text-ink-muted">
          {piano.archiviatiPerPiano === 1
            ? tr("1 spazio è stato archiviato perché supera il limite del piano: è nel Cestino con tutte le sue idee e non si elimina da solo.")
            : tr("{v1} spazi sono stati archiviati perché superano il limite del piano: sono nel Cestino con tutte le loro idee e non si eliminano da soli.", { v1: piano.archiviatiPerPiano })}
        </p>
      )}
      {avvisi.length > 0 && <InvitoUpgrade piano={piano} testo={avvisi.join(' ')} className="mt-4" />}
    </Card>
  );
}
