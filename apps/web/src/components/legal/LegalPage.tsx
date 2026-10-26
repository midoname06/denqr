import type { ReactNode } from 'react';
import { Hero } from '@/components/site/Hero';

/** Stile del testo lungo (privacy, termini, articoli): una colonna, titoli e liste leggibili. */
export const CLASSI_TESTO =
  'container-site max-w-[780px] py-12 text-body-lg leading-relaxed text-ink md:py-16 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-[21px] [&_h2]:font-extrabold [&_h2]:text-ink [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-body-lg [&_h3]:font-bold [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_a]:font-semibold [&_a]:break-words [&_:not(pre)>code]:break-all [&_a]:text-indigo-500 [&_a]:underline-offset-2 hover:[&_a]:underline [&_strong]:font-bold';

/**
 * Impaginazione comune delle pagine legali (privacy, termini): hero compatto
 * e testo a colonna singola, leggibile. I contenuti sono nelle singole view.
 */
export function LegalPage({
  eyebrow,
  title,
  updated,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  /** Data dell'ultima revisione, in chiaro (es. "11 settembre 2026"). */
  updated: string;
  /** Sottotitolo già pronto (nelle lingue diverse dall'italiano); se manca: "Ultimo aggiornamento: …". */
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Hero
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle ?? `Ultimo aggiornamento: ${updated}`}
        cta={null}
        compact
      />
      <article className={CLASSI_TESTO}>
        {children}
      </article>
    </>
  );
}
