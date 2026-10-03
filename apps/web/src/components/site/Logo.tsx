'use client';

import Link from 'next/link';
import { cn } from '@/utils/cn';

/**
 * Marchio DenQr — un mirino a quattro archetti che inquadra un occhio di
 * finder (il quadrato-ritaglio-punto che ogni QR reale usa per farsi
 * trovare dallo scanner). Stessa grammatica della cornice gialla
 * nell'anteprima live del generatore (`MirinoOro` in `QrBuilder.tsx`).
 *
 * Monocromatico: un solo `color` lo rende ricolorabile per il fondo navy, per
 * quello chiaro, per la stampa in tinta unita e per il favicon (che invece
 * usa la variante con la propria tessera, in `public/favicon.svg`).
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
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      aria-hidden
    >
      {/* mirino: quattro archetti a L, uno per angolo */}
      <path d="M15 32 V15 H32" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M68 15 H85 V32" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 85 H15 V68" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M85 68 V85 H68" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {/* occhio del finder: anello + punto centrale */}
      <rect x="33" y="33" width="34" height="34" rx="9" fill="none" stroke={color} strokeWidth="7" />
      <rect x="47" y="47" width="6" height="6" rx="1.3" fill={color} />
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
      {tone === 'dark' ? (
        <LogoMark size={size === 'md' ? 30 : 26} />
      ) : (
        /* Su fondo chiaro il mirino lime a tratto sottile sparisce: va in una
           tessera lime piena con il tratto verde scuro, come il favicon. */
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-[9px] bg-yellow-500',
            size === 'md' ? 'size-8' : 'size-7',
          )}
        >
          <LogoMark size={size === 'md' ? 26 : 22} color="var(--color-ink-deep)" />
        </span>
      )}
      <span
        className={cn(
          'font-extrabold tracking-[-0.01em]',
          size === 'md' ? 'text-[19px]' : 'text-[17px]',
          tone === 'dark' ? 'text-white' : 'text-ink',
        )}
      >
        {/* "Qr" in giallo: è la parte che dice cosa fa il prodotto, e riprende
            il colore della CTA primaria senza aggiungere un secondo accento. */}
        Den<span className={tone === 'dark' ? 'text-yellow-500' : 'text-ink-deep'}>Qr</span>
      </span>
    </Link>
  );
}
