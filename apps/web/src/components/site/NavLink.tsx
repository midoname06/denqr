'use client';

import Link from '@/components/i18n/Link';
import { usePercorso } from '@/i18n/usePercorso';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

/**
 * NavLink — sostituto minimo di `NavLink` di react-router-dom su App Router.
 * Stessa API usata nel resto del progetto: `to`, `end`, `className` come
 * stringa o come funzione `({ isActive }) => string`.
 */
export function NavLink({
  to,
  end,
  className,
  children,
  ...rest
}: {
  to: string;
  end?: boolean;
  className?: string | ((state: { isActive: boolean }) => string);
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className'>) {
  const pathname = usePercorso();
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  const resolved = typeof className === 'function' ? className({ isActive }) : className;

  return (
    <Link href={to} className={resolved} {...rest}>
      {children}
    </Link>
  );
}
