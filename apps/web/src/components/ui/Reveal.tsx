'use client';

import { useEffect, useRef, useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * Reveal — comparsa in dissolvenza quando il blocco entra nello schermo.
 *
 * Niente libreria di animazioni: un `IntersectionObserver` e due classi.
 * Tre accorgimenti perché non diventi un problema invece che un dettaglio:
 *
 *  - a movimento ridotto non osserva nulla e mostra subito il contenuto
 *    (`prefers-reduced-motion`, la stessa regola già globale nel CSS);
 *  - senza JavaScript il contenuto resta visibile, grazie al `<noscript>`
 *    che annulla lo stato iniziale — il testo è nell'HTML servito, quindi
 *    non sparisce mai né ai crawler né a chi ha JS disattivato;
 *  - osserva una volta sola e si disiscrive: nessun lavoro allo scroll.
 */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  className,
  children,
}: {
  as?: ElementType;
  /** Ritardo in ms, per far entrare una lista a cascata. */
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ridotto || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      // Parte poco prima che il blocco tocchi il bordo: quando l'utente lo
      // guarda l'animazione è già cominciata, non scatta sotto i suoi occhi.
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <Tag
        ref={ref}
        data-reveal={visible ? 'in' : 'out'}
        style={delay ? { transitionDelay: `${delay}ms` } : undefined}
        className={cn(
          'transition-[opacity,transform] duration-500 ease-out',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
          className,
        )}
      >
        {children}
      </Tag>
      <noscript>
        <style>{`[data-reveal="out"]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
    </>
  );
}
