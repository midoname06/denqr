'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Button — unica sorgente di verità per tutti i pulsanti del prodotto.
 * Le varianti replicano 1:1 quelle presenti nei mockup:
 *  - primary   : pill gialla, testo navy, MAIUSCOLO bold  (CTA principali)
 *  - dark      : pill/rect navy, testo bianco             ("SCARICA QR CODE")
 *  - outline   : bianco con bordo, testo navy             (PNG / SVG / PDF)
 *  - ghost     : solo testo                               (link secondari)
 *  - onDark    : bianco pieno su fondo scuro
 */

export type ButtonVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'onDark';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-yellow-500 text-navy-900 hover:bg-yellow-400 active:bg-yellow-500 shadow-card',
  dark: 'bg-navy-900 text-white hover:bg-navy-700 active:bg-navy-900',
  outline:
    'bg-surface text-ink border border-line-strong hover:border-navy-900 hover:bg-canvas',
  ghost: 'bg-transparent text-ink hover:bg-canvas',
  onDark: 'bg-white text-navy-900 hover:bg-canvas',
};

/* Altezza, spaziatura e corpo del testo. `md` e `lg` sono i bottoni del sito
   e prendono la misura dei controlli (`text-ui`, 14→15px).

   `sm` resta sulla misura delle etichette (`text-label`, 12→13px): è la
   taglia dell'applicazione, usata 62 volte fra dashboard e pannello staff
   dentro tabelle e barre degli strumenti, dove due pixel in più per bottone
   si sommano fino a far scorrere la riga. Sul sito pubblico compare 4 volte
   in tutto, quindi il compromesso pesa dove serve. */
const SIZES: Record<ButtonSize, string> = {
  sm: 'text-label h-9 px-4 gap-1.5',
  md: 'text-ui h-11 px-6 gap-2',
  lg: 'text-ui h-13 px-8 gap-2.5',
};

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Pill completa (default) oppure raggio da card. */
  rounded?: 'pill' | 'input';
  /** MAIUSCOLO + tracking come nei mockup. Disattivabile per link testuali. */
  uppercase?: boolean;
  fullWidth?: boolean;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type ButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

function baseClasses({
  variant = 'primary',
  size = 'md',
  rounded = 'pill',
  uppercase = true,
  fullWidth,
  className,
  disabled,
  loading,
}: BaseProps & { disabled?: boolean }) {
  return cn(
    'inline-flex items-center justify-center transition-colors duration-150 select-none',
    uppercase && 'uppercase tracking-[0.04em]',
    rounded === 'pill' ? 'rounded-pill' : 'rounded-input',
    SIZES[size],
    VARIANTS[variant],
    fullWidth && 'w-full',
    (disabled || loading) && 'opacity-50 pointer-events-none',
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant,
      size,
      rounded,
      uppercase,
      fullWidth,
      loading,
      iconLeft,
      iconRight,
      children,
      className,
      type = 'button',
      disabled,
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={baseClasses({
          variant,
          size,
          rounded,
          uppercase,
          fullWidth,
          className,
          disabled,
          loading,
        })}
        {...rest}
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" aria-hidden />
        ) : (
          iconLeft
        )}
        {children}
        {!loading && iconRight}
      </button>
    );
  },
);

/** Variante link — stesse classi, semantica <a>/<Link>. */
export function ButtonLink({
  to,
  href,
  variant,
  size,
  rounded,
  uppercase,
  fullWidth,
  iconLeft,
  iconRight,
  children,
  className,
  ...rest
}: BaseProps & { to?: string; href?: string } & Record<string, unknown>) {
  const cls = baseClasses({
    variant,
    size,
    rounded,
    uppercase,
    fullWidth,
    className,
  });
  const content = (
    <>
      {iconLeft}
      {children}
      {iconRight}
    </>
  );

  if (to) {
    return (
      <Link href={to} className={cls} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...rest}>
      {content}
    </a>
  );
}
