'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ImagePlus, Palette, Shapes, ShieldAlert, X } from 'lucide-react';
import { QrPreview } from '@/components/qr/QrPreview';
import { logoInDataUri } from '@/components/qr/QrCustomizer';
import { CHIAVE_DESIGN_INIZIALE } from '@/hooks/useQrBuilder';
import { QR_TYPES_ATTIVI } from '@/mock/qrTypes';
import { DEFAULT_DESIGN, type QrDesign } from '@/types/qr';
import { cn } from '@/utils/cn';

/**
 * Hero della pagina "Genera QR Code": un piccolo studio in tre mosse.
 *
 *  1. si sceglie il tipo di QR;
 *  2. si scelgono colori, stile e logo, con l'anteprima che si aggiorna al volo;
 *  3. "Crea il QR Code" porta al builder di quel tipo, che si apre già con il
 *     design scelto (passa da sessionStorage, vedi `useQrBuilder`).
 *
 * L'anteprima usa lo stesso renderer del file scaricato (`QrPreview`).
 */

const COLORI_QR = ['#0E0F0C', '#163300', '#1F4FD8', '#B4235A', '#C2410C', '#0F766E'];
const COLORI_SFONDO = ['#FFFFFF', '#E8EBE6', '#F4F1EA', '#E2F6D5', '#0E0F0C'];

const STILI: { id: string; nome: string; design: Pick<QrDesign, 'pattern' | 'eyeStyle'> }[] = [
  { id: 'netto', nome: 'Netto', design: { pattern: 'square', eyeStyle: 'square' } },
  { id: 'morbido', nome: 'Morbido', design: { pattern: 'rounded', eyeStyle: 'rounded-lg' } },
  { id: 'puntini', nome: 'Puntini', design: { pattern: 'dots', eyeStyle: 'circle' } },
];

