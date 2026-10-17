'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Download, Link2, Mail, MessageCircle, Palette, Pause, Play, Shapes, Smartphone, Utensils, Wifi, ContactRound } from 'lucide-react';
import { QrPreview } from '@/components/qr/QrPreview';
import { DEFAULT_DESIGN, type QrDesign } from '@/types/qr';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

/**
 * Hero della pagina "Genera QR Code": un'animazione in loop che SPIEGA come si
 * crea un QR (non è un menu da usare: i comandi veri sono nell'elenco sotto).
 *
 *   1. scelgo il tipo (il cursore tocca "WiFi")
 *   2. cambio colore e aggiungo il logo (il QR si ricolora davanti agli occhi)
 *   3. scarico e lo inquadro col telefono
 *
 * Tutto è disegnato in codice (nitido a ogni risoluzione) e il QR è quello
 * vero, lo stesso renderer del file scaricato. Chi preferisce meno movimento
 * (`prefers-reduced-motion`) trova l'animazione ferma e può passare da un
 * passo all'altro con i pulsanti.
 */

const LARGHEZZA = 540;
const ALTEZZA = 400;

const TIPI = [
  { nome: 'Sito web', icona: Link2 },
  { nome: 'WiFi', icona: Wifi },
  { nome: 'vCard', icona: ContactRound },
  { nome: 'Menu', icona: Utensils },
  { nome: 'Email', icona: Mail },
  { nome: 'WhatsApp', icona: MessageCircle },
];
const COLORI = ['#0E0F0C', '#163300', '#1F4FD8', '#B4235A', '#C2410C'];
const LOGO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#82c644"/><rect x="17" y="17" width="30" height="30" rx="7" fill="none" stroke="#062312" stroke-width="5"/><rect x="28" y="28" width="8" height="8" rx="2" fill="#062312"/></svg>',
  );

const PASSI = [
  { titolo: 'Scegli il tipo', testo: 'Sito, WiFi, contatto, menu, WhatsApp… decidi che cosa deve fare il tuo QR.', icona: Shapes },
  { titolo: 'Personalizzalo', testo: 'Colori, stile e il tuo logo al centro, con l’anteprima che cambia subito.', icona: Palette },
  { titolo: 'Scarica e condividi', testo: 'Lo scarichi, lo stampi: chi inquadra arriva dove vuoi. E puoi cambiarlo anche dopo.', icona: Smartphone },
] as const;

/* Posizioni (px nello "stage" 540×400) toccate dal cursore. */
const POS = {
  riposo: { x: 300, y: 330 },
  tipo: { x: 154, y: 190 },
  colore: { x: 24 + 3 * 42 + 17, y: 190 },
  logo: { x: 112, y: 262 },
  scarica: { x: 150, y: 318 },
};

interface Stato {
  fase: 0 | 1 | 2;
  tipo: number;
  colore: number;
  logo: boolean;
  stile: 'square' | 'rounded';
  cursore: { x: number; y: number };
  clic: boolean;
  fatto: boolean;
  telefono: boolean;
}
const INIZIALE: Stato = { fase: 0, tipo: 0, colore: 1, logo: false, stile: 'square', cursore: POS.riposo, clic: false, fatto: false, telefono: false };

/** Sceneggiatura: (ms dall'inizio) → modifica di stato. Dura ~13 s, poi ricomincia. */
const COPIONE: [number, (s: Stato) => Stato][] = [
  [0, () => ({ ...INIZIALE })],
  [700, (s) => ({ ...s, cursore: POS.tipo })],
  [1700, (s) => ({ ...s, clic: true })],
  [1900, (s) => ({ ...s, clic: false, tipo: 1 })],
  [3800, (s) => ({ ...s, fase: 1, cursore: POS.riposo })],
  [4500, (s) => ({ ...s, cursore: POS.colore })],
  [5400, (s) => ({ ...s, clic: true })],
  [5600, (s) => ({ ...s, clic: false, colore: 3, stile: 'rounded' })],
  [6400, (s) => ({ ...s, cursore: POS.logo })],
  [7300, (s) => ({ ...s, clic: true })],
  [7500, (s) => ({ ...s, clic: false, logo: true })],
  [8600, (s) => ({ ...s, fase: 2, cursore: POS.riposo })],
  [9200, (s) => ({ ...s, cursore: POS.scarica })],
  [10100, (s) => ({ ...s, clic: true })],
  [10300, (s) => ({ ...s, clic: false, fatto: true })],
  [10900, (s) => ({ ...s, telefono: true, cursore: POS.riposo })],
];
const DURATA = 14500;

