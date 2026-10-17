'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Palette, Pause, Play, Shapes, Smartphone, Sparkles, Wifi } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

/**
 * Hero della pagina "Genera QR Code": una foto animata (Higgsfield, da foto a
 * video) di una ragazza che inquadra un QR, in loop senza stacco. A sinistra
 * i tre passi, a destra la foto con due etichette.
 *
 * Il video non ha audio e parte da solo (`muted` + `playsInline`). Con
 * `prefers-reduced-motion` resta ferma sulla foto, e c'è sempre il pulsante
 * Pausa. Finché il video non è pronto si vede la foto (`poster`).
 */

const PASSI = [
  { titolo: 'Scegli il tipo', testo: 'Sito, WiFi, contatto, menu, WhatsApp… decidi che cosa deve fare il tuo QR.', icona: Shapes },
  { titolo: 'Personalizzalo', testo: 'Colori, stile e il tuo logo al centro, con l’anteprima che cambia subito.', icona: Palette },
  { titolo: 'Scarica e condividi', testo: 'Lo scarichi, lo stampi: chi inquadra arriva dove vuoi. E puoi cambiarlo anche dopo.', icona: Smartphone },
] as const;

export function GeneraFotoAnimata() {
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
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <div>
          <p className="inline-flex items-center gap-2 rounded-pill bg-yellow-100 px-3.5 py-1.5 text-label font-semibold text-ink-deep">
            <span className="size-1.5 rounded-pill bg-ink-deep" aria-hidden /> Genera QR Code
          </p>
          <h1 id="genera-titolo" className="mt-4 font-display-wise text-[44px] leading-[0.92] text-ink uppercase sm:text-[60px] lg:text-[68px]">
            Crea il tuo QR Code <span className="text-ink-deep">in tre passi</span>
          </h1>
          <p className="mt-4 max-w-xl text-body-lg text-ink-muted">Dura meno di un minuto. Dinamico, tracciabile e sempre aggiornabile.</p>

          <ol className="mt-7 space-y-1" aria-label="I tre passi">
            {PASSI.map((p, i) => {
              const Icona = p.icona;
              return (
                <li key={p.titolo} className="flex items-start gap-4 rounded-[20px] p-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-body-lg font-bold text-ink-deep">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-body-lg font-semibold text-ink">
                      {p.titolo}
                      <Icona size={16} className="opacity-40" aria-hidden />
                    </span>
                    <span className="mt-0.5 block text-body text-ink-muted">{p.testo}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink to="#tipi" variant="primary" size="lg" iconRight={<ArrowRight size={18} strokeWidth={2.6} />}>
              Inizia ora
            </ButtonLink>
            <p className="text-body text-ink-muted">Scegli il tipo qui sotto.</p>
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
              aria-label="Una ragazza inquadra un QR Code con lo smartphone"
            >
              <source src="/genera/persona-qr.mp4" type="video/mp4" />
            </video>
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/35 via-transparent to-transparent" aria-hidden />

            {/* Etichette sopra la foto (testo vero, tradotto col resto del sito: mai dentro l'immagine). */}
            <div className="absolute top-[7%] left-[4%] flex items-center gap-2.5 rounded-pill bg-white px-4 py-2.5 text-body font-semibold text-ink shadow-[0_14px_36px_-16px_rgba(14,15,12,0.5)]">
              <span className="flex size-8 items-center justify-center rounded-pill bg-yellow-500 text-ink"><Wifi size={16} strokeWidth={2.4} aria-hidden /></span>
              Inquadra e sei connesso
            </div>
            <div className="absolute right-[4%] bottom-[8%] flex items-center gap-2.5 rounded-pill bg-white px-4 py-2.5 text-body font-semibold text-ink shadow-[0_14px_36px_-16px_rgba(14,15,12,0.5)]">
              <span className="flex size-8 items-center justify-center rounded-pill bg-ink text-yellow-500"><Sparkles size={16} strokeWidth={2.4} aria-hidden /></span>
              Modificabile anche dopo la stampa
            </div>
          </div>

          <div className="mt-3 flex justify-end px-1">
            <button
              type="button"
              onClick={alterna}
              className={cn('inline-flex min-h-10 items-center gap-2 rounded-pill px-3.5 text-body font-semibold text-ink-muted transition-colors hover:bg-surface hover:text-ink')}
              aria-label={inPausa ? 'Riprendi il video' : 'Metti in pausa il video'}
            >
              {inPausa ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
              {inPausa ? 'Riprendi' : 'Pausa'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
