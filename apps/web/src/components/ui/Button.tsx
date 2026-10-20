'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import Link from '@/components/i18n/Link';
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

/* Design system Wise: pieni piatti (niente ombra), lime che schiarisce in
   hover (`primary-active`), terziario con bordo ink da 1px. */
const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-yellow-500 text-navy-900 hover:bg-yellow-200 active:bg-yellow-300',
  dark: 'bg-navy-900 text-white hover:bg-navy-700 active:bg-navy-900',
  outline: 'bg-surface text-ink border border-ink hover:bg-canvas-soft',
  ghost: 'bg-transparent text-ink hover:bg-canvas-soft',
  onDark: 'bg-white text-navy-900 hover:bg-canvas-soft',
};

/* `button-md` del design system: 16px semibold, ~48px di altezza. */
const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-body gap-1.5',
  md: 'h-11 px-6 text-body-lg gap-2',
  lg: 'h-13 px-7 text-body-lg gap-2.5',
};

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Pill completa (default) oppure raggio da card. */
  rounded?: 'pill' | 'input';
  /** MAIUSCOLO + tracking: spento di default, il design system usa il testo normale. */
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
  uppercase = false,
  fullWidth,
  className,
  disabled,
  loading,
}: BaseProps & { disabled?: boolean }) {
  return cn(
    'inline-flex items-center justify-center font-semibold transition-colors duration-150 select-none',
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
