'use client';

import { Reveal } from '@/components/ui/Reveal';
import { FeatureGrid, type Feature } from './Sections';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Vantaggi di un tipo di QR in forma di griglia "bento": il primo è un grande
 * riquadro verde scuro con l'icona lime e un motivo a mirino, gli altri
 * alternano lime, bianco e sabbia, così non è una fila di schede uguali.
 * Le misure si adattano a 3, 4, 5 o 6 vantaggi senza lasciare buchi; con più
 * di 6 si torna alla griglia semplice.
 */

type Tono = 'scuro' | 'lime' | 'bianco' | 'sabbia';

const TONI: Record<Tono, { card: string; tile: string; titolo: string; testo: string }> = {
  scuro: { card: 'bg-ink-deep text-white', tile: 'bg-yellow-500 text-ink-deep', titolo: 'text-white', testo: 'text-white/75' },
  lime: { card: 'bg-yellow-500 text-ink-deep', tile: 'bg-ink-deep text-yellow-500', titolo: 'text-ink-deep', testo: 'text-ink-deep/75' },
  bianco: { card: 'bg-surface ring-1 ring-line', tile: 'bg-green-100 text-green-600', titolo: 'text-ink', testo: 'text-ink-muted' },
  sabbia: { card: 'bg-canvas-soft', tile: 'bg-surface text-ink-deep', titolo: 'text-ink', testo: 'text-ink-muted' },
};

/** Tono di ogni riquadro dopo il primo (che è sempre scuro). */
const ORDINE: Tono[] = ['scuro', 'lime', 'bianco', 'sabbia', 'bianco', 'sabbia'];

/** Estensione di ogni riquadro da `lg` in su, per numero di vantaggi. */
const AREE: Record<number, string[]> = {
  3: ['lg:col-span-2 lg:row-span-2', 'lg:col-span-2', 'lg:col-span-2'],
  4: ['lg:col-span-2 lg:row-span-2', 'lg:col-span-2', '', ''],
  5: ['lg:col-span-2 lg:row-span-2', '', '', '', ''],
  6: ['lg:col-span-2 lg:row-span-2', '', '', '', '', 'lg:col-span-4'],
};

/** Motivo a mirino che incornicia l'angolo del riquadro grande. */
function Mirino({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 80V30h50M120 30h50v50M80 170H30v-50M170 120v50h-50" />
      <rect x="72" y="72" width="56" height="56" rx="14" />
      <rect x="94" y="94" width="12" height="12" rx="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FeatureBento({ features }: { features: Feature[] }) {
  const tr = useT();
  const aree = AREE[features.length];
  if (!aree) return <FeatureGrid features={features} columns={features.length === 4 ? 4 : 5} />;

  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4',
        // Con 6 vantaggi l'ultimo è una riga larga e bassa, non un riquadro alto come gli altri.
        features.length === 6 ? 'lg:grid-rows-[196px_196px_auto]' : 'lg:auto-rows-[196px]',
      )}
    >
      {features.map((f, i) => {
        const grande = i === 0;
        const larga = features.length === 6 && i === 5;
        const t = TONI[grande ? 'scuro' : ORDINE[i]!];
        const Icona = f.icon;
        return (
          <Reveal
            as="li"
            key={f.title}
            delay={i * 70}
            className={cn(
              'min-h-0',
              grande ? 'col-span-2' : features.length === 3 && 'col-span-2',
              // Su telefono (2 colonne) l'ultimo riquadro dispari occupa tutta la riga: con 6 è
              // la riga larga, con 4 evita il buco accanto; da `lg` tornano le misure di AREE.
              larga && 'col-span-2',
              features.length === 4 && i === 3 && 'col-span-2 lg:col-span-1',
              aree[i],
            )}
          >
            <div
              className={cn(
                'group relative flex h-full overflow-hidden rounded-[28px] p-4 transition-transform duration-300 hover:-translate-y-1 sm:p-6',
                t.card,
                grande ? 'flex-col justify-between gap-8 lg:p-8' : larga ? 'flex-row items-center gap-5' : 'flex-col gap-4',
              )}
            >
              {grande && (
                <>
                  <span aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-pill bg-yellow-500/20 blur-3xl" />
                  <Mirino className="pointer-events-none absolute -right-10 -bottom-12 w-64 text-white/[0.07] transition-transform duration-500 group-hover:rotate-6 lg:w-80" />
                </>
              )}
              <span
                className={cn(
                  'relative flex shrink-0 items-center justify-center',
                  t.tile,
                  grande ? 'size-16 rounded-[20px]' : 'size-11 rounded-[14px]',
                )}
              >
                <Icona size={grande ? 30 : 21} strokeWidth={2.1} aria-hidden />
              </span>
              <div className="relative min-w-0">
                <h3 className={cn('font-bold', t.titolo, grande ? 'text-display-card lg:max-w-[16ch]' : 'text-body-lg leading-snug [hyphens:auto] break-words')}>
                  {tr(f.title)}
                </h3>
                <p className={cn('mt-2 leading-relaxed break-words', t.testo, grande ? 'max-w-[34ch] text-body-lg' : 'text-label')}>
                  {tr(f.description)}
                </p>
              </div>
            </div>
          </Reveal>
        );
      })}
    </ul>
  );
}
