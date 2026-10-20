'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { percorsoInLingua } from './lingue';
import { useLingua } from './Traduzioni';

/**
 * `useRouter` che resta nella lingua della pagina: `push('/checkout')` da
 * /en porta a /en/checkout. Dashboard, admin e percorsi già con la lingua
 * passano invariati.
 */
export function useRouterLingua() {
  const router = useRouter();
  const lingua = useLingua();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, opzioni?: Parameters<typeof router.push>[1]) => router.push(percorsoInLingua(href, lingua), opzioni),
      replace: (href: string, opzioni?: Parameters<typeof router.replace>[1]) => router.replace(percorsoInLingua(href, lingua), opzioni),
      prefetch: (href: string) => router.prefetch(percorsoInLingua(href, lingua)),
    }),
    [router, lingua],
  );
}