function luminanza(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
const contrasto = (a: string, b: string) => {
  const [chiaro, scuro] = [luminanza(a), luminanza(b)].sort((x, y) => y - x);
  return (chiaro! + 0.05) / (scuro! + 0.05);
};

/** I tipi da mostrare nello studio: prima quelli della riga principale, poi gli altri, fino a 12. */
const TIPI_STUDIO = [...QR_TYPES_ATTIVI.filter((t) => t.inChipRow), ...QR_TYPES_ATTIVI.filter((t) => !t.inChipRow)].slice(0, 12);

export function GeneraStudio({ immagine }: { immagine: string }) {
  const [tipoId, setTipoId] = useState(TIPI_STUDIO[0]!.id);
  const [design, setDesign] = useState<QrDesign>({ ...DEFAULT_DESIGN, foreground: '#163300', ...STILI[1]!.design });
  const [stile, setStile] = useState('morbido');
  const [erroreLogo, setErroreLogo] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const tipo = TIPI_STUDIO.find((t) => t.id === tipoId) ?? TIPI_STUDIO[0]!;
  const patch = (p: Partial<QrDesign>) => setDesign((d) => ({ ...d, ...p }));
  const letto = useMemo(() => contrasto(design.foreground, design.background), [design.foreground, design.background]);
  const basso = letto < 3;

  const salvaEVai = () => {
    try {
      window.sessionStorage.setItem(CHIAVE_DESIGN_INIZIALE, JSON.stringify(design));
    } catch {
      /* se lo storage non c'è, il builder parte col design di default */
    }
  };

  return (
    <section aria-labelledby="studio-titolo" className="container-site pt-8 pb-4 lg:pt-12">
      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-pill bg-yellow-100 px-3.5 py-1.5 text-label font-semibold text-ink-deep">
          <span className="size-1.5 rounded-pill bg-ink-deep" aria-hidden /> Genera QR Code
        </p>
        <h1 id="studio-titolo" className="mt-4 font-display-wise text-[44px] leading-[0.92] text-ink uppercase sm:text-[60px] lg:text-[72px]">
          Crea il tuo <span className="text-ink-deep">QR Code</span>
        </h1>
        <p className="mt-4 max-w-2xl text-body-lg text-ink-muted">
          Scegli cosa vuoi condividere, scegli colori e logo e guarda subito com’è. Poi lo completi con i tuoi contenuti: dinamico, tracciabile e sempre aggiornabile.
        </p>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
        {/* ------------------------------------------------ comandi -- */}
        <div className="rounded-panel bg-surface p-5 ring-1 ring-line sm:p-7">
          <Passo n={1} titolo="Scegli il QR" icona={Shapes} />
          <ul role="radiogroup" aria-label="Tipo di QR Code" className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {TIPI_STUDIO.map((t) => {
              const Icona = t.icon;
              const scelto = t.id === tipoId;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={scelto}
                    onClick={() => setTipoId(t.id)}
                    className={cn(
                      'group flex min-h-[64px] w-full items-center gap-3 rounded-[18px] border px-3.5 text-left transition-[background-color,border-color,box-shadow] duration-200',
                      scelto ? 'border-ink bg-yellow-100 shadow-[0_8px_24px_-14px_rgba(14,15,12,0.5)]' : 'border-line bg-canvas hover:border-ink/40 hover:bg-surface',
                    )}
                  >
                    <span
                      className={cn('flex size-10 shrink-0 items-center justify-center rounded-pill transition-colors', scelto ? 'bg-ink text-white' : 'bg-surface text-ink ring-1 ring-line')}
                    >
                      <Icona size={18} strokeWidth={2.1} aria-hidden />
                    </span>
                    <span className="min-w-0 text-body font-semibold leading-tight text-ink">{t.chipLabel}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-label text-ink-muted">
            Ce ne sono molti altri: <a href="#tipi" className="font-semibold text-ink-deep underline underline-offset-2">guarda tutti i tipi</a>.
          </p>

          <div className="my-6 h-px bg-line" aria-hidden />

          <Passo n={2} titolo="Colori, stile e logo" icona={Palette} />
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-label font-semibold text-ink">Colore del QR</p>
              <Swatches valori={COLORI_QR} scelto={design.foreground} onScegli={(v) => patch({ foreground: v })} etichetta="Colore del QR" />
            </div>
            <div>
              <p className="text-label font-semibold text-ink">Sfondo</p>
              <Swatches valori={COLORI_SFONDO} scelto={design.background} onScegli={(v) => patch({ background: v })} etichetta="Sfondo" />
            </div>
            <div>
              <p className="text-label font-semibold text-ink">Stile</p>
              <div role="radiogroup" aria-label="Stile dei moduli" className="mt-2 grid grid-cols-3 gap-1 rounded-pill bg-canvas-soft p-1">
                {STILI.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={stile === s.id}
                    onClick={() => {
                      setStile(s.id);
                      patch(s.design);
                    }}
                    className={cn('min-h-10 rounded-pill text-body font-semibold transition-colors', stile === s.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}
                  >
                    {s.nome}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-label font-semibold text-ink">Logo al centro</p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  ref={file}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="sr-only"
                  aria-label="Carica il logo"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    setErroreLogo(null);
                    try {
                      patch({ logo: await logoInDataUri(f), errorCorrection: 'high' });
                    } catch {
                      setErroreLogo('Non riesco a leggere questa immagine.');
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => file.current?.click()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-canvas-soft px-4 text-body font-semibold text-ink transition-colors hover:bg-yellow-100"
                >
                  {design.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- anteprima locale (data URI)
                    <img src={design.logo} alt="" className="size-6 rounded-[6px] object-contain" />
                  ) : (
                    <ImagePlus size={17} aria-hidden />
                  )}
                  {design.logo ? 'Cambia logo' : 'Carica il logo'}
                </button>
                {design.logo && (
                  <button
                    type="button"
                    onClick={() => patch({ logo: null })}
                    aria-label="Togli il logo"
                    className="flex size-11 items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-canvas-soft hover:text-ink"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
              {erroreLogo && <p className="mt-1.5 text-label text-red-500">{erroreLogo}</p>}
            </div>
          </div>

          {basso && (
            <p role="status" className="mt-5 flex items-start gap-2.5 rounded-[14px] bg-red-100 px-3.5 py-2.5 text-body text-red-500">
              <ShieldAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
              Colore e sfondo sono troppo simili: il QR potrebbe non leggersi. Scurisci il colore o schiarisci lo sfondo.
            </p>
          )}
        </div>

        {/* ---------------------------------------------- anteprima -- */}
        <div className="lg:sticky lg:top-24">
          <div className="relative overflow-hidden rounded-panel bg-navy-900 p-5 sm:p-7">
            {/* eslint-disable-next-line @next/next/no-img-element -- immagine decorativa statica */}
            <img src={immagine} alt="" aria-hidden className="pointer-events-none absolute inset-0 size-full object-cover" />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/70 via-navy-900/10 to-navy-900/30" aria-hidden />

            <div className="relative flex flex-col items-center pt-2 pb-1">
              <div className="rounded-[28px] bg-white p-5 shadow-[0_30px_70px_-24px_rgba(0,0,0,0.65)] ring-1 ring-white/60 transition-transform duration-500 will-change-transform hover:scale-[1.02]">
                <div className="overflow-hidden rounded-[14px]" style={{ backgroundColor: design.background }}>
                  <QrPreview payload="https://denqr.com" design={{ ...design, frame: 'none' }} size={248} showBrackets={false} className="p-2" />
                </div>
              </div>
              <p className="mt-5 inline-flex items-center gap-2 rounded-pill bg-white/90 px-3.5 py-1.5 text-label font-semibold text-ink backdrop-blur">
                <span className="size-2 rounded-pill bg-yellow-500" aria-hidden /> Anteprima in tempo reale
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-panel bg-surface p-5 ring-1 ring-line">
            <p className="text-label font-semibold text-ink-muted">Passo 3</p>
            <p className="mt-0.5 text-body-lg font-semibold text-ink">
              {tipo.name}: ora i contenuti
            </p>
            <p className="mt-1 text-body text-ink-muted">Inserisci i dettagli e scarica il QR Code. Colori e logo che hai scelto restano.</p>
            <Link
              href={`/genera/${tipo.slug}`}
              onClick={salvaEVai}
              className="mt-4 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-pill bg-yellow-500 px-6 text-body-lg font-bold text-ink transition-[background-color,transform] duration-200 hover:bg-yellow-400 active:scale-[0.99]"
            >
              Crea il QR Code
              <ArrowRight size={18} strokeWidth={2.6} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Passo({ n, titolo, icona: Icona }: { n: number; titolo: string; icona: typeof Shapes }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-pill bg-ink text-body font-bold text-white">{n}</span>
      <h2 className="text-[22px] leading-none font-extrabold tracking-[-0.01em] text-ink">{titolo}</h2>
      <Icona size={18} className="text-ink-muted" aria-hidden />
    </div>
  );
}

function Swatches({ valori, scelto, onScegli, etichetta }: { valori: string[]; scelto: string; onScegli: (v: string) => void; etichetta: string }) {
  const personalizzato = !valori.some((v) => v.toLowerCase() === scelto.toLowerCase());
  return (
    <div role="radiogroup" aria-label={etichetta} className="mt-2 flex flex-wrap items-center gap-2">
      {valori.map((v) => {
        const attivo = v.toLowerCase() === scelto.toLowerCase();
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={attivo}
            aria-label={v}
            onClick={() => onScegli(v)}
            className={cn('relative flex size-9 items-center justify-center rounded-pill ring-1 ring-ink/15 transition-transform hover:scale-110', attivo && 'ring-2 ring-ink ring-offset-2')}
            style={{ backgroundColor: v }}
          >
            {attivo && <Check size={16} strokeWidth={3} aria-hidden style={{ color: luminanza(v) > 0.45 ? '#0E0F0C' : '#FFFFFF' }} />}
          </button>
        );
      })}
      <label
        className={cn('relative flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-pill ring-1 ring-ink/15 transition-transform hover:scale-110', personalizzato && 'ring-2 ring-ink ring-offset-2')}
        style={{ background: personalizzato ? scelto : 'conic-gradient(#f43f5e,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#f43f5e)' }}
        title="Scegli un altro colore"
      >
        <span className="sr-only">Colore personalizzato</span>
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(scelto) ? scelto : '#000000'} onChange={(e) => onScegli(e.target.value.toUpperCase())} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </label>
    </div>
  );
}
