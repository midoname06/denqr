'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { VOTI_MINIMI_VISIBILI, type RiepilogoValutazione, type StrumentoValutabile } from '@qrv/core';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { ApiError, api } from '@/lib/api';
import { cn } from '@/utils/cn';

/**
 * "Vota questo generatore": da 1 a 5 stelle, un voto per browser e per
 * strumento (si può cambiare). Il browser tiene un identificativo casuale e i
 * propri voti in localStorage; i voti si contano sul server
 * (`POST /public/valutazioni`). La media si mostra da VOTI_MINIMI_VISIBILI voti.
 */

const VOTANTE = 'denqr:votante';
const MIEI_VOTI = 'denqr:voti-strumenti';

function leggiMieiVoti(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MIEI_VOTI) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

function idVotante(): string {
  try {
    let id = localStorage.getItem(VOTANTE);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VOTANTE, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function VotaStrumento({ strumento, iniziale }: { strumento: StrumentoValutabile; iniziale?: RiepilogoValutazione }) {
  const tr = useT();
  const lingua = useLingua();
  const [riepilogo, setRiepilogo] = useState<RiepilogoValutazione>(iniziale ?? { media: 0, voti: 0 });
  const [mio, setMio] = useState<number | null>(null);
  const [sopra, setSopra] = useState<number | null>(null);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [grazie, setGrazie] = useState(false);

  useEffect(() => {
    setMio(leggiMieiVoti()[strumento] ?? null);
  }, [strumento]);

  async function vota(stelle: number) {
    if (invio) return;
    setInvio(true);
    setErrore(null);
    try {
      const r = await api<RiepilogoValutazione & { stelle: number }>('/api/v1/public/valutazioni', {
        method: 'POST',
        body: { strumento, stelle, votante: idVotante(), lingua },
      });
      setRiepilogo({ media: r.media, voti: r.voti });
      setMio(stelle);
      setGrazie(true);
      try {
        localStorage.setItem(MIEI_VOTI, JSON.stringify({ ...leggiMieiVoti(), [strumento]: stelle }));
      } catch {
        /* storage bloccato: il voto è comunque salvato */
      }
    } catch (e) {
      setErrore(e instanceof ApiError && e.code === 'RATE_LIMITED'
        ? tr('Da questa rete sono già arrivati diversi voti: riprova domani.')
        : tr('Il voto non è stato salvato. Riprova tra poco.'));
    } finally {
      setInvio(false);
    }
  }

  const numero = (n: number) => new Intl.NumberFormat(lingua, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
  const evidenziate = sopra ?? mio ?? 0;
  const mostraMedia = riepilogo.voti >= VOTI_MINIMI_VISIBILI;

  return (
    <section className="container-site pb-14">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 rounded-card bg-surface px-5 py-7 text-center ring-1 ring-line sm:px-8">
        <h2 className="text-body-lg font-bold text-ink">{tr('Ti è stato utile questo generatore?')}</h2>
        <div className="flex gap-1" role="radiogroup" aria-label={tr('Vota da 1 a 5 stelle')} onMouseLeave={() => setSopra(null)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={mio === n}
              aria-label={tr('Voto {n} su 5', { n })}
              disabled={invio}
              onMouseEnter={() => setSopra(n)}
              onFocus={() => setSopra(n)}
              onBlur={() => setSopra(null)}
              onClick={() => void vota(n)}
              className="flex size-11 items-center justify-center rounded-pill transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ink disabled:opacity-60"
            >
              <Star
                size={30}
                strokeWidth={1.8}
                aria-hidden
                className={cn(n <= evidenziate ? 'fill-yellow-500 text-yellow-600' : 'fill-transparent text-ink-muted')}
              />
            </button>
          ))}
        </div>
        <p className="text-body text-ink-muted" aria-live="polite">
          {errore ?? (grazie && mio
            ? tr('Grazie! Il tuo voto: {n} su 5.', { n: mio })
            : mio
              ? tr('Il tuo voto: {n} su 5. Puoi cambiarlo quando vuoi.', { n: mio })
              : tr('Tocca le stelle per votare: un voto per persona.'))}
        </p>
        {mostraMedia && (
          <p className="text-label font-semibold text-ink">
            {tr('Media {media} su 5 · {voti} voti', { media: numero(riepilogo.media), voti: riepilogo.voti })}
          </p>
        )}
      </div>
    </section>
  );
}
