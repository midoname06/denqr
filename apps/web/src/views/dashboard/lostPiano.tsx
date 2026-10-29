'use client';

import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { Backpack, Bike, KeyRound, Luggage, Package, PawPrint } from 'lucide-react';
import type { LostCategoria, LostStato } from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { pianoLost, type PianoLost } from '@/services/qrCodesService';
import { formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';
import { Contatore, InvitoUpgrade } from './idealabPiano';

/**
 * DenQr Lost e piano dell'account: oggetti registrati, email di notifica del
 * mese e l'invito all'upgrade quando un limite è raggiunto. I limiti veri li
 * controlla il server; qui si mostrano. Anche categorie e stati, condivisi
 * da lista, pagina dell'oggetto ed editor.
 */

export function usePianoLost() {
  const [piano, setPiano] = useState<PianoLost | null>(null);
  const ricarica = useCallback(() => {
    pianoLost()
      .then(setPiano)
      .catch(() => undefined);
  }, []);
  useEffect(() => ricarica(), [ricarica]);
  return { piano, ricarica };
}

export const CATEGORIE: Record<LostCategoria, { nome: string; icona: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }> }> = {
  chiavi: { nome: 'Chiavi', icona: KeyRound },
  valigia: { nome: 'Valigia', icona: Luggage },
  zaino: { nome: 'Zaino', icona: Backpack },
  animale: { nome: 'Animale', icona: PawPrint },
  bicicletta: { nome: 'Bicicletta', icona: Bike },
  altro: { nome: 'Altro', icona: Package },
};

export const STATI: Record<LostStato, { nome: string; spiegazione: string; pastiglia: string; punto: string }> = {
  sicuro: { nome: 'Al sicuro', spiegazione: 'Ce l’hai tu. Chi trova l’oggetto può comunque scriverti.', pastiglia: 'bg-green-100 text-green-600', punto: 'bg-green-500' },
  smarrito: { nome: 'Smarrito', spiegazione: 'La pagina mostra un avviso in rosso che invita a contattarti.', pastiglia: 'bg-red-100 text-red-500', punto: 'bg-red-500' },
  ritrovato: { nome: 'Ritrovato', spiegazione: 'La pagina dice che l’hai già ritrovato, ma resta possibile scriverti.', pastiglia: 'bg-[#E7F0FF] text-[#1D4ED8]', punto: 'bg-[#1D4ED8]' },
};

export function PastigliaStato({ stato, className }: { stato?: string; className?: string }) {
  const tr = useT();
  const s = STATI[(stato as LostStato) in STATI ? (stato as LostStato) : 'sicuro'];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-label font-semibold', s.pastiglia, className)}>
      <span className={cn('size-2 rounded-pill', s.punto)} aria-hidden />
      {tr(s.nome)}
    </span>
  );
}

const raggiunto = (q: { usati: number; limite: number | null }) => q.limite !== null && q.limite > 0 && q.usati >= q.limite;

/** Il riquadro dei consumi in cima a DenQr Lost, con l'invito all'upgrade se un limite è raggiunto. */
export function ConsumoPianoLost({ piano }: { piano: PianoLost | null }) {
  const tr = useT();
  if (!piano) return null;
  const pieni = raggiunto(piano.oggetti);
  const emailFinite = raggiunto(piano.email);
  const avvisi = [
    pieni && tr("Hai registrato tutti gli oggetti del piano {v1}.", { v1: piano.piano.nome }),
    emailFinite && tr("Questo mese hai ricevuto tutte le email di notifica del piano {v1}: i messaggi arrivano comunque qui, le email ripartono il mese prossimo.", { v1: piano.piano.nome }),
  ].filter(Boolean) as string[];

  return (
    <Card padding="md" className="mb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-body-lg font-bold text-ink">
          {tr("Il tuo piano: {v1}", { v1: piano.piano.nome })}
          <span className={cn('ml-2 text-body font-semibold', pieni ? 'text-red-600' : 'text-ink-muted')}>
            {piano.oggetti.limite === null
              ? tr("{v1} oggetti · illimitati", { v1: formatNumber(piano.oggetti.usati) })
              : tr("{v1} di {v2} oggetti registrati", { v1: formatNumber(piano.oggetti.usati), v2: formatNumber(piano.oggetti.limite) })}
          </span>
        </h2>
        <p className="text-label text-ink-muted">{tr("Le email di notifica ripartono da zero il primo giorno di ogni mese.")}</p>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Contatore etichetta="Oggetti registrati" usati={piano.oggetti.usati} limite={piano.oggetti.limite} />
        <Contatore etichetta="Email di notifica questo mese" usati={piano.email.usati} limite={piano.email.limite} />
        <div className="min-w-0">
          <p className="text-label text-ink-muted">{tr("Messaggi")}</p>
          <p className="mt-1 text-body font-semibold text-ink">{tr("Sempre ricevuti, anche oltre il limite delle email")}</p>
        </div>
      </div>
      {piano.archiviatiPerPiano > 0 && (
        <p className="mt-4 text-label text-ink-muted">
          {piano.archiviatiPerPiano === 1
            ? tr("1 oggetto è stato archiviato perché supera il limite del piano: è nel Cestino con i suoi messaggi e non si elimina da solo.")
            : tr("{v1} oggetti sono stati archiviati perché superano il limite del piano: sono nel Cestino con i loro messaggi e non si eliminano da soli.", { v1: piano.archiviatiPerPiano })}
        </p>
      )}
      {avvisi.length > 0 && <InvitoUpgrade piano={piano} testo={avvisi.join(' ')} className="mt-4" />}
    </Card>
  );
}
