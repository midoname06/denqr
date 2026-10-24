'use client';

import Link from '@/components/i18n/Link';
import { ChevronRight } from 'lucide-react';
import { useT } from '@/i18n/Traduzioni';
import { srcSetIcona } from '@/lib/srcSetIcona';

/**
 * Card di un tipo di QR (griglia della home e pagina /genera): icona 3D (generata con
 * l'API Higgsfield nella palette del brand, senza testo né loghi di marchi),
 * titolo, descrizione su due righe e pulsante a freccia tondo. La descrizione
 * non si taglia più a una riga con i puntini: ora si legge intera.
 */
export function TipoCard({
  href,
  icona,
  titolo,
  descrizione,
  etichetta,
  titoloFisso = false,
}: {
  href: string;
  icona: string;
  titolo: string;
  descrizione: string;
  /** Titolo uguale in tutte le lingue (es. "Website"): non passa dal dizionario. */
  titoloFisso?: boolean;
  /** Categoria o tag (es. "Networking"), sotto la descrizione. */
  etichetta?: string;
}) {
  const tr = useT();
  return (
    <Link
      href={href}
      className="group relative flex h-full items-center gap-4 overflow-hidden rounded-panel border border-line bg-gradient-to-br from-surface via-surface to-yellow-100/60 p-4 pr-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-yellow-500 hover:shadow-raised sm:gap-5 sm:p-5"
    >
      <span className="flex size-[76px] shrink-0 items-center justify-center rounded-card bg-gradient-to-br from-yellow-100 to-canvas-soft sm:size-[88px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- icona statica, dimensioni note */}
        <img
          src={icona}
          srcSet={srcSetIcona(icona)}
          sizes="(min-width: 640px) 76px, 64px"
          width={200}
          height={200}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          /* Un tipo nuovo senza icona in public/home/tipi non deve mostrare
             un'immagine rotta: il riquadro resta, vuoto. */
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
          className="size-[64px] object-contain transition-transform duration-200 group-hover:scale-110 sm:size-[76px]"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-tight font-bold text-ink">{titoloFisso ? titolo : tr(titolo)}</span>
        <span className="mt-1 line-clamp-2 text-body leading-snug text-ink-muted">
          {tr(descrizione)}
        </span>
        {etichetta && (
          <span className="mt-2 inline-flex rounded-pill bg-yellow-100 px-2.5 py-0.5 text-label font-semibold text-ink-deep">
            {tr(etichetta)}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-ink-deep transition-colors duration-200 group-hover:bg-yellow-500"
      >
        <ChevronRight size={18} strokeWidth={2.4} />
      </span>
    </Link>
  );
}
