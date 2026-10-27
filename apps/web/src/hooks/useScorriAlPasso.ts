import { useEffect, useRef, type RefObject } from 'react';

/**
 * A ogni cambio di passo di un builder riporta la pagina all'inizio del
 * builder, appena sotto la barra di navigazione fissa: senza, dopo
 * "Genera" si resta in fondo alla pagina e il passo nuovo non si vede.
 * Al primo render non fa nulla, così aprire la pagina non la sposta.
 */
export function useScorriAlPasso(passo: number, inizio: RefObject<HTMLElement | null>, dopo?: () => void) {
  const primo = useRef(true);
  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    const el = inizio.current;
    if (el) {
      // L'altezza vera della barra, non una stima, con un po' di respiro.
      const barra = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      const top = el.getBoundingClientRect().top + window.scrollY - Math.max(0, barra) - 16;
      const lento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, top), behavior: lento ? 'auto' : 'smooth' });
    }
    dopo?.();
    // `dopo` cambia a ogni render: conta solo il passo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passo]);
}
