'use client';

import { cn } from '@/utils/cn';
import type { HeroArtName } from './heroArtNames';

/**
 * HeroArt — illustrazioni originali degli hero.
 *
 * Sono gli asset della cartella allegata: ogni immagine è stata ritagliata dal
 * mockup corrispondente e scontornata (sfondo navy/rosso/giallo rimosso), così
 * i blob del Design System restano quelli del layout e l'illustrazione ci
 * appoggia sopra esattamente come nel design originale.
 *
 * Servite da /public/hero (Next.js le espone come URL statici diretti).
 */
export function HeroArt({
  name,
  alt,
  /** Altezza massima: gli hero dei mockup arrivano a ~520px su desktop. */
  size = 'md',
  className,
}: {
  name: HeroArtName;
  alt: string;
  size?: 'md' | 'lg';
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG/WebP statici, no ottimizzazione necessaria
    <img
      src={`/hero/${name}.webp`}
      alt={alt}
      loading="eager"
      decoding="async"
      className={cn(
        // Altezza fissa, non `max-h`: le illustrazioni hanno proporzioni
        // native diverse (es. 553x664 vs 512x582), quindi con un solo tetto
        // massimo ogni pagina rendeva un hero di altezza diversa.
        'w-auto max-w-full object-contain object-bottom',
        // Sotto `lg` l'illustrazione sta SOTTO il testo, non accanto: la sua
        // altezza si somma a quella della colonna testo, quindi qui resta
        // molto più contenuta che su desktop.
        size === 'lg'
          ? 'h-[175px] sm:h-[205px] lg:h-[420px]'
          : 'h-[160px] sm:h-[185px] lg:h-[360px]',
        className,
      )}
    />
  );
}
