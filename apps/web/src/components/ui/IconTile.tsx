'use client';

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * IconTile — quadrato arrotondato con sfondo tenue e icona a colori,
 * usato nelle righe "Personalizza il tuo QR Code", nelle card tipo QR
 * e nei blocchi "Dove puoi usarlo".
 *
 * Il colore arriva dal tipo di QR (vedi `mock/qrTypes.ts`): il DS dei
 * mockup usa un colore proprietario per ogni tipo di contenuto.
 */
export type IconTileSize = 'sm' | 'md' | 'lg';

const BOX: Record<IconTileSize, string> = {
  sm: 'size-8 rounded-[7px]',
  md: 'size-10 rounded-input',
  lg: 'size-12 rounded-card',
};

const GLYPH: Record<IconTileSize, number> = { sm: 16, md: 18, lg: 22 };

export function IconTile({
  icon: Icon,
  color,
  size = 'md',
  variant = 'soft',
  className,
}: {
  icon: LucideIcon;
  /** Colore esadecimale del tipo/feature. */
  color: string;
  size?: IconTileSize;
  /** `soft` = sfondo tinta 12%, `plain` = solo icona, `solid` = pieno. */
  variant?: 'soft' | 'plain' | 'solid';
  className?: string;
}) {
  if (variant === 'plain') {
    return (
      <Icon
        size={GLYPH[size] + 4}
        color={color}
        strokeWidth={1.8}
        className={className}
        aria-hidden
      />
    );
  }

  return (
    <span
      className={cn('inline-flex items-center justify-center', BOX[size], className)}
      style={
        variant === 'solid'
          ? { backgroundColor: color }
          : { backgroundColor: `${color}1F` }
      }
      aria-hidden
    >
      <Icon
        size={GLYPH[size]}
        color={variant === 'solid' ? '#ffffff' : color}
        strokeWidth={1.9}
      />
    </span>
  );
}
