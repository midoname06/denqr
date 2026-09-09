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
        size === 'lg'
          ? 'h-[300px] sm:h-[420px] lg:h-[500px]'
          : 'h-[260px] sm:h-[340px] lg:h-[420px]',
        className,
      )}
    />
  );
}
