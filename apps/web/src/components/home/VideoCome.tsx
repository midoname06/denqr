'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

/**
 * Video muto che spiega in sei secondi come funziona un QR Code: una persona
 * lo inquadra con il telefono, si apre la pagina, chiude il marchio DenQr.
 * Girato con Higgsfield (image-to-video) e rifinito con ffmpeg: il logo e la
 * scheda sono grafica nostra, non generata, quindi il marchio è sempre
 * quello vero (vedi `scripts/higgsfield-video.mjs`).
 *
 * Comportamento:
 * - parte da solo solo quando entra nello schermo e si ferma quando esce,
 *   e il file non si scarica finché non è vicino;
 * - con "riduci animazioni" attivo non parte da solo: resta la copertina e
 *   c'è il pulsante per avviarlo;
 * - il pulsante Pausa/Riproduci c'è sempre (WCAG 2.2.2: un movimento che
 *   dura più di cinque secondi deve potersi fermare).
 */
export function VideoCome({ className }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [inPlay, setInPlay] = useState(false);
  const [ridotto, setRidotto] = useState(false);
  const fermatoDaUtente = useRef(false);
  const inVista = useRef(false);
  const ridottoRef = useRef(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const riduci = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRidotto(riduci);
    ridottoRef.current = riduci;

    const osserva = new IntersectionObserver(
      ([voce]) => {
        if (!voce) return;
        inVista.current = voce.isIntersecting;
        if (voce.isIntersecting) {
          // Si carica solo ora; parte da solo se l'utente non ha chiesto calma.
          if (el.preload !== 'auto') el.preload = 'auto';
          if (!riduci && !fermatoDaUtente.current) void el.play().catch(() => undefined);
        } else {
          el.pause();
        }
      },
      { rootMargin: '120px', threshold: 0.35 },
    );
    osserva.observe(el);
    return () => osserva.disconnect();
  }, []);

  /* Connessione lenta: se il file arriva quando il video è già in vista,
     l'avvio chiesto prima è andato a vuoto, e qui lo si ripete. */
  const alloStatoPronto = () => {
    const el = video.current;
    if (el && inVista.current && !ridottoRef.current && !fermatoDaUtente.current && el.paused) {
      void el.play().catch(() => undefined);
    }
  };

  const commuta = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      fermatoDaUtente.current = false;
      void el.play().catch(() => undefined);
    } else {
      fermatoDaUtente.current = true;
      el.pause();
    }
  };

  return (
    <figure
      className={
        'relative overflow-hidden rounded-panel border border-line bg-surface ' + (className ?? '')
      }
    >
      <video
        ref={video}
        className="block aspect-video w-full object-cover"
        poster="/home/video/come-funziona.webp"
        muted
        loop
        playsInline
        preload="none"
        aria-label="Video senza audio: una persona inquadra un QR Code con il telefono e si apre subito la pagina. Chiude il marchio DenQr."
        onCanPlay={alloStatoPronto}
        onPlay={() => setInPlay(true)}
        onPause={() => setInPlay(false)}
      >
        <source src="/home/video/come-funziona.mp4" type="video/mp4" />
      </video>

      <button
        type="button"
        onClick={commuta}
        aria-label={inPlay ? 'Metti in pausa il video' : 'Riproduci il video'}
        className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-pill bg-white/90 text-ink shadow-raised backdrop-blur-sm transition-colors hover:bg-white focus-visible:ring-[3px] focus-visible:ring-yellow-500/70 focus-visible:outline-none"
      >
        {inPlay ? (
          <Pause size={18} strokeWidth={2.4} fill="currentColor" aria-hidden />
        ) : (
          <Play size={18} strokeWidth={2.4} fill="currentColor" className="ml-0.5" aria-hidden />
        )}
      </button>
      {ridotto && <span className="sr-only">Animazioni ridotte: il video parte solo se lo avvii.</span>}
    </figure>
  );
}
