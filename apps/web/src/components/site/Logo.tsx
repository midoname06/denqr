'use client';

import Link from 'next/link';
import { cn } from '@/utils/cn';

/**
 * Marchio DenQr — mini QR Code a moduli gialli + wordmark.
 * Ricostruito dagli asset dei mockup (navbar e footer).
 *
 * Monocromatico: un solo `fill` lo rende ricolorabile per il fondo navy, per
 * quello chiaro, per la stampa in tinta unita e per il favicon.
 */
export function LogoMark({
  size = 30,
  color = 'var(--color-yellow-500)',
  className,
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      aria-hidden
      fill={color}
    >
      {/* finder in alto a sinistra */}
      <path d="M2 2h11v11H2V2zm2.5 2.5v6h6v-6h-6z" />
      <rect x="6" y="6" width="3" height="3" />
      {/* finder in alto a destra */}
      <path d="M19 2h11v11H19V2zm2.5 2.5v6h6v-6h-6z" />
      <rect x="23" y="6" width="3" height="3" />
      {/* finder in basso a sinistra */}
      <path d="M2 19h11v11H2V19zm2.5 2.5v6h6v-6h-6z" />
      <rect x="6" y="23" width="3" height="3" />
      {/* moduli dati */}
      <rect x="16" y="16" width="3" height="3" />
      <rect x="21" y="16" width="3" height="3" />
      <rect x="27" y="16" width="3" height="3" />
      <rect x="16" y="21" width="3" height="3" />
      <rect x="24" y="21" width="3" height="3" />
      <rect x="19" y="24" width="3" height="3" />
      <rect x="27" y="24" width="3" height="3" />
      <rect x="16" y="27" width="3" height="3" />
      <rect x="23" y="27" width="3" height="3" />
    </svg>
  );
}

export function Logo({
  tone = 'dark',
  size = 'md',
  className,
}: {
  /** `dark` = su fondo navy (testo bianco), `light` = su fondo chiaro. */
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="DenQr — home"
      className={cn('inline-flex items-center gap-2.5', className)}
    >
      <LogoMark size={size === 'md' ? 30 : 26} />
      <span
        className={cn(
          'font-extrabold tracking-[-0.01em]',
          size === 'md' ? 'text-[19px]' : 'text-[17px]',
          tone === 'dark' ? 'text-white' : 'text-ink',
        )}
      >
        {/* "Qr" in giallo: è la parte che dice cosa fa il prodotto, e riprende
            il colore della CTA primaria senza aggiungere un secondo accento. */}
        Den<span className="text-yellow-500">Qr</span>
      </span>
    </Link>
  );
}
