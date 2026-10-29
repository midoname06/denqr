'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { AlignCenter, AlignLeft, AlignRight, ImagePlus, Move, RotateCcw, X } from 'lucide-react';
import { LARGHEZZA_BLOCCO, TESTATA_DEFAULT, TESTATA_LIMITI, type Testata } from '@qrv/core';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { uploadImmagine } from '@/services/filesService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Editor dell'intestazione di DenQr Quiz e DenQr IdeaLab, in stile editor
 * grafico: sopra l'intestazione disegnata come sulla pagina, con il testo da
 * trascinare; sotto sfondo (stile, colore o foto), allineamento, dimensione e
 * colore del testo, altezza. La pagina vera la rende `cssTestata` in core,
 * con la stessa logica di posizione (percentuale dello spazio libero).
 */

export interface StileTestata {
  /** Sfondo dell'intestazione dello stile scelto (CSS `background`). */
  sfondo: string;
  testo: string;
  /** Carattere dei titoli dello stile. */
  titoli?: string;
  icona: ReactNode;
}

const COLORI = ['#163300', '#0E0F0C', '#1D4ED8', '#6D35F2', '#D03238', '#F5A524', '#2D4B3C', '#BFE8D4'];
const SNAP = 3;

export function EditorTestata({
  valore,
  onCambia,
  titolo,
  descrizione,
  stile,
  sotto,
}: {
  valore: Testata | undefined;
  onCambia: (t: Testata | undefined) => void;
  titolo: string;
  descrizione?: string;
  stile: StileTestata;
  /** Quello che la pagina mostra sotto la descrizione (es. "5 domande"). */
  sotto?: ReactNode;
}) {
  const tr = useT();
  const t = valore ?? TESTATA_DEFAULT;
  const set = (p: Partial<Testata>) => onCambia({ ...t, ...p });
  const tela = useRef<HTMLDivElement>(null);
  const blocco = useRef<HTMLDivElement>(null);
  const trascina = useRef<{ px: number; py: number; x: number; y: number; w: number; h: number } | null>(null);
  const [mosso, setMosso] = useState(false);
  const [vista, setVista] = useState<Testata['sfondo']>(t.sfondo);

  const fondo =
    t.sfondo === 'foto' && t.foto
      ? `linear-gradient(rgba(0,0,0,${(t.velo ?? 0) / 100}),rgba(0,0,0,${(t.velo ?? 0) / 100})),url("${t.foto}") center/cover no-repeat,#222`
      : t.sfondo === 'colore' && t.colore
        ? t.colore
        : stile.sfondo;

  /* Spazio libero in cui il blocco si muove: la tela meno il blocco (stessa regola della pagina). */
  const inizio = (e: PointerEvent<HTMLDivElement>) => {
    const c = tela.current?.getBoundingClientRect();
    const b = blocco.current?.getBoundingClientRect();
    if (!c || !b) return;
    e.preventDefault(); // niente selezione del testo intorno mentre si trascina
    e.currentTarget.setPointerCapture(e.pointerId);
    trascina.current = { px: e.clientX, py: e.clientY, x: t.x, y: t.y, w: Math.max(1, c.width - 44 - b.width), h: Math.max(1, c.height - 44 - b.height) };
  };
  const muovi = (e: PointerEvent<HTMLDivElement>) => {
    const d = trascina.current;
    if (!d) return;
    const aggancia = (v: number) => (Math.abs(v - 50) < SNAP ? 50 : Math.round(Math.min(100, Math.max(0, v))));
    set({ x: aggancia(d.x + ((e.clientX - d.px) / d.w) * 100), y: aggancia(d.y + ((e.clientY - d.py) / d.h) * 100) });
    setMosso(true);
  };
  const fine = () => {
    trascina.current = null;
  };
  const tasti = (e: KeyboardEvent<HTMLDivElement>) => {
    const passo = e.shiftKey ? 10 : 2;
    const v = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] }[e.key];
    if (!v) return;
    e.preventDefault();
    set({ x: Math.min(100, Math.max(0, t.x + v[0]!)), y: Math.min(100, Math.max(0, t.y + v[1]!)) });
  };

  const scheda = (attivo: boolean) =>
    cn('min-h-10 flex-1 rounded-input px-3 text-label font-semibold transition-colors', attivo ? 'bg-ink text-white' : 'bg-surface text-ink ring-1 ring-line hover:bg-canvas-soft');

  return (
    <div className="space-y-5">
      <div>
        <div
          ref={tela}
          className="relative mx-auto flex w-full max-w-[380px] flex-col overflow-hidden rounded-t-[24px] p-[22px] select-none"
          style={{ minHeight: t.altezza, background: fondo, color: t.testo ?? stile.testo, textAlign: t.allinea }}
        >
          <span style={{ flex: `${t.y} 1 0px` }} aria-hidden />
          <div
            ref={blocco}
            role="button"
            tabIndex={0}
            aria-label={tr("Testo dell’intestazione: trascinalo o spostalo con le frecce")}
            onPointerDown={inizio}
            onPointerMove={muovi}
            onPointerUp={fine}
            onPointerCancel={fine}
            onKeyDown={tasti}
            className="relative cursor-grab touch-none self-start rounded-[12px] outline-2 outline-offset-4 outline-dashed outline-white/45 hover:outline-white/90 focus-visible:outline-white/90 active:cursor-grabbing"
            style={{ left: `${t.x}%`, transform: `translateX(-${t.x}%)`, maxWidth: `${LARGHEZZA_BLOCCO}%` }}
          >
            {t.icona && (
              <span
                className={cn('mb-3.5 flex size-[52px] items-center justify-center rounded-[16px] bg-white/15', t.allinea === 'center' ? 'mx-auto' : t.allinea === 'right' ? 'ml-auto' : '')}
                aria-hidden
              >
                {stile.icona}
              </span>
            )}
            <p className="m-0 leading-[1.15] font-extrabold tracking-[-0.02em] break-words" style={{ fontSize: t.titolo, fontFamily: stile.titoli }}>
              {titolo}
            </p>
            {descrizione && <p className="mt-2.5 max-w-[46ch] text-[15px] leading-[1.5] whitespace-pre-line opacity-90" style={{ marginLeft: t.allinea === 'left' ? 0 : 'auto', marginRight: t.allinea === 'right' ? 0 : 'auto' }}>{descrizione}</p>}
            {sotto}
          </div>
          <span style={{ flex: `${100 - t.y} 1 0px` }} aria-hidden />
        </div>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-label text-ink-subtle">
          <Move size={13} aria-hidden /> {mosso ? tr("Al centro si aggancia da solo. Con le frecce lo sposti di poco.") : tr("Trascina il testo dove vuoi.")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-3">
          <p className="text-label font-semibold text-ink">{tr("Sfondo")}</p>
          <div className="flex gap-2" role="radiogroup" aria-label={tr("Sfondo")}>
            <button type="button" role="radio" aria-checked={vista === 'tema'} className={scheda(vista === 'tema')} onClick={() => { setVista('tema'); set({ sfondo: 'tema' }); }}>{tr("Stile")}</button>
            <button type="button" role="radio" aria-checked={vista === 'colore'} className={scheda(vista === 'colore')} onClick={() => { setVista('colore'); set({ sfondo: 'colore', colore: t.colore ?? COLORI[0] }); }}>{tr("Colore")}</button>
            <button type="button" role="radio" aria-checked={vista === 'foto'} className={scheda(vista === 'foto')} onClick={() => { setVista('foto'); if (t.foto) set({ sfondo: 'foto' }); }}>{tr("Foto")}</button>
          </div>
          {vista === 'tema' && <p className="text-label text-ink-subtle">{tr("Lo sfondo dello stile scelto per la pagina.")}</p>}
          {vista === 'colore' && <SceltaColore valore={t.colore ?? COLORI[0]!} onCambia={(colore) => set({ sfondo: 'colore', colore })} etichetta="Colore dello sfondo" />}
          {vista === 'foto' && (
            <>
              <CaricaFoto
                foto={t.foto}
                onFoto={(foto) => set(foto ? { foto, sfondo: 'foto', velo: t.velo ?? 35, testo: t.testo ?? '#FFFFFF' } : { foto: undefined, sfondo: 'tema' })}
              />
              {t.foto && <Cursore etichetta="Scurisci la foto" valore={t.velo ?? 35} min={0} max={TESTATA_LIMITI.veloMax} unita="%" onCambia={(velo) => set({ velo })} />}
            </>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-label font-semibold text-ink">{tr("Testo")}</p>
          <div className="flex gap-2" role="radiogroup" aria-label={tr("Allineamento")}>
            {([
              ['left', AlignLeft, 'A sinistra'],
              ['center', AlignCenter, 'Al centro'],
              ['right', AlignRight, 'A destra'],
            ] as const).map(([a, Icona, nome]) => (
              <button key={a} type="button" role="radio" aria-checked={t.allinea === a} aria-label={tr(nome)} title={tr(nome)} className={cn(scheda(t.allinea === a), 'flex items-center justify-center')} onClick={() => set({ allinea: a })}>
                <Icona size={16} aria-hidden />
              </button>
            ))}
          </div>
          <Cursore etichetta="Dimensione del titolo" valore={t.titolo} min={TESTATA_LIMITI.titoloMin} max={TESTATA_LIMITI.titoloMax} unita="px" onCambia={(titolo) => set({ titolo })} />
          <div>
            <p className="mb-1.5 text-label text-ink-subtle">{tr("Colore del testo")}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => set({ testo: undefined })} className={cn('min-h-9 rounded-pill px-3 text-label font-semibold ring-1', !t.testo ? 'bg-ink text-white ring-ink' : 'bg-surface text-ink ring-line hover:bg-canvas-soft')}>
                {tr("Dello stile")}
              </button>
              {['#FFFFFF', '#0E0F0C'].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c === '#FFFFFF' ? tr("Bianco") : tr("Nero")}
                  onClick={() => set({ testo: c })}
                  className={cn('size-9 rounded-pill ring-2 ring-offset-2', t.testo === c ? 'ring-ink' : 'ring-line')}
                  style={{ background: c }}
                />
              ))}
              <label className="relative size-9 cursor-pointer overflow-hidden rounded-pill ring-1 ring-line" title={tr("Altro colore")} style={{ background: 'conic-gradient(#f43f5e,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#f43f5e)' }}>
                <input type="color" value={t.testo ?? '#FFFFFF'} onChange={(e) => set({ testo: e.target.value.toUpperCase() })} className="absolute inset-0 cursor-pointer opacity-0" aria-label={tr("Altro colore")} />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-2">
        <Cursore etichetta="Altezza dell’intestazione" valore={t.altezza} min={TESTATA_LIMITI.altezzaMin} max={TESTATA_LIMITI.altezzaMax} unita="px" onCambia={(altezza) => set({ altezza })} />
        <Toggle label="Mostrare l’icona" checked={t.icona} onChange={(icona) => set({ icona })} />
      </div>

      {valore && (
        <Button type="button" variant="outline" size="sm" uppercase={false} iconLeft={<RotateCcw size={14} />} onClick={() => { setVista('tema'); onCambia(undefined); }}>
          {tr("Torna all’intestazione dello stile")}
        </Button>
      )}
    </div>
  );
}

