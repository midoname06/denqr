'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, ChevronRight, Pause, Play, Sparkles, Wifi } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';
import { srcSetIcona } from '@/lib/srcSetIcona';

/**
 * Hero della pagina "Genera QR Code": una foto animata (Higgsfield, da foto a
 * video) di una ragazza che inquadra un QR, in loop senza stacco. A sinistra
 * i tre passi, a destra la foto con due etichette.
 *
 * Il video non ha audio e parte da solo (`muted` + `playsInline`). Con
 * `prefers-reduced-motion` resta ferma sulla foto, e c'è sempre il pulsante
 * Pausa. Finché il video non è pronto si vede la foto (`poster`).
 */

/** I tre passi: ognuno ha il suo colore di fondo e la sua icona 3D (Higgsfield, senza testo). */
const PASSI = [
  {
    n: 1,
    titolo: 'Scegli il tipo',
    testo: 'Sito, WiFi, contatto, menu, WhatsApp… decidi che cosa deve fare il tuo QR.',
    icona: '/genera/passo-tipo.webp',
    fondo: '#E2F6D5',
    testoColore: '#0E0F0C',
    secondario: '#3a4a2d',
    chip: '#0E0F0C',
    chipTesto: '#FFFFFF',
  },
  {
    n: 2,
    titolo: 'Personalizzalo',
    testo: 'Colori, stile e il tuo logo al centro, con l’anteprima che cambia subito.',
    icona: '/genera/passo-stile.webp',
    fondo: '#9FE870',
    testoColore: '#0E0F0C',
    secondario: '#254012',
    chip: '#0E0F0C',
    chipTesto: '#9FE870',
  },
  {
    n: 3,
    titolo: 'Scarica e condividi',
    testo: 'Lo scarichi, lo stampi: chi inquadra arriva dove vuoi. E puoi cambiarlo anche dopo.',
    icona: '/genera/passo-scarica.webp',
    fondo: '#163300',
    testoColore: '#FFFFFF',
    secondario: 'rgba(255,255,255,0.78)',
    chip: '#9FE870',
    chipTesto: '#0E0F0C',
  },
] as const;

/** Scende dolce all'elenco dei tipi e porta il cursore nella ricerca (senza far scattare la pagina). */
function vaiAiTipi(e: React.MouseEvent<HTMLAnchorElement>) {
  const meta = document.getElementById('tipi');
  if (!meta) return;
  e.preventDefault();
  const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  meta.scrollIntoView({ behavior: fermo ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#tipi');
  window.setTimeout(() => meta.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true }), fermo ? 0 : 700);
}

