'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { renderDenqrPage, type DenqrPageData } from '@qrv/core';
import { cn } from '@/utils/cn';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { useT } from '@/i18n/Traduzioni';

/** Larghezza a cui si disegna la vista desktop prima di rimpicciolirla. */
const LARGHEZZA_DESKTOP = 1100;

/**
 * Anteprima della DenQr Page: la stessa funzione che genera la pagina
 * pubblica (`renderDenqrPage` in @qrv/core), dentro un iframe isolato.
 * Quello che si vede qui è quello che apre chi inquadra il QR.
 *
 * `mobile`: dentro un telefono. `desktop`: finestra del browser disegnata a
 * 1100px e rimpicciolita per stare nella colonna.
 */
export function PagePreview({
  dati,
  vista = 'mobile',
  altezza = 600,
  className,
  lingua,
}: {
  dati: DenqrPageData;
  vista?: 'mobile' | 'desktop';
  altezza?: number;
  className?: string;
  /** Lingua delle scritte fisse della pagina; senza, italiano come la pagina pubblica. */
  lingua?: string;
}) {
  const tr = useT();
  /* Letta dopo il montaggio: sul server non c'è, e l'HTML deve coincidere. */
  const [origine, setOrigine] = useState('');
  useEffect(() => setOrigine(window.location.origin), []);

  const srcDoc = useMemo(() => {
    const r = renderDenqrPage(dati, {
      /* L'iframe `srcDoc` non ha un indirizzo proprio: i percorsi relativi
         (le immagini d'esempio in /public) vanno resi assoluti. */
      imageUrl: (v) => (v.startsWith('/') ? `${origine}${v}` : v),
      vcfUrl: '#',
      anteprima: true,
      firmaHref: 'https://denqr.com',
      lang: lingua,
    });
    return `<!doctype html><html lang="${lingua ?? 'it'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
      *,*::before,*::after{box-sizing:border-box} html,body{margin:0;min-height:100%}
      body{background:${r.background};-webkit-font-smoothing:antialiased}
      html::-webkit-scrollbar,body::-webkit-scrollbar{display:none} html,body{scrollbar-width:none}
      ${r.css}
      .dp-head:not(.con-cover){padding-top:46px}
    </style></head><body>${r.body}<script>document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()})</script></body></html>`;
  }, [dati, origine, lingua]);

  const box = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(0.33);
  useEffect(() => {
    if (vista !== 'desktop' || !box.current) return;
    const el = box.current;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setScala(el.clientWidth / LARGHEZZA_DESKTOP);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [vista]);

  if (vista === 'desktop') {
    const alt = Math.round(altezza * 0.62);
    return (
      <div className={cn('w-full', className)}>
        <div className="overflow-hidden rounded-[18px] border border-line bg-surface shadow-card">
          <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
            <span className="size-2.5 rounded-pill bg-line-strong" />
            <span className="size-2.5 rounded-pill bg-line-strong" />
            <span className="size-2.5 rounded-pill bg-line-strong" />
            <span className="ml-2 h-5 flex-1 truncate rounded-pill bg-canvas-soft px-2.5 text-caption leading-5 text-ink-muted">
              {tr("qr.denqr.com/…")}
            </span>
          </div>
          <div ref={box} className="relative overflow-hidden" style={{ height: alt }}>
            <iframe
              key={`${origine}:${chiaveContenuto(srcDoc)}`}
              title={tr("Anteprima della pagina su computer")}
              srcDoc={srcDoc}
              sandbox="allow-scripts"
              className="absolute top-0 left-0 block border-0"
              style={{
                width: LARGHEZZA_DESKTOP,
                height: alt / scala,
                transform: `scale(${scala})`,
                transformOrigin: '0 0',
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('mx-auto w-full max-w-[330px]', className)}>
      <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_24px_60px_-20px_rgba(14,15,12,0.45)]">
        <div className="relative overflow-hidden rounded-[32px] bg-white" style={{ height: altezza }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          {/* `key={`${origine}:${chiaveContenuto(srcDoc)}`}`: quando si conosce l'indirizzo del sito l'iframe viene
              ricreato col contenuto definitivo, invece di sostituire il contenuto
              di uno che sta ancora caricando (a volte restava bianco). */}
          <iframe key={`${origine}:${chiaveContenuto(srcDoc)}`} title={tr("Anteprima della pagina sul telefono")} srcDoc={srcDoc} sandbox="allow-scripts" className="block h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}
