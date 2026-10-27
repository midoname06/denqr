'use client';

import { useMemo } from 'react';
import { renderMenuPage, type MenuPageData } from '@qrv/core';
import { cn } from '@/utils/cn';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { useT } from '@/i18n/Traduzioni';

/**
 * Anteprima del menu digitale dentro un telefono: è la stessa funzione che
 * genera la pagina pubblica (`renderMenuPage` in @qrv/core), montata in un
 * iframe isolato. Quello che si vede qui è quello che apre chi scansiona.
 */
export function MenuPreview({
  dati,
  className,
  altezza = 560,
  larghezza = 300,
}: {
  dati: MenuPageData;
  className?: string;
  altezza?: number;
  /** Larghezza massima del telefono, cornice compresa. */
  larghezza?: number;
}) {
  const tr = useT();
  const srcDoc = useMemo(() => {
    const r = renderMenuPage(dati, { imageUrl: (v) => v, anteprima: true, firmaHref: 'https://denqr.com' });
    return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
      *,*::before,*::after{box-sizing:border-box} html,body{margin:0;min-height:100%}
      body{background:${r.background};-webkit-font-smoothing:antialiased}
      /* Barra di scorrimento sottile, come su un telefono: 4px, tonda, trasparente finché non serve. */
      html{scrollbar-width:thin;scrollbar-color:rgba(128,128,128,.4) transparent}
      ::-webkit-scrollbar{width:4px;height:4px}
      ::-webkit-scrollbar-track{background:transparent}
      ::-webkit-scrollbar-thumb{background:rgba(128,128,128,.4);border-radius:999px}
      ::-webkit-scrollbar-thumb:hover{background:rgba(128,128,128,.65)}
      ${r.css}
    </style></head><body>${r.body}<script>${r.script}</script></body></html>`;
  }, [dati]);

  return (
    <div className={cn('mx-auto w-full', className)} style={{ maxWidth: larghezza }}>
      <div className="rounded-[38px] bg-navy-900 p-2.5 shadow-pop">
        <div className="relative overflow-hidden rounded-[28px] bg-white" style={{ height: altezza }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-navy-900" />
          <iframe
            key={chiaveContenuto(srcDoc)}
            title={tr("Anteprima del menu")}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="block h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
