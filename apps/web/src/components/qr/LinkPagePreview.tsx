'use client';

import { Link2, Linkedin } from 'lucide-react';
import { RETE_DI } from './linkNetworks';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface VoceLink {
  id: string;
  label: string;
  url: string;
  network?: string;
  color?: string;
}

export interface AspettoPagina {
  heading: string;
  headingColor: string;
  description: string;
  descriptionColor: string;
  bgType: 'solid' | 'gradient' | 'image';
  bgColor: string;
  bgColor2: string;
  bgImage?: string;
  logo?: string;
  noLogo: boolean;
  theme: 'pieno' | 'contorno' | 'griglia' | 'compatto';
  videoUrl?: string;
  hoursEnabled?: boolean;
  hoursFrom?: string;
  hoursTo?: string;
}

/** Badge della rete: logo ufficiale, oppure glifo per chi non ce l'ha. */
function Badge({ network, size = 18 }: { network?: string; size?: number }) {
  const rete = network ? RETE_DI.get(network) : undefined;
  if (rete?.logo) {
    // eslint-disable-next-line @next/next/no-img-element -- data URI
    return <img src={rete.logo} alt="" aria-hidden style={{ width: size, height: size, borderRadius: 4 }} />;
  }
  if (network === 'linkedin') {
    return (
      <span
        aria-hidden
        className="flex items-center justify-center bg-[#0A66C2] text-white"
        style={{ width: size, height: size, borderRadius: 4 }}
      >
        <Linkedin size={size * 0.68} strokeWidth={2.2} />
      </span>
    );
  }
  return <Link2 size={size} aria-hidden className="opacity-80" />;
}

/**
 * Anteprima della pagina-link che si apre scansionando il codice.
 *
 * È l'unica fonte di verità visiva del Passo 1: la stessa che dovrà usare la
 * pagina pubblica, così quello che si compone qui è quello che vedrà chi
 * scansiona.
 */
export function LinkPagePreview({
  aspetto,
  links,
  className,
}: {
  aspetto: AspettoPagina;
  links: VoceLink[];
  className?: string;
}) {
  const tr = useT();
  const sfondo =
    aspetto.bgType === 'image' && aspetto.bgImage
      ? { backgroundImage: `url(${aspetto.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      : aspetto.bgType === 'gradient'
        ? { background: `linear-gradient(160deg, ${aspetto.bgColor || '#0C1B29'}, ${aspetto.bgColor2 || '#3D5DF9'})` }
        : { background: aspetto.bgColor || '#0C1B29' };

  const griglia = aspetto.theme === 'griglia';

  return (
    <div className={cn('mx-auto w-full max-w-[264px]', className)}>
      <div className="rounded-[34px] bg-navy-900 p-2.5 shadow-pop">
        <div className="relative h-[470px] overflow-hidden rounded-[24px]" style={sfondo}>
          <span
            aria-hidden
            className="absolute top-2 left-1/2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-pill bg-white/30"
          />
          <div className="h-full overflow-y-auto px-4 pt-8 pb-5">
            {!aspetto.noLogo && (
              <div className="flex justify-center">
                <span className="flex size-16 items-center justify-center overflow-hidden rounded-pill bg-white/95">
                  {aspetto.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- sorgente locale
                    <img src={aspetto.logo} alt="" aria-hidden className="size-full object-cover" />
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden className="size-9 opacity-30" fill="#0C1B29">
                      <circle cx="12" cy="8.4" r="4.3" />
                      <path d="M3.7 21.6c0-4.5 3.7-7.2 8.3-7.2s8.3 2.7 8.3 7.2z" />
                    </svg>
                  )}
                </span>
              </div>
            )}

            <p
              className="mt-3 text-center text-body font-bold"
              style={{ color: aspetto.headingColor || '#FFFFFF' }}
            >
              {aspetto.heading || tr("La tua intestazione")}
            </p>
            <p
              className="mt-1 text-center text-label leading-snug"
              style={{ color: aspetto.descriptionColor || 'rgba(255,255,255,.85)' }}
            >
              {aspetto.description || tr("Una riga per raccontarti.")}
            </p>

            {aspetto.hoursEnabled && (aspetto.hoursFrom || aspetto.hoursTo) && (
              <p className="mx-auto mt-3 w-fit rounded-pill bg-white/90 px-3 py-1 text-caption font-bold text-green-500">
                {aspetto.hoursFrom || '—'} – {aspetto.hoursTo || '—'}
              </p>
            )}

            {aspetto.videoUrl && (
              <div className="mt-3 flex h-20 items-center justify-center rounded-input bg-black/70 text-caption font-semibold text-white/80">
                {tr("Video incorporato")}
              </div>
            )}

            <ul className={cn('mt-4', griglia ? 'grid grid-cols-2 gap-2' : 'space-y-2')}>
              {links.length === 0 && (
                <li className="rounded-input bg-white/85 px-3 py-2.5 text-center text-caption text-ink-muted">
                  {tr("Aggiungi un link per vederlo qui.")}
                </li>
              )}
              {links.map((l) => {
                const colore = l.color || RETE_DI.get(l.network ?? '')?.colore || '#0C1B29';
                const contorno = aspetto.theme === 'contorno';
                return (
                  <li
                    key={l.id}
                    className={cn(
                      'flex items-center gap-2 overflow-hidden',
                      aspetto.theme === 'compatto' ? 'rounded-pill px-3 py-2' : 'rounded-input px-3 py-2.5',
                      griglia && 'flex-col justify-center gap-1 text-center',
                    )}
                    style={
                      contorno
                        ? { border: `1.5px solid ${colore}`, background: 'rgba(255,255,255,.92)', color: colore }
                        : { background: colore, color: '#FFFFFF' }
                    }
                  >
                    <Badge network={l.network} size={griglia ? 20 : 16} />
                    <span className="truncate text-label font-bold">{l.label || tr("Link")}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