export function GeneraFotoAnimata() {
  const tr = useT();
  const video = useRef<HTMLVideoElement>(null);
  const [inPausa, setInPausa] = useState(false);
  const [menoMovimento, setMenoMovimento] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setMenoMovimento(mq.matches);
    setInPausa(mq.matches);
    if (mq.matches) video.current?.pause();
  }, []);

  const alterna = () => {
    const v = video.current;
    if (!v) return;
    if (inPausa) void v.play().then(() => setInPausa(false)).catch(() => undefined);
    else {
      v.pause();
      setInPausa(true);
    }
  };

  return (
    <section aria-labelledby="genera-titolo" className="container-site pt-8 pb-4 lg:pt-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <div>
          <p className="inline-flex items-center gap-2 rounded-pill bg-yellow-100 px-3.5 py-1.5 text-label font-semibold text-ink-deep">
            <span className="size-1.5 rounded-pill bg-ink-deep" aria-hidden />{' '}{tr("Genera QR Code")}
          </p>
          <h1 id="genera-titolo" className="mt-4 font-display-wise text-[44px] leading-[0.92] text-ink uppercase sm:text-[60px] lg:text-[68px]">
            {tr("Crea il tuo QR Code")}{' '}<span className="text-ink-deep">{tr("in tre passi")}</span>
          </h1>
          <p className="mt-4 max-w-xl text-body-lg text-ink-muted">{tr("Dura meno di un minuto. Dinamico, tracciabile e sempre aggiornabile.")}</p>

          <ul className="mt-6 flex flex-wrap gap-2.5" aria-label={tr("Vantaggi")}>
            {['Dinamico: lo cambi quando vuoi', 'Tracciabile: vedi le scansioni', 'Colori e logo tuoi'].map((t) => (
              <li key={t} className="inline-flex items-center gap-2 rounded-pill bg-surface px-4 py-2 text-body font-semibold text-ink ring-1 ring-line">
                <Check size={15} strokeWidth={3} className="text-ink-deep" aria-hidden /> {tr(t)}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink to="#tipi" variant="primary" size="lg" iconRight={<ArrowRight size={18} strokeWidth={2.6} />}>
              {tr("Inizia ora")}
            </ButtonLink>
            <p className="text-body text-ink-muted">{tr("Scegli il tipo qui sotto.")}</p>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-navy-900 shadow-[0_40px_90px_-40px_rgba(14,15,12,0.55)]">
            <video
              ref={video}
              className="absolute inset-0 size-full object-cover"
              poster="/genera/persona-qr.webp"
              autoPlay={!menoMovimento}
              muted
              loop
              playsInline
              preload="auto"
              aria-label={tr("Una ragazza inquadra un QR Code con lo smartphone")}
            >
              <source src="/genera/persona-qr.mp4" type="video/mp4" />
            </video>
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/35 via-transparent to-transparent" aria-hidden />

            {/* Etichette sopra la foto (testo vero, tradotto col resto del sito: mai dentro l'immagine). */}
            <div className="absolute top-[7%] left-[4%] flex items-center gap-2.5 rounded-pill bg-white px-4 py-2.5 text-body font-semibold text-ink shadow-[0_14px_36px_-16px_rgba(14,15,12,0.5)]">
              <span className="flex size-8 items-center justify-center rounded-pill bg-yellow-500 text-ink"><Wifi size={16} strokeWidth={2.4} aria-hidden /></span>
              {tr("Inquadra e sei connesso")}
            </div>
            <div className="absolute right-[4%] bottom-[8%] flex items-center gap-2.5 rounded-pill bg-white px-4 py-2.5 text-body font-semibold text-ink shadow-[0_14px_36px_-16px_rgba(14,15,12,0.5)]">
              <span className="flex size-8 items-center justify-center rounded-pill bg-ink text-yellow-500"><Sparkles size={16} strokeWidth={2.4} aria-hidden /></span>
              {tr("Modificabile anche dopo la stampa")}
            </div>
          </div>

          <div className="mt-3 flex justify-end px-1">
            <button
              type="button"
              onClick={alterna}
              className={cn('inline-flex min-h-10 items-center gap-2 rounded-pill px-3.5 text-body font-semibold text-ink-muted transition-colors hover:bg-surface hover:text-ink')}
              aria-label={inPausa ? tr("Riprendi il video") : tr("Metti in pausa il video")}
            >
              {inPausa ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
              {inPausa ? tr("Riprendi") : tr("Pausa")}
            </button>
          </div>
        </div>
      </div>
      {/* ---------------------------------------------- i tre passi -- */}
      <ol aria-label={tr("I tre passi")} className="relative mt-12 grid grid-cols-1 gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-5">
        {PASSI.map((p, i) => (
          <li key={p.titolo} className="relative">
            {/* Un clic su una card porta giù, all'elenco dei tipi da scegliere. */}
            <a
              href="#tipi"
              onClick={vaiAiTipi}
              className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-panel p-6 pb-0 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(14,15,12,0.55)] focus-visible:ring-4 focus-visible:ring-ink/40 focus-visible:outline-none sm:p-7 sm:pb-0"
              style={{ backgroundColor: p.fondo, color: p.testoColore }}
              aria-label={tr('{titolo}: scegli il tipo di QR qui sotto', { titolo: tr(p.titolo) })}
            >
              <span
                className="absolute top-5 right-5 flex size-11 items-center justify-center rounded-pill opacity-80 transition-[transform,opacity] duration-300 group-hover:translate-y-0.5 group-hover:opacity-100 sm:top-6 sm:right-6"
                style={{ backgroundColor: p.chip, color: p.chipTesto }}
                aria-hidden
              >
                <ArrowDown size={20} strokeWidth={2.6} />
              </span>
              <span className="flex size-12 items-center justify-center rounded-pill text-[20px] font-extrabold" style={{ backgroundColor: p.chip, color: p.chipTesto }}>
                {p.n}
              </span>
              <h2 className="mt-5 max-w-[14ch] font-display-wise text-[34px] leading-[0.95] uppercase sm:text-[38px]">{tr(p.titolo)}</h2>
              <p className="mt-3 max-w-[30ch] text-body-lg leading-snug" style={{ color: p.secondario }}>{tr(p.testo)}</p>
              <div className="mt-auto flex justify-end pt-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- icona 3D decorativa, dimensioni note */}
                <img
                  src={p.icona}
                  srcSet={srcSetIcona(p.icona)}
                  sizes="(min-width: 640px) 210px, 190px"
                  alt=""
                  aria-hidden
                  width={560}
                  height={560}
                  loading="lazy"
                  className="pointer-events-none -mr-2 -mb-1 w-[190px] rotate-[7deg] drop-shadow-[0_22px_26px_rgba(0,0,0,0.28)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:rotate-[1deg] sm:w-[210px]"
                />
              </div>
            </a>
            {i < PASSI.length - 1 && (
              <span className="pointer-events-none absolute top-1/2 -right-[22px] z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-pill bg-white text-ink shadow-[0_10px_26px_-10px_rgba(14,15,12,0.55)] ring-1 ring-line lg:flex" aria-hidden>
                <ChevronRight size={20} strokeWidth={2.6} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>

  );
}