function Cursore({ etichetta, valore, min, max, unita, onCambia }: { etichetta: string; valore: number; min: number; max: number; unita: string; onCambia: (v: number) => void }) {
  const tr = useT();
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-label text-ink-subtle">
        {tr(etichetta)}
        <span className="font-semibold tabular-nums text-ink">{valore} {unita}</span>
      </span>
      <input type="range" min={min} max={max} value={valore} onChange={(e) => onCambia(Number(e.target.value))} className="w-full accent-[#163300]" />
    </label>
  );
}

function SceltaColore({ valore, onCambia, etichetta }: { valore: string; onCambia: (c: string) => void; etichetta: string }) {
  const tr = useT();
  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={tr(etichetta)}>
      {COLORI.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={valore === c} aria-label={c} onClick={() => onCambia(c)} className={cn('size-9 rounded-pill ring-2 ring-offset-2', valore === c ? 'ring-ink' : 'ring-transparent')} style={{ background: c }} />
      ))}
      <label className="relative size-9 cursor-pointer overflow-hidden rounded-pill ring-1 ring-line" title={tr("Altro colore")} style={{ background: COLORI.includes(valore) ? 'conic-gradient(#f43f5e,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#f43f5e)' : valore }}>
        <input type="color" value={valore} onChange={(e) => onCambia(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" aria-label={tr("Altro colore")} />
      </label>
    </div>
  );
}

