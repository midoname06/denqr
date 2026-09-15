'use client';

import { useId, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Clock, Download,
  Info, Link2, Linkedin, Search, Tags, Trash2, Upload, Video, X,
} from 'lucide-react';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useSession } from '@/hooks/useSession';
import { SalvaDashboardUpsell } from './SalvaDashboardUpsell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Field';
import { Stepper } from '@/components/ui/Stepper';
import { QrPreview } from './QrPreview';
import { QrCustomizer } from './QrCustomizer';
import { LinkPagePreview, type AspettoPagina, type VoceLink } from './LinkPagePreview';
import { RETI, RETE_DI } from './linkNetworks';
import { uploadImmagine } from '@/services/filesService';
import { friendlyError } from '@/lib/api';
import type { DownloadFormat } from '@/services/qrService';
import { cn } from '@/utils/cn';

const FORMATI: DownloadFormat[] = ['png', 'svg', 'pdf'];

const TEMI: { id: AspettoPagina['theme']; label: string }[] = [
  { id: 'pieno', label: 'Pieno' },
  { id: 'contorno', label: 'Contorno' },
  { id: 'griglia', label: 'Griglia' },
  { id: 'compatto', label: 'Compatto' },
];

/**
 * MultiLinkBuilder — la pagina "Più Links".
 *
 * Il Passo 1 è il costruttore della pagina-link: a sinistra si scelgono le
 * reti e si compongono i pulsanti, al centro l'anteprima del telefono, a
 * destra la personalizzazione. È l'impianto a tre colonne del riferimento.
 */
