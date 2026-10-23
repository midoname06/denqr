'use client';

import { useState } from 'react';
import { srcSetIcona } from '@/lib/srcSetIcona';

/**
 * Icona 3D di un tipo (`/public/home/tipi/<slug>.webp`, la stessa delle card
 * della griglia). Se manca il file, ripiega sull'icona piatta del registro
 * invece di lasciare un buco o un'immagine rotta.
 */
export function IconaTipo({
  slug,
  fallback: Fallback,
  color,
  size = 56,
}: {
  slug: string;
  fallback: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>;
  color: string;
  size?: number;
}) {
  const [rotta, setRotta] = useState(false);
  if (rotta) {
    return (
      <span
        className="flex items-center justify-center rounded-input"
        style={{ width: size - 8, height: size - 8, backgroundColor: `${color}1F` }}
        aria-hidden
      >
        <Fallback size={20} strokeWidth={1.9} color={color} />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- icona statica, dimensioni note
    <img
      src={`/home/tipi/${slug}.webp`}
      srcSet={srcSetIcona(`/home/tipi/${slug}.webp`)}
      sizes={`${size}px`}
      width={200}
      height={200}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      onError={() => setRotta(true)}
      style={{ width: size, height: size }}
      className="object-contain drop-shadow-[0_6px_8px_rgba(14,15,12,0.12)] transition-transform duration-200 group-hover/voce:-translate-y-0.5 group-hover/voce:scale-110"
    />
  );
}
