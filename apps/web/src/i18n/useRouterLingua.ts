'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { percorsoInLingua, versoDashboard } from './lingue';
import { useLingua, useSitoPubblico } from './Traduzioni';

/**
 * `useRouter` che resta nella lingua della pagina: `push('/checkout')` da
 * /en porta a /en/checkout. Dashboard, admin e percorsi già con la lingua
 * passano invariati.
 */
export function useRouterLingua() {
  const router = useRouter();
  const lingua = useLingua();
  const sito = useSitoPubblico();
  return useMemo(() => {
    /* Dal sito verso la dashboard si porta la lingua della pagina (`?lingua=de`). */
    const dove = (href: string) => (sito ? versoDashboard(percorsoInLingua(href, lingua), lingua) : percorsoInLingua(href, lingua));
    return {
      ...router,
      push: (href: string, opzioni?: Parameters<typeof router.push>[1]) => router.push(dove(href), opzioni),
      replace: (href: string, opzioni?: Parameters<typeof router.replace>[1]) => router.replace(dove(href), opzioni),
      prefetch: (href: string) => router.prefetch(dove(href)),
    };
  }, [router, lingua, sito]);
}