/** Carica una foto (finisce tra i file dell'account) e ne restituisce l'indirizzo. */
export function CaricaFoto({ foto, onFoto }: { foto?: string; onFoto: (url: string | undefined) => void }) {
  const tr = useT();
  const ref = useRef<HTMLInputElement>(null);
  const [carico, setCarico] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const scegli = async (file?: File) => {
    if (!file) return;
    setErrore(null);
    setCarico(true);
    try {
      onFoto((await uploadImmagine(file)).url);
    } catch (e) {
      setErrore(friendlyError(e, 'Caricamento non riuscito.'));
    } finally {
      setCarico(false);
      if (ref.current) ref.current.value = '';
    }
  };
  return (
    <div>
      <div className="flex items-center gap-2.5 rounded-input border border-line p-2">
        <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-canvas-soft">
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element -- foto caricata dall'utente
            <img src={foto} alt="" className="size-full object-cover" />
          ) : (
            <ImagePlus size={18} className="text-ink-muted" aria-hidden />
          )}
        </span>
        <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => void scegli(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" uppercase={false} loading={carico} onClick={() => ref.current?.click()}>
          {foto ? tr("Cambia foto") : tr("Carica una foto")}
        </Button>
        {foto && (
          <button type="button" onClick={() => onFoto(undefined)} aria-label={tr("Togli la foto")} className="ml-auto flex size-8 items-center justify-center rounded-pill text-ink-muted hover:bg-canvas-soft hover:text-ink">
            <X size={15} />
          </button>
        )}
      </div>
      <p className={cn('mt-1 text-label', errore ? 'text-red-500' : 'text-ink-subtle')}>{errore ? tr(errore) : tr("JPG, PNG o WebP. Va tra i tuoi file.")}</p>
    </div>
  );
}