/** Stato finale di ogni passo, per chi salta da un passo all'altro o non vuole movimento. */
const FERMO: Stato[] = [
  { ...INIZIALE, tipo: 1 },
  { ...INIZIALE, fase: 1, tipo: 1, colore: 3, stile: 'rounded', logo: true },
  { ...INIZIALE, fase: 2, tipo: 1, colore: 3, stile: 'rounded', logo: true, fatto: true, telefono: true },
];

/** Lo stato dell'animazione a `ms` millisecondi dall'inizio del ciclo (funzione pura: nessun timer da tenere in ordine). */
function statoA(ms: number): Stato {
  const t = ms % DURATA;
  let s = { ...INIZIALE };
  for (const [quando, fn] of COPIONE) {
    if (quando > t) break;
    s = fn(s);
  }
  return s;
}

export function GeneraAnimazione({ immagine }: { immagine: string }) {
  const [ms, setMs] = useState(0);
  /* Se non è null, l'utente ha scelto un passo a mano e l'animazione sta ferma. */
  const [fermo, setFermo] = useState<Stato | null>(null);
  const [inPausa, setInPausa] = useState(false);
  const [menoMovimento, setMenoMovimento] = useState(false);
  const orologio = useRef({ inizio: 0, fermoA: 0 });

  /* Un solo orologio: ogni 100 ms aggiorna `ms`. In pausa o con la scheda nascosta si ferma. */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setMenoMovimento(mq.matches);
    if (mq.matches) {
      setFermo(FERMO[0]!);
      return;
    }
    orologio.current.inizio = performance.now();
    const id = setInterval(() => {
      if (document.hidden) {
        /* Scheda nascosta: il tempo non scorre (alla ripresa si continua da dov'era). */
        orologio.current.inizio += 100;
        return;
      }
      setMs(performance.now() - orologio.current.inizio);
    }, 100);
    return () => clearInterval(id);
  }, []);

  const s = fermo ?? statoA(ms);

  const vaiAlPasso = (i: 0 | 1 | 2) => {
    setInPausa(true);
    setFermo(FERMO[i]!);
  };
  const alterna = () => {
    if (inPausa) {
      setInPausa(false);
      if (menoMovimento) return;
      /* Si riparte dall'inizio del ciclo. */
      orologio.current.inizio = performance.now();
      setMs(0);
      setFermo(null);
    } else {
      setInPausa(true);
      setFermo(statoA(ms));
    }
  };

  /* L'animazione è disegnata a 540×400 e si adatta alla larghezza disponibile. */
  const box = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(1);
  useEffect(() => {
    if (!box.current) return;
    const el = box.current;
    const ro = new ResizeObserver(() => el.clientWidth > 0 && setScala(Math.min(1, el.clientWidth / LARGHEZZA)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const design: QrDesign = {
    ...DEFAULT_DESIGN,
    foreground: COLORI[s.colore]!,
    background: '#FFFFFF',
    pattern: s.stile,
    eyeStyle: s.stile === 'rounded' ? 'rounded-lg' : 'square',
    logo: s.logo ? LOGO : null,
    errorCorrection: s.logo ? 'high' : 'medium',
    frame: 'none',
  };

  return (
    <section aria-labelledby="anim-titolo" className="container-site pt-8 pb-4 lg:pt-12">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        {/* ---------------------------------------------- testo e passi -- */}
        <div>
          <p className="inline-flex items-center gap-2 rounded-pill bg-yellow-100 px-3.5 py-1.5 text-label font-semibold text-ink-deep">
            <span className="size-1.5 rounded-pill bg-ink-deep" aria-hidden /> Genera QR Code
          </p>
          <h1 id="anim-titolo" className="mt-4 font-display-wise text-[44px] leading-[0.92] text-ink uppercase sm:text-[60px] lg:text-[68px]">
            Crea il tuo QR Code <span className="text-ink-deep">in tre passi</span>
          </h1>
          <p className="mt-4 max-w-xl text-body-lg text-ink-muted">Guarda come si fa: dura meno di un minuto. Dinamico, tracciabile e sempre aggiornabile.</p>

          <ol className="mt-7 space-y-2.5" aria-label="I tre passi">
            {PASSI.map((p, i) => {
              const attivo = s.fase === i;
              const Icona = p.icona;
              return (
                <li key={p.titolo}>
                  <button
                    type="button"
                    onClick={() => vaiAlPasso(i as 0 | 1 | 2)}
                    aria-current={attivo ? 'step' : undefined}
                    className={cn(
                      'flex w-full items-start gap-4 rounded-[20px] border p-4 text-left transition-[background-color,border-color,box-shadow] duration-300',
                      attivo ? 'border-ink bg-surface shadow-[0_14px_36px_-22px_rgba(14,15,12,0.55)]' : 'border-transparent hover:bg-surface/70',
                    )}
                  >
                    <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-pill text-body-lg font-bold transition-colors duration-300', attivo ? 'bg-ink text-white' : 'bg-yellow-100 text-ink-deep')}>
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-body-lg font-semibold text-ink">
                        {p.titolo}
                        <Icona size={16} className={cn('transition-opacity', attivo ? 'opacity-70' : 'opacity-30')} aria-hidden />
                      </span>
                      <span className={cn('mt-0.5 block text-body text-ink-muted transition-[max-height,opacity] duration-300', attivo ? 'max-h-24 opacity-100' : 'max-h-0 overflow-hidden opacity-0 lg:max-h-24 lg:opacity-70')}>{p.testo}</span>
                    </span>
                  </button>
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

        {/* ------------------------------------------------- animazione -- */}
        <div className="relative">
          <div className="relative overflow-hidden rounded-panel bg-navy-900 p-4 sm:p-7">
            {/* eslint-disable-next-line @next/next/no-img-element -- immagine decorativa statica */}
            <img src={immagine} alt="" aria-hidden className="pointer-events-none absolute inset-0 size-full object-cover" />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/55 via-transparent to-navy-900/20" aria-hidden />

            <div ref={box} className="relative w-full" style={{ height: ALTEZZA * scala }} role="img" aria-label="Animazione: scegli il tipo di QR, cambia colore e logo, scarica e inquadra con il telefono">
              <div className="absolute top-0 left-0 origin-top-left" style={{ width: LARGHEZZA, height: ALTEZZA, transform: `scale(${scala})` }}>
                <Stage s={s} design={design} />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-1.5" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn('h-1.5 rounded-pill transition-all duration-500', s.fase === i ? 'w-9 bg-ink' : 'w-3 bg-ink/20')} />
              ))}
            </div>
            <button
              type="button"
              onClick={alterna}
              className="inline-flex min-h-10 items-center gap-2 rounded-pill px-3.5 text-body font-semibold text-ink-muted transition-colors hover:bg-surface hover:text-ink"
              aria-label={inPausa ? 'Riprendi l’animazione' : 'Metti in pausa l’animazione'}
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

/* ------------------------------------------------------------------------ */

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function Stage({ s, design }: { s: Stato; design: QrDesign }) {
  return (
    <div className="relative size-full overflow-hidden rounded-[26px] bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/60 select-none" aria-hidden>
      {/* barra della finestra */}
      <div className="flex h-11 items-center gap-2 border-b border-line bg-canvas px-4">
        <span className="size-2.5 rounded-pill bg-[#f4b4aa]" />
        <span className="size-2.5 rounded-pill bg-[#f1d9a0]" />
        <span className="size-2.5 rounded-pill bg-[#bfe3a0]" />
        <span className="ml-3 flex-1 truncate rounded-pill bg-surface px-3 py-1 text-[12px] font-semibold text-ink-muted">denqr.com/genera</span>
      </div>

      {/* indicatore dei passi */}
      <div className="flex items-center gap-2 px-6 pt-4">
        {['Tipo', 'Stile', 'Scarica'].map((n, i) => (
          <div key={n} className="flex flex-1 items-center gap-2">
            <span
              className="flex size-6 items-center justify-center rounded-pill text-[12px] font-bold transition-colors duration-500"
              style={{ backgroundColor: s.fase >= i ? '#0E0F0C' : '#E8EBE6', color: s.fase >= i ? '#FFFFFF' : '#6B6E69' }}
            >
              {s.fase > i ? <Check size={13} strokeWidth={3} /> : i + 1}
            </span>
            <span className="text-[13px] font-semibold" style={{ color: s.fase >= i ? '#0E0F0C' : '#6B6E69' }}>{n}</span>
            {i < 2 && <span className="h-0.5 flex-1 rounded-pill bg-canvas-soft"><span className="block h-full rounded-pill bg-ink transition-[width] duration-700" style={{ width: s.fase > i ? '100%' : '0%', transitionTimingFunction: EASE }} /></span>}
          </div>
        ))}
      </div>

      {/* pannello a sinistra: cambia a ogni passo */}
      <div className="absolute top-[88px] left-6 h-[290px] w-[286px]">
        <Pannello visibile={s.fase === 0}>
          <p className="mb-3 text-[14px] font-bold text-ink">Che QR vuoi creare?</p>
          <div className="grid grid-cols-3 gap-2">
            {TIPI.map((t, i) => {
              const Icona = t.icona;
              const scelto = s.tipo === i && (s.fase > 0 || s.tipo === 1);
              return (
                <div
                  key={t.nome}
                  className="flex h-[78px] flex-col items-center justify-center gap-1.5 rounded-[16px] border text-[12px] font-semibold transition-[background-color,border-color,transform] duration-300"
                  style={{ backgroundColor: scelto ? '#E2F6D5' : '#F7F8F5', borderColor: scelto ? '#0E0F0C' : '#EBECE8', transform: scelto ? 'scale(1.03)' : 'scale(1)' }}
                >
                  <Icona size={20} strokeWidth={2.1} />
                  {t.nome}
                </div>
              );
            })}
          </div>
        </Pannello>

        <Pannello visibile={s.fase === 1}>
          <p className="mb-3 text-[14px] font-bold text-ink">Colore del QR</p>
          <div className="flex items-center gap-[10px]">
            {COLORI.map((c, i) => (
              <span
                key={c}
                className="flex size-8 items-center justify-center rounded-pill ring-1 ring-black/10 transition-transform duration-300"
                style={{ backgroundColor: c, transform: s.colore === i && s.fase > 0 ? 'scale(1.18)' : 'scale(1)', boxShadow: s.colore === i && s.fase > 0 ? '0 0 0 2px #fff, 0 0 0 4px #0E0F0C' : undefined }}
              >
                {s.colore === i && s.fase > 0 && <Check size={14} strokeWidth={3} color="#fff" />}
              </span>
            ))}
          </div>
          <p className="mt-5 mb-2 text-[14px] font-bold text-ink">Logo al centro</p>
          <div className="flex h-11 w-[170px] items-center gap-2 rounded-pill bg-canvas-soft px-4 text-[13px] font-semibold text-ink transition-colors duration-300" style={{ backgroundColor: s.logo ? '#E2F6D5' : undefined }}>
            {s.logo ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- logo dimostrativo (data URI) */}
                <img src={LOGO} alt="" className="size-6 rounded-[6px]" /> Logo aggiunto
              </>
            ) : (
              <>
                <Shapes size={16} aria-hidden /> Carica il logo
              </>
            )}
          </div>
        </Pannello>

        <Pannello visibile={s.fase === 2}>
          <p className="mb-1 text-[14px] font-bold text-ink">Pronto!</p>
          <p className="mb-4 text-[13px] leading-snug text-ink-muted">Scarica il QR in PNG, SVG o PDF e mettilo dove vuoi.</p>
          <div
            className="inline-flex h-12 items-center gap-2 rounded-pill px-6 text-[15px] font-bold text-ink transition-[background-color,transform] duration-200"
            style={{ backgroundColor: s.fatto ? '#0E0F0C' : '#9FE870', color: s.fatto ? '#FFFFFF' : '#0E0F0C', transform: s.clic ? 'scale(0.95)' : 'scale(1)' }}
          >
            {s.fatto ? <Check size={17} strokeWidth={3} /> : <Download size={17} strokeWidth={2.6} />}
            {s.fatto ? 'Scaricato' : 'Scarica il QR'}
          </div>
          <div className="mt-5 flex gap-2 text-[12px] font-semibold text-ink-muted">
            {['PNG', 'SVG', 'PDF'].map((f) => (
              <span key={f} className="rounded-pill bg-canvas-soft px-3 py-1">{f}</span>
            ))}
          </div>
        </Pannello>
      </div>

      {/* QR a destra */}
      <div className="absolute top-[96px] right-6 flex w-[196px] flex-col items-center">
        <div className="rounded-[22px] bg-canvas p-3 transition-transform duration-700" style={{ transform: s.telefono ? 'translateY(-6px) scale(1.02)' : 'none', transitionTimingFunction: EASE }}>
          <div className="overflow-hidden rounded-[14px] bg-white">
            <QrPreview payload="https://denqr.com/wifi" design={design} size={164} showBrackets={false} className="p-1.5" />
          </div>
        </div>
        <p className="mt-3 rounded-pill bg-canvas-soft px-3 py-1 text-[12px] font-semibold text-ink-muted">{s.fase === 0 && s.tipo === 0 ? 'Anteprima' : TIPI[s.tipo]!.nome}</p>
      </div>

      {/* telefono che inquadra */}
      <div
        className="absolute right-[26px] z-10 w-[124px] rounded-[26px] border-[5px] border-ink bg-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] transition-[transform,opacity] duration-[900ms]"
        style={{ top: 276, height: 214, transform: s.telefono ? 'translateY(0) rotate(-4deg)' : 'translateY(260px) rotate(8deg)', opacity: s.telefono ? 1 : 0, transitionTimingFunction: EASE }}
      >
        <div className="relative flex size-full flex-col items-center justify-start overflow-hidden rounded-[20px] bg-white pt-9">
          <span className="absolute top-0 h-4 w-14 rounded-b-[10px] bg-ink" />
          <span className="flex size-14 items-center justify-center rounded-pill bg-yellow-500 text-ink" style={{ transform: s.telefono ? 'scale(1)' : 'scale(0.4)', transition: `transform 600ms ${EASE} 900ms` }}>
            <Wifi size={28} strokeWidth={2.4} />
          </span>
          <p className="mt-3 px-3 text-center text-[12px] leading-tight font-bold text-ink">Connesso!</p>
          <p className="px-3 text-center text-[10px] leading-tight text-ink-muted">in un secondo</p>
        </div>
        {/* fascio di scansione */}
        <span className="pointer-events-none absolute -top-[84px] left-1/2 h-[84px] w-[116px] -translate-x-1/2" style={{ background: 'linear-gradient(to top, rgba(159,232,112,0.5), rgba(159,232,112,0))', clipPath: 'polygon(30% 100%, 70% 100%, 100% 0, 0 0)', opacity: s.telefono ? 1 : 0, transition: 'opacity 500ms 600ms' }} />
      </div>

      {/* cursore */}
      <div
        className="pointer-events-none absolute top-0 left-0 z-20"
        style={{ transform: `translate(${s.cursore.x}px, ${s.cursore.y}px)`, transition: `transform 800ms ${EASE}` }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" style={{ transform: s.clic ? 'scale(0.82)' : 'scale(1)', transition: 'transform 150ms', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.35))' }}>
          <path d="M5 3l14 7.2-6.1 1.9L10.7 19z" fill="#0E0F0C" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        <span className="absolute top-0 left-0 size-9 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-yellow-500/60" style={{ transform: `translate(-50%,-50%) scale(${s.clic ? 1.2 : 0})`, opacity: s.clic ? 1 : 0, transition: 'transform 300ms, opacity 300ms' }} />
      </div>
    </div>
  );
}

function Pannello({ visibile, children }: { visibile: boolean; children: React.ReactNode }) {
  return (
    <div
      className="absolute inset-0 transition-[opacity,transform] duration-500"
      style={{ opacity: visibile ? 1 : 0, transform: visibile ? 'translateY(0)' : 'translateY(10px)', pointerEvents: 'none', transitionTimingFunction: EASE }}
    >
      {children}
    </div>
  );
}