export function MultiLinkBuilder({ type }: { type: QrTypeDefinition }) {
  const builder = useQrBuilder(type);
  const { status: sessionStatus } = useSession({ redirect: false });
  const isGuest = sessionStatus === 'unauthenticated';
  const [scaricaUpsellOpen, setScaricaUpsellOpen] = useState(false);
  const uid = useId();
  const [passo, setPasso] = useState(0);
  const [formato, setFormato] = useState<DownloadFormat>('png');
  const [cerca, setCerca] = useState('');
  const [apertoId, setApertoId] = useState<string | null>(null);
  const [widget, setWidget] = useState<'video' | 'meta' | 'orari' | null>(null);
  const [caricando, setCaricando] = useState(false);
  const [erroreFoto, setErroreFoto] = useState<string | null>(null);

  const PASSI = [
    { label: 'Pagina', description: 'Link e aspetto' },
    { label: 'Personalizza', description: 'Disegno del codice' },
    { label: 'Scarica', description: 'Formato e file' },
  ];

  const testo = (k: string) => {
    const v = builder.data[k];
    return typeof v === 'string' ? v : '';
  };
  const bool = (k: string) => builder.data[k] === true;
  const set = (k: string, v: unknown) => builder.setField(k, v);

  const links = (builder.data.links as VoceLink[] | undefined) ?? [];
  const setLinks = (v: VoceLink[]) => set('links', v);

  const aspetto: AspettoPagina = {
    heading: testo('heading') || testo('title'),
    headingColor: testo('headingColor'),
    description: testo('description') || testo('subtitle'),
    descriptionColor: testo('descriptionColor'),
    bgType: (testo('bgType') || 'solid') as AspettoPagina['bgType'],
    bgColor: testo('bgColor') || '#0C1B29',
    bgColor2: testo('bgColor2') || '#3D5DF9',
    bgImage: testo('bgImage') || undefined,
    logo: testo('logo') || undefined,
    noLogo: bool('noLogo'),
    theme: (testo('theme') || 'pieno') as AspettoPagina['theme'],
    videoUrl: testo('videoUrl'),
    hoursEnabled: bool('hoursEnabled'),
    hoursFrom: testo('hoursFrom'),
    hoursTo: testo('hoursTo'),
  };

  const aggiungiRete = (id: string) => {
    const r = RETE_DI.get(id);
    if (!r) return;
    const voce: VoceLink = {
      id: `${id}-${Date.now().toString(36)}`,
      label: r.etichetta,
      url: '',
      network: id,
      color: r.colore,
    };
    setLinks([...links, voce]);
    setApertoId(voce.id);
  };

  const aggiornaLink = (id: string, patch: Partial<VoceLink>) =>
    setLinks(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const spostaLink = (id: string, verso: -1 | 1) => {
    const i = links.findIndex((l) => l.id === id);
    const j = i + verso;
    if (i < 0 || j < 0 || j >= links.length) return;
    const copia = [...links];
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
    setLinks(copia);
  };

  const carica = async (file: File, campo: 'logo' | 'bgImage') => {
    setErroreFoto(null);
    setCaricando(true);
    try {
      const salvata = await uploadImmagine(file);
      set(campo, salvata.url);
    } catch (e) {
      setErroreFoto(friendlyError(e, 'Caricamento non riuscito.'));
    } finally {
      setCaricando(false);
    }
  };

  const generaEAvanza = async () => {
    const qr = await builder.generate();
    if (qr) setPasso(1);
  };

  const retiFiltrate = RETI.filter((r) =>
    r.label.toLowerCase().includes(cerca.trim().toLowerCase()),
  );

  return (
    <>
      <Card padding="none" radius="card" className="overflow-hidden">
        <div className="border-b border-line px-5 py-4 md:px-6">
          <Stepper steps={PASSI} current={passo} onStepClick={setPasso} />
        </div>

        {passo === 0 && (
          <div className="grid gap-5 p-5 md:p-6 lg:grid-cols-[1fr_290px_1fr] lg:gap-6">
            {/* ---------------------- colonna 1: i link ---------------------- */}
            <div className="space-y-4">
              <Riquadro titolo="Aggiungi social o link">
                <ul className="grid grid-cols-7 gap-2">
                  {retiFiltrate.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        title={r.label}
                        onClick={() => aggiungiRete(r.id)}
                        className="group flex size-full items-center justify-center rounded-input border border-line bg-white p-1.5 transition-all hover:border-ink-subtle hover:shadow-card"
                      >
                        <BadgeRete id={r.id} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="relative mt-3">
                  <Search size={15} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle" />
                  <input
                    type="text"
                    value={cerca}
                    onChange={(e) => setCerca(e.target.value)}
                    placeholder="Cerca"
                    aria-label="Cerca una rete"
                    className="h-10 w-full rounded-input border border-line-strong bg-white pr-3 pl-9 text-[13px] outline-none placeholder:text-ink-subtle focus:border-indigo-500"
                  />
                </div>
              </Riquadro>

              <Riquadro titolo="Gestisci i link">
                {links.length === 0 ? (
                  <p className="text-[12.5px] text-ink-muted">
                    Scegli una rete qui sopra per aggiungere il primo pulsante.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {links.map((l, i) => {
                      const aperto = apertoId === l.id;
                      const rete = RETE_DI.get(l.network ?? '');
                      return (
                        <li key={l.id} className="rounded-input border border-line bg-white p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-semibold text-ink">
                              {rete?.label ?? 'Link'}
                            </span>
                            <div className="flex items-center gap-1">
                              <button type="button" aria-label="Sposta su" disabled={i === 0}
                                onClick={() => spostaLink(l.id, -1)}
                                className="rounded p-1 text-ink-muted transition-colors hover:text-ink disabled:opacity-30">
                                <ChevronUp size={14} />
                              </button>
                              <button type="button" aria-label="Sposta giù" disabled={i === links.length - 1}
                                onClick={() => spostaLink(l.id, 1)}
                                className="rounded p-1 text-ink-muted transition-colors hover:text-ink disabled:opacity-30">
                                <ChevronDown size={14} />
                              </button>
                              <button type="button" aria-label="Rimuovi"
                                onClick={() => setLinks(links.filter((x) => x.id !== l.id))}
                                className="rounded p-1 text-ink-muted transition-colors hover:text-red-500">
                                <X size={14} />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 flex items-center gap-2">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-input bg-canvas">
                              <BadgeRete id={l.network ?? ''} size={16} />
                            </span>
                            <input
                              type="text"
                              value={l.label}
                              onChange={(e) => aggiornaLink(l.id, { label: e.target.value })}
                              aria-label="Testo del pulsante"
                              className="h-9 min-w-0 flex-1 rounded-input border border-line-strong px-2.5 text-[12.5px] outline-none focus:border-indigo-500"
                            />
                            <label
                              className="size-8 shrink-0 cursor-pointer rounded-pill border border-line-strong"
                              style={{ background: l.color || rete?.colore }}
                              title="Colore del pulsante"
                            >
                              <input type="color" className="sr-only"
                                value={l.color || rete?.colore || '#0C1B29'}
                                onChange={(e) => aggiornaLink(l.id, { color: e.target.value })} />
                            </label>
                            <button type="button" aria-label="Mostra indirizzo"
                              onClick={() => setApertoId(aperto ? null : l.id)}
                              className="rounded p-1 text-ink-muted hover:text-ink">
                              <ChevronDown size={15} className={cn('transition-transform', aperto && 'rotate-180')} />
                            </button>
                          </div>

                          {aperto && (
                            <div className="mt-2 flex items-center gap-2">
                              <span className="flex size-8 shrink-0 items-center justify-center rounded-input bg-canvas text-ink-subtle">
                                <Link2 size={15} aria-hidden />
                              </span>
                              <input
                                type="url"
                                value={l.url}
                                onChange={(e) => aggiornaLink(l.id, { url: e.target.value })}
                                placeholder={rete?.placeholder ?? 'https://…'}
                                aria-label="Indirizzo del link"
                                className="h-9 min-w-0 flex-1 rounded-input border border-line-strong px-2.5 text-[12.5px] outline-none focus:border-indigo-500"
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Riquadro>
            </div>

            {/* ------------------- colonna 2: anteprima viva ------------------ */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <LinkPagePreview aspetto={aspetto} links={links} />
              <p className="mt-3 text-center text-[12px] text-ink-subtle">
                La pagina che si apre scansionando il codice.
              </p>
            </div>

            {/* ------------------ colonna 3: personalizzazione ---------------- */}
            <div className="space-y-4">
              <Riquadro titolo="Personalizzazione">
                <p className="text-[12.5px] font-semibold text-ink">
                  Foto principale <span className="font-normal text-ink-subtle">(300×300 px)</span>
                </p>
                <div className="mt-2 flex items-center gap-3">
                  {aspetto.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- immagine caricata
                    <img src={aspetto.logo} alt="" aria-hidden className="size-12 rounded-input object-cover" />
                  ) : (
                    <span className="flex size-12 items-center justify-center rounded-input border border-dashed border-line-strong text-ink-subtle">
                      <Upload size={17} aria-hidden />
                    </span>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <label className={cn(
                      'flex h-8 cursor-pointer items-center justify-center rounded-pill bg-yellow-500 text-[12px] font-bold tracking-[0.04em] text-navy-900 uppercase transition-colors hover:bg-yellow-400',
                      caricando && 'pointer-events-none opacity-60',
                    )}>
                      {caricando ? 'Caricamento…' : 'Carica'}
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                        onChange={(e) => { const f = e.target.files?.[0]; e.target.value=''; if (f) void carica(f, 'logo'); }} />
                    </label>
                    <button type="button" onClick={() => set('logo', '')}
                      className="h-8 w-full rounded-pill border border-line-strong text-[12px] font-semibold text-ink-muted transition-colors hover:border-navy-900 hover:text-ink">
                      Rimuovi immagine
                    </button>
                  </div>
                </div>
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-[12.5px] text-ink">
                  <input type="checkbox" className="size-4 accent-indigo-500"
                    checked={aspetto.noLogo} onChange={(e) => set('noLogo', e.target.checked)} />
                  Nessun logo
                </label>
                {erroreFoto && <p className="mt-2 text-[12px] text-red-500">{erroreFoto}</p>}

                <CampoConColore etichetta="Intestazione" valore={aspetto.heading}
                  onTesto={(v) => set('heading', v)} colore={aspetto.headingColor || '#FFFFFF'}
                  onColore={(v) => set('headingColor', v)} />
                <CampoConColore etichetta="Testo della descrizione" valore={aspetto.description}
                  onTesto={(v) => set('description', v)} colore={aspetto.descriptionColor || '#FFFFFF'}
                  onColore={(v) => set('descriptionColor', v)} />

                <p className="mt-4 text-[12.5px] font-semibold text-ink">Sfondo</p>
                <div className="mt-1.5 flex flex-wrap gap-4">
                  {(['solid', 'gradient', 'image'] as const).map((t) => (
                    <label key={t} className="flex cursor-pointer items-center gap-1.5 text-[12.5px]">
                      <input type="radio" name={`${uid}-bg`} className="size-4 accent-indigo-500"
                        checked={aspetto.bgType === t} onChange={() => set('bgType', t)} />
                      {t === 'solid' ? 'Colore pieno' : t === 'gradient' ? 'Gradiente' : 'Immagine'}
                    </label>
                  ))}
                </div>
                {aspetto.bgType !== 'image' ? (
                  <div className="mt-2 space-y-2">
                    <Colore valore={aspetto.bgColor} onChange={(v) => set('bgColor', v)} />
                    {aspetto.bgType === 'gradient' && (
                      <Colore valore={aspetto.bgColor2} onChange={(v) => set('bgColor2', v)} />
                    )}
                  </div>
                ) : (
                  <label className={cn('mt-2 block cursor-pointer rounded-input border border-dashed border-line-strong py-2 text-center text-[12px] font-semibold text-ink-muted', caricando && 'pointer-events-none opacity-60')}>
                    {aspetto.bgImage ? 'Cambia immagine di sfondo' : 'Carica un’immagine di sfondo'}
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                      onChange={(e) => { const f = e.target.files?.[0]; e.target.value=''; if (f) void carica(f, 'bgImage'); }} />
                  </label>
                )}
              </Riquadro>

              <Riquadro titolo="Temi">
                <ul className="grid grid-cols-4 gap-2">
                  {TEMI.map((t) => (
                    <li key={t.id}>
                      <button type="button" onClick={() => set('theme', t.id)} aria-pressed={aspetto.theme === t.id}
                        title={t.label}
                        className={cn('flex w-full flex-col items-center gap-1 rounded-input border p-2 transition-all',
                          aspetto.theme === t.id ? 'border-indigo-500 bg-indigo-100/40' : 'border-line hover:border-ink-subtle')}>
                        <MiniTema id={t.id} />
                        <span className="text-[10.5px] font-semibold text-ink-muted">{t.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>

                <p className="mt-4 text-[12.5px] font-semibold text-ink">Widget</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Pillola icona={<Video size={14} />} onClick={() => setWidget('video')} attivo={Boolean(aspetto.videoUrl)}>Incorpora il video</Pillola>
                  <Pillola icona={<Tags size={14} />} onClick={() => setWidget('meta')} attivo={Boolean(testo('metaTitle'))}>Tag meta</Pillola>
                  <Pillola icona={<Clock size={14} />} onClick={() => setWidget('orari')} attivo={aspetto.hoursEnabled ?? false}>Orari del negozio</Pillola>
                </div>
              </Riquadro>
            </div>
          </div>
        )}

        {passo > 0 && (
          <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] lg:divide-x lg:divide-y-0">
            <div className="p-5 md:p-6">
              {passo === 1 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">Personalizza il tuo QR Code</h2>
                  <div className="mt-6">
                    <QrCustomizer design={builder.design} onChange={builder.updateDesign} layout="tabs" title={null} />
                  </div>
                  <Navigazione indietro={() => setPasso(0)} avanti={() => setPasso(2)} etichetta="Vai al download" />
                </>
              )}
              {passo === 2 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">Scarica il tuo QR Code</h2>
                  <fieldset className="mt-5 flex flex-wrap items-center gap-4">
                    <legend className="sr-only">Formato</legend>
                    {FORMATI.map((f) => (
                      <label key={f} className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-ink uppercase">
                        <input type="radio" name={`${uid}-fmt`} checked={formato === f}
                          onChange={() => setFormato(f)} className="size-4 accent-indigo-500" />
                        {f}
                      </label>
                    ))}
                  </fieldset>
                  <Button variant="dark" size="md" rounded="input" className="mt-5"
                    loading={builder.downloading === formato}
                    iconLeft={<Download size={15} />} onClick={() => (isGuest || builder.result?.persisted === false ? setScaricaUpsellOpen(true) : void builder.download(formato))}>
                    Scarica QR Code
                  </Button>
                  <p role="status" className="mt-2 min-h-4 text-[12px] text-green-500">
                    {builder.lastDownload && `File pronto: ${builder.lastDownload}`}
                  </p>
                  <Navigazione indietro={() => setPasso(1)} />
                </>
              )}
            </div>
            <div className="border-t border-line p-5 lg:border-t-0 md:p-6">
              <div className="lg:sticky lg:top-24">
                <h2 className="text-center text-[15px] font-bold tracking-[0.02em] text-ink uppercase">Anteprima</h2>
                <div className="mt-6 flex justify-center">
                  <QrPreview payload={builder.result?.content ?? builder.livePayload}
                    design={builder.design} size={200} loading={builder.status === 'loading'} />
                </div>
              </div>
            </div>
          </div>
        )}

        {passo === 0 && (
          <div className="border-t border-line px-5 py-4 md:px-6">
            {builder.status === 'error' && builder.error && (
              <Alert tone="error" className="mb-4">{builder.error}</Alert>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md" loading={builder.status === 'loading'}
                onClick={() => void generaEAvanza()} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>
                Genera un QR Code dinamico
              </Button>
              {builder.status === 'success' ? (
                <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-green-500">
                  <Check size={15} strokeWidth={3} /> QR Code generato
                </span>
              ) : (
                <p className="flex items-start gap-1.5 text-[12.5px] leading-snug text-ink-muted">
                  <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                  Per la pagina-link usiamo solo QR dinamici: così puoi cambiare i link dopo la stampa.
                </p>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* ------------------------------- widget ------------------------------ */}
      <Modal open={widget === 'video'} onClose={() => setWidget(null)} title="Incorpora un video" size="sm"
        footer={<Button variant="primary" size="md" onClick={() => setWidget(null)}>Salva</Button>}>
        <Input label="Indirizzo del video" type="url" placeholder="https://youtube.com/watch?v=…"
          value={testo('videoUrl')} onChange={(e) => set('videoUrl', e.target.value)} />
        <button type="button" onClick={() => set('videoUrl', '')}
          className="mt-3 flex items-center gap-1.5 text-[12.5px] font-semibold text-red-500">
          <Trash2 size={14} aria-hidden /> Elimina video
        </button>
      </Modal>

      <Modal open={widget === 'meta'} onClose={() => setWidget(null)} title="Tag meta personalizzati" size="sm"
        footer={<Button variant="primary" size="md" onClick={() => setWidget(null)}>Salva</Button>}>
        <div className="space-y-4">
          <Input label="Titolo" value={testo('metaTitle')} onChange={(e) => set('metaTitle', e.target.value)} />
          <Input label="Descrizione" value={testo('metaDescription')} onChange={(e) => set('metaDescription', e.target.value)} />
          <p className="text-[12px] text-ink-subtle">
            Sono il titolo e la descrizione che compaiono condividendo il link.
          </p>
        </div>
      </Modal>

      <Modal open={widget === 'orari'} onClose={() => setWidget(null)} title="Orari del negozio" size="sm"
        footer={<Button variant="primary" size="md" onClick={() => setWidget(null)}>Salva</Button>}>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
          <input type="checkbox" className="size-4 accent-indigo-500"
            checked={aspetto.hoursEnabled ?? false} onChange={(e) => set('hoursEnabled', e.target.checked)} />
          Mostra gli orari sulla pagina
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input label="Aperto da" type="time" value={testo('hoursFrom')} onChange={(e) => set('hoursFrom', e.target.value)} />
          <Input label="Aperto fino a" type="time" value={testo('hoursTo')} onChange={(e) => set('hoursTo', e.target.value)} />
        </div>
      </Modal>
      <SalvaDashboardUpsell motivo="scarica" open={scaricaUpsellOpen} onClose={() => setScaricaUpsellOpen(false)} />
    </>
  );
}

/* ------------------------------------------------------------- pezzi -- */

function Riquadro({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-canvas/40 p-4">
      <p className="mb-3 text-[12px] font-bold tracking-[0.04em] text-ink uppercase">{titolo}</p>
      {children}
    </div>
  );
}

function BadgeRete({ id, size = 20 }: { id: string; size?: number }) {
  const r = RETE_DI.get(id);
  if (r?.logo) {
    // eslint-disable-next-line @next/next/no-img-element -- data URI
    return <img src={r.logo} alt="" aria-hidden style={{ width: size, height: size, borderRadius: 5 }} />;
  }
  if (id === 'linkedin') {
    return (
      <span aria-hidden className="flex items-center justify-center bg-[#0A66C2] text-white"
        style={{ width: size, height: size, borderRadius: 5 }}>
        <Linkedin size={size * 0.66} strokeWidth={2.2} />
      </span>
    );
  }
  return (
    <span aria-hidden className="flex items-center justify-center bg-navy-900 text-white"
      style={{ width: size, height: size, borderRadius: 5 }}>
      <Link2 size={size * 0.62} />
    </span>
  );
}

function Colore({ valore, onChange }: { valore: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2.5 rounded-input border border-line-strong bg-white px-3 py-2">
      <label className="size-6 shrink-0 cursor-pointer rounded-[4px] border border-line-strong" style={{ background: valore }}>
        <input type="color" value={valore} onChange={(e) => onChange(e.target.value)} className="sr-only" />
      </label>
      <input type="text" value={valore} onChange={(e) => onChange(e.target.value)} spellCheck={false}
        aria-label="Colore in esadecimale"
        className="w-full min-w-0 border-0 bg-transparent text-[12.5px] font-medium text-ink outline-none" />
    </div>
  );
}

function CampoConColore({
  etichetta, valore, onTesto, colore, onColore,
}: { etichetta: string; valore: string; onTesto: (v: string) => void; colore: string; onColore: (v: string) => void }) {
  return (
    <div className="mt-4">
      <p className="mb-1.5 text-[12.5px] font-semibold text-ink">{etichetta}</p>
      <div className="flex items-center gap-2">
        <input type="text" value={valore} onChange={(e) => onTesto(e.target.value)} aria-label={etichetta}
          className="h-10 min-w-0 flex-1 rounded-input border border-line-strong px-3 text-[12.5px] outline-none focus:border-indigo-500" />
        <label className="size-8 shrink-0 cursor-pointer rounded-pill border border-line-strong" style={{ background: colore }}
          title={`Colore · ${etichetta}`}>
          <input type="color" value={colore} onChange={(e) => onColore(e.target.value)} className="sr-only" />
        </label>
      </div>
    </div>
  );
}

function Pillola({ icona, children, onClick, attivo }: { icona: React.ReactNode; children: React.ReactNode; onClick: () => void; attivo: boolean }) {
  return (
    <button type="button" onClick={onClick}
      className={cn('flex items-center gap-1.5 rounded-input border px-3 py-1.5 text-[12px] font-semibold transition-colors',
        attivo ? 'border-indigo-500 bg-indigo-100/50 text-indigo-500' : 'border-line bg-white text-ink-muted hover:text-ink')}>
      {icona}{children}
    </button>
  );
}

/** Miniatura della disposizione dei pulsanti. */
function MiniTema({ id }: { id: AspettoPagina['theme'] }) {
  const barra = (extra?: string) => <span className={cn('block h-1.5 rounded-full bg-ink-subtle/60', extra)} />;
  if (id === 'griglia') {
    return (
      <span className="grid w-full grid-cols-2 gap-1">
        {[0,1,2,3].map((i) => <span key={i} className="h-3 rounded-[3px] bg-ink-subtle/60" />)}
      </span>
    );
  }
  return (
    <span className="block w-full space-y-1">
      {[0,1,2].map((i) => (
        <span key={i} className={cn('block rounded-full', id === 'contorno' ? 'h-1.5 border border-ink-subtle/60' : id === 'compatto' ? 'h-1' : 'h-1.5 bg-ink-subtle/60')}>
          {id === 'compatto' ? barra() : null}
        </span>
      ))}
    </span>
  );
}

function Navigazione({ indietro, avanti, etichetta = 'Avanti' }: { indietro: () => void; avanti?: () => void; etichetta?: string }) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button variant="outline" size="md" rounded="input" uppercase={false} onClick={indietro}
        iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}>Indietro</Button>
      {avanti && (
        <Button variant="primary" size="md" onClick={avanti} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>
          {etichetta}
        </Button>
      )}
    </div>
  );
}
