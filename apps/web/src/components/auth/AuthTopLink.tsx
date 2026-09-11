'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

/**
 * Link in alto a destra delle pagine di autenticazione: dal login invita a
 * registrarsi, dalla registrazione invita ad accedere.
 */
export function AuthTopLink() {
  const pathname = usePathname();
  const suRegistrazione = pathname.startsWith('/registrati');

  const testo = suRegistrazione ? 'Hai già un account?' : 'Non hai un account?';
  const etichetta = suRegistrazione ? 'Accedi' : 'Registrati';
  const href = suRegistrazione ? '/login' : '/registrati';

  return (
    <div className="flex items-center gap-4">
      <span className="hidden text-[13px] text-ink-muted sm:inline">{testo}</span>
      <Link
        href={href}
        className="inline-flex h-10 items-center gap-2 rounded-pill border border-yellow-500 px-5 text-[13px] font-bold text-yellow-600 transition-colors hover:bg-yellow-500 hover:text-navy-900"
      >
        {etichetta}
        <ArrowRight size={15} strokeWidth={2.5} aria-hidden />
      </Link>
    </div>
  );
}
