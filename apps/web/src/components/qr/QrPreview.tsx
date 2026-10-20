'use client';

import { useId, useMemo } from 'react';
import { renderSvg } from '@qrv/core';
import type { QrDesign } from '@/types/qr';
import { DEFAULT_DESIGN } from '@/types/qr';
import { buildMatrix } from '@/services/qrService';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * QrPreview — anteprima del QR Code.
 *
 * Il codice vero e proprio lo disegna `renderSvg` di `@qrv/core`: lo stesso
 * identico renderer che il server usa per generare i file PNG/SVG/PDF
 * scaricati. Prima questo componente ridisegnava le forme per conto suo in
 * React, quindi ogni nuovo pattern andava scritto due volte e le due
 * versioni potevano divergere: ora l'anteprima e il file scaricato sono
 * uguali per costruzione.
 *
 * Restano in DOM solo le decorazioni di contorno (parentesi "mirino" e
 * etichetta CTA), che fanno parte del layout della pagina e non del codice.
 */
export function QrPreview({
  payload,
  matrix,
  design = DEFAULT_DESIGN,
  size = 232,
  /** Cornice a "mirino" rossa attorno al codice, come nei mockup. */
  showBrackets = true,
  /** Mostra il velo con le barre mentre il codice si ridisegna. */
  loading = false,
  className,
}: {
  payload?: string;
  matrix?: boolean[][];
  design?: QrDesign;
  size?: number;
  showBrackets?: boolean;
  loading?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  const svg = useMemo(() => {
    const cells = matrix ?? buildMatrix(payload ?? 'denqr', design);
    return renderSvg(
      { cells, size: cells.length, version: 0 },
      {
        // `logoSize` e `margin` non sono esposti dal pannello di
        // personalizzazione: restano ai valori di default del core.
        logoSize: 0.22,
        margin: 2,
        ...design,
        // `showBrackets={false}` serve dove la cornice darebbe fastidio
        // (icone decorative, celle di tabella): lì il codice va nudo.
        ...(showBrackets ? null : { frame: 'none' as const }),
      },
      { idPrefix: uid },
    );
  }, [matrix, payload, design, showBrackets, uid]);

  return (
    <figure className={cn('flex flex-col items-center', className)}>
      {/* L'altezza la decide l'SVG: con una cornice con etichetta il
          disegno non è più quadrato. */}
      <div className="relative" style={{ width: size }}>
        <div
          className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          // SVG generato da noi (i valori dinamici sono già sanificati dal
          // renderer del core), non contenuto arbitrario dell'utente.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        {loading && <QrLoading size={size} />}
      </div>
    </figure>
  );
}

/**
 * Velo di attesa sopra l'anteprima.
 *
 * Copre il codice mentre viene ridisegnato: senza, applicando un modello si
 * vede solo un cambio istantaneo e non è chiaro che sia successo qualcosa.
 * Le barre sono dimensionate sul lato dell'anteprima, così il loader ha la
 * stessa proporzione sia nel pannello grande sia nelle miniature.
 */
function QrLoading({ size }: { size: number }) {
  const tr = useT();
  const larghezza = Math.max(5, Math.round(size * 0.04));
  const altezza = Math.max(24, Math.round(size * 0.31));

  return (
    <div
      className="absolute inset-0 flex items-center justify-center rounded-[inherit] bg-navy-900/50"
      role="status"
      aria-label={tr("Aggiornamento del codice in corso")}
    >
      <div className="flex items-center" style={{ gap: larghezza }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="block rounded-pill bg-white"
            style={{
              width: larghezza,
              height: altezza,
              animation: 'qrv-bars 1s ease-in-out infinite',
              animationDelay: `${i * 0.11}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
