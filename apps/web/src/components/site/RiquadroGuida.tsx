'use client';

import { ArrowRight } from 'lucide-react';
import Link from '@/components/i18n/Link';
import { IconaTipo } from '@/components/site/IconaTipo';
import { QR_TYPES_BY_SLUG } from '@/mock/qrTypes';

/**
 * Riquadro d'invito dentro il testo di una guida: porta chi legge al
 * generatore di un tipo di QR senza aspettare il fondo della pagina.
 * Niente <p> e <a> "nudi": dentro l'articolo prenderebbero lo stile del testo.
 */
export function RiquadroGuida({
  slug,
  titolo,
  testo,
  label,
}: {
  slug: string;
  titolo: string;
  testo: string;
  label: string;
}) {
  const tipo = QR_TYPES_BY_SLUG.get(slug);
  return (
    <aside className="not-prose my-8 flex flex-col gap-4 rounded-card border border-line bg-canvas-soft p-5 sm:flex-row sm:items-center">
      {tipo && <IconaTipo slug={tipo.slug} fallback={tipo.icon} color={tipo.color} size={48} />}
      <div className="min-w-0 flex-1">
        <span className="block text-body-lg font-extrabold text-ink">{titolo}</span>
        <span className="mt-1 block text-body leading-relaxed text-ink-muted">{testo}</span>
      </div>
      <Link
        href={`/genera/${slug}`}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-pill bg-yellow-500 px-5 py-3 text-body font-bold !text-navy-900 !no-underline transition-colors hover:bg-yellow-400"
      >
        {label}
        <ArrowRight size={16} strokeWidth={2.5} aria-hidden />
      </Link>
    </aside>
  );
}
