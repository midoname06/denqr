'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Clock, Download,
  Info, Link2, Linkedin, Tags, Trash2, Upload, Video,
} from 'lucide-react';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useScorriAlPasso } from '@/hooks/useScorriAlPasso';
import { useSession } from '@/hooks/useSession';
import { SalvaDashboardUpsell } from './SalvaDashboardUpsell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { Stepper } from '@/components/ui/Stepper';
import { QrPreview } from './QrPreview';
import { QrCustomizer } from './QrCustomizer';
import { CampoTelefono } from './CampoTelefono';
import { LinkPagePreview, type AspettoPagina, type VoceLink } from './LinkPagePreview';
import { MODELLI_LINK, fotoModello, type ModelloLink } from './modelliLink';
import { RETI, RETE_DI } from './linkNetworks';
import { uploadImmagine } from '@/services/filesService';
import { friendlyError } from '@/lib/api';
import type { DownloadFormat } from '@/services/qrService';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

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
  const tr = useT();
  const builder = useQrBuilder(type);
  const { status: sessionStatus } = useSession({ redirect: false });
  const isGuest = sessionStatus === 'unauthenticated';
  const [scaricaUpsellOpen, setScaricaUpsellOpen] = useState(false);
  const uid = useId();
  const [passo, setPasso] = useState(0);
  const inizioRef = useRef<HTMLDivElement>(null);
  useScorriAlPasso(passo, inizioRef);
  const [formato, setFormato] = useState<DownloadFormat>('png');
  const [scheda, setScheda] = useState<'link' | 'aspetto'>('link');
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

  /* Titolo di partenza: il campo è obbligatorio ma quasi nessuno lo cerca
     prima di generare. Si cambia nella scheda Aspetto. */
  useEffect(() => {
    if (!testo('title') && !testo('heading')) set('title', tr('I miei link'));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo all'avvio
  }, []);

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

  /* Applicare un modello cambia solo l'aspetto: sfondo, colori dei testi e
     stile dei pulsanti. Link, titolo e foto profilo non si toccano. */
  const applicaModello = (m: ModelloLink) => {
    set('bgType', 'image');
    set('bgImage', fotoModello(m, window.location.origin));
    set('headingColor', m.headingColor);
    set('descriptionColor', m.descriptionColor);
    set('theme', m.theme);
  };
  const modelloAttivo = MODELLI_LINK.find((m) => aspetto.bgType === 'image' && aspetto.bgImage?.endsWith(`/multilink/modelli/${m.foto}.webp`))?.id;

  const aggiungiRete = (id: string) => {
    const r = RETE_DI.get(id);
    if (!r) return;
    const voce: VoceLink = {
      id: `${id}-${Date.now().toString(36)}`,
      /* Testo del pulsante nella lingua della pagina: "Follow us on Instagram". */
      label: tr(r.etichetta),
      url: '',
      network: id,
      color: r.colore,
    };
    setLinks([...links, voce]);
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
    /* Il titolo è obbligatorio e sta nella scheda Aspetto: se manca, la si
       apre così il campo segnalato è sotto gli occhi. */
    if (!aspetto.heading.trim()) setScheda('aspetto');
    const qr = await builder.generate();
    if (qr) setPasso(1);
  };

  return (
    <>
      <Card padding="none" radius="card" className="overflow-hidden">
        <div ref={inizioRef} className="border-b border-line px-5 py-4 md:px-6">
          <Stepper steps={PASSI} current={passo} onStepClick={setPasso} />
        </div>

        {passo === 0 && (
          <div className="grid grid-cols-1 gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
            {/* --------------------------- editor a schede --------------------------- */}
            <div className="min-w-0">
              <div role="tablist" aria-label={tr("Sezioni della pagina")} className="inline-flex rounded-pill border border-line bg-canvas-soft p-1">
                {([
                  { id: 'link', label: 'Link', n: links.length },
                  { id: 'aspetto', label: 'Aspetto', n: 0 },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={scheda === t.id}
                    onClick={() => setScheda(t.id)}
                    className={cn(
                      'flex min-h-10 items-center gap-2 rounded-pill px-5 text-body font-semibold transition-colors',
                      scheda === t.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface',
                    )}
                  >
                    {tr(t.label)}
                    {t.n > 0 && (
                      <span className={cn('min-w-5 rounded-pill px-1.5 text-center text-label font-bold', scheda === t.id ? 'bg-yellow-500 text-ink' : 'bg-surface text-ink')}>{t.n}</span>
                    )}
                  </button>
                ))}
              </div>

              {scheda === 'link' && (
                <div className="mt-6">
                  <h2 className="text-body-lg font-bold text-ink">{tr("Aggiungi un link")}</h2>
                  <p className="mt-1 text-body text-ink-muted">{tr("Scegli dove vuoi portare chi scansiona il codice.")}</p>
                  <ul className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 xl:grid-cols-11">
                    {RETI.map((r) => (
                      <li key={r.id}>
                        <button
                          type="button"
                          title={tr(r.label)}
                          aria-label={tr("Aggiungi {v}", { v: tr(r.label) })}
                          onClick={() => aggiungiRete(r.id)}
                          className="flex aspect-square w-full items-center justify-center rounded-[14px] border border-line bg-surface transition-all hover:-translate-y-0.5 hover:border-ink hover:shadow-card"
                        >
                          <BadgeRete id={r.id} size={24} />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 border-t border-line pt-6">
                    <h2 className="text-body-lg font-bold text-ink">{tr("I tuoi link")}</h2>
                    {links.length === 0 ? (
                      <p className="mt-3 rounded-[18px] border border-dashed border-ink/25 p-6 text-center text-body text-ink-muted">
                        {tr("Nessun link ancora. Scegli una rete qui sopra: comparirà subito nell’anteprima.")}
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {links.map((l, i) => {
                          const rete = RETE_DI.get(l.network ?? '');
                          return (
                            <li key={l.id} className="rounded-[18px] border border-line bg-surface p-3.5">
                              <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-canvas-soft">
                                  <BadgeRete id={l.network ?? ''} size={22} />
                                </span>
                                <span className="min-w-0 flex-1 truncate text-body font-semibold text-ink">{tr(rete?.label) ?? tr("Link")}</span>
                                <label
                                  className="size-8 shrink-0 cursor-pointer rounded-pill border border-ink/20"
                                  style={{ background: l.color || rete?.colore }}
                                  title={tr("Colore del pulsante")}
                                >
                                  <span className="sr-only">{tr("Colore del pulsante")}</span>
                                  <input type="color" className="sr-only" value={l.color || rete?.colore || '#0C1B29'} onChange={(e) => aggiornaLink(l.id, { color: e.target.value })} />
                                </label>
                                <div className="flex shrink-0">
                                  <IconaAzione etichetta={tr("Sposta su")} disabled={i === 0} onClick={() => spostaLink(l.id, -1)}><ChevronUp size={17} /></IconaAzione>
                                  <IconaAzione etichetta={tr("Sposta giù")} disabled={i === links.length - 1} onClick={() => spostaLink(l.id, 1)}><ChevronDown size={17} /></IconaAzione>
                                  <IconaAzione etichetta={tr("Rimuovi")} onClick={() => setLinks(links.filter((x) => x.id !== l.id))} pericolo><Trash2 size={16} /></IconaAzione>
                                </div>
                              </div>
                              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Input label={tr("Testo del pulsante")} value={l.label} onChange={(e) => aggiornaLink(l.id, { label: e.target.value })} maxLength={60} />
                                {l.network === 'whatsapp' && /^$|^https:\/\/wa\.me\/\d+$/.test(l.url.trim()) ? (
                                  /* WhatsApp: si scrive il numero con la bandiera e il link wa.me si costruisce da solo. */
                                  <CampoTelefono
                                    label={tr("Numero WhatsApp")}
                                    placeholder="333 123 4567"
                                    value={l.url ? `+${l.url.trim().replace(/\D/g, '')}` : ''}
                                    onChange={(v) => aggiornaLink(l.id, { url: v.replace(/\D/g, '') ? `https://wa.me/${v.replace(/\D/g, '')}` : '' })}
                                  />
                                ) : (
                                  <Input
                                    label={tr("Indirizzo")}
                                    type="url"
                                    value={l.url}
                                    onChange={(e) => aggiornaLink(l.id, { url: e.target.value })}
                                    placeholder={tr(rete?.placeholder) ?? tr("https://…")}
                                  />
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {scheda === 'aspetto' && (
                <div className="mt-6 space-y-8">
                  <Sezione titolo={tr("Modelli")}>
                    <p className="mb-3 text-label text-ink-muted">{tr("Applica sfondo, colori e stile dei pulsanti in un colpo. I tuoi link e il titolo restano uguali.")}</p>
                    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                      {MODELLI_LINK.map((m) => (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => applicaModello(m)}
                            aria-pressed={modelloAttivo === m.id}
                            aria-label={tr("Modello {v}", { v: tr(m.nome) })}
                            className={cn(
                              'group block w-full text-center',
                            )}
                          >
                            <MiniModello m={m} attivo={modelloAttivo === m.id} />
                            <span className="mt-1.5 block text-label font-semibold text-ink">{tr(m.nome)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Sezione>

                  <Sezione titolo={tr("Profilo")}>
                    <div className="flex items-center gap-4">
                      {aspetto.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- immagine caricata
                        <img src={aspetto.logo} alt="" aria-hidden className="size-16 shrink-0 rounded-pill object-cover" />
                      ) : (
                        <span className="flex size-16 shrink-0 items-center justify-center rounded-pill border border-dashed border-ink/30 bg-canvas-soft text-ink-muted">
                          <Upload size={20} aria-hidden />
                        </span>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <label className={cn(
                          'flex h-10 cursor-pointer items-center rounded-pill border border-ink bg-surface px-4 text-body font-semibold text-ink transition-colors hover:bg-canvas-soft',
                          caricando && 'pointer-events-none opacity-60',
                        )}>
                          {caricando ? tr("Caricamento…") : aspetto.logo ? tr("Cambia foto") : tr("Carica una foto")}
                          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void carica(f, 'logo'); }} />
                        </label>
                        {aspetto.logo && (
                          <button type="button" onClick={() => set('logo', '')} className="h-10 rounded-pill px-3 text-body font-semibold text-ink-muted hover:text-red-500">
                            {tr("Rimuovi")}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-label text-ink-muted">{tr("Quadrata, almeno 300×300 px.")}</p>
                    {erroreFoto && <p className="mt-2 text-label text-red-500">{tr(erroreFoto)}</p>}
                    <div className="mt-4">
                      <Toggle checked={!aspetto.noLogo} onChange={(v) => set('noLogo', !v)} label={tr("Mostra la foto sulla pagina")} />
                    </div>
                    <div className="mt-5 grid gap-4">
                      <Input label={tr("Titolo")} required value={aspetto.heading} onChange={(e) => { set('title', e.target.value); set('heading', ''); }} maxLength={80} placeholder={tr("Il nome della tua attività")} />
                      <Input label={tr("Descrizione")} value={aspetto.description} onChange={(e) => set('description', e.target.value)} maxLength={200} placeholder={tr("Una riga per raccontarti")} />
                    </div>
                  </Sezione>

                  <Sezione titolo={tr("Sfondo")}>
                    <Segmento
                      valore={aspetto.bgType}
                      opzioni={[{ id: 'solid', label: 'Colore' }, { id: 'gradient', label: 'Gradiente' }, { id: 'image', label: 'Immagine' }]}
                      onChange={(v) => set('bgType', v)}
                    />
                    {aspetto.bgType !== 'image' ? (
                      <div className="mt-4 space-y-3">
                        <Campioni valore={aspetto.bgColor} onChange={(v) => set('bgColor', v)} />
                        {aspetto.bgType === 'gradient' && (
                          <>
                            <p className="text-label font-semibold text-ink-muted">{tr("Sfuma verso")}</p>
                            <Campioni valore={aspetto.bgColor2} onChange={(v) => set('bgColor2', v)} />
                          </>
                        )}
                      </div>
                    ) : (
                      <label className={cn('mt-4 flex h-12 cursor-pointer items-center justify-center rounded-[14px] border border-dashed border-ink/30 text-body font-semibold text-ink-muted transition-colors hover:border-ink hover:text-ink', caricando && 'pointer-events-none opacity-60')}>
                        {aspetto.bgImage ? tr("Cambia immagine di sfondo") : tr("Carica un’immagine di sfondo")}
                        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void carica(f, 'bgImage'); }} />
                      </label>
                    )}
                  </Sezione>

                  <Sezione titolo={tr("Stile dei pulsanti")}>
                    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {TEMI.map((t) => (
                        <li key={t.id}>
                          <button
                            type="button"
                            onClick={() => set('theme', t.id)}
                            aria-pressed={aspetto.theme === t.id}
                            className={cn(
                              'flex w-full flex-col items-center gap-2 rounded-[16px] border bg-surface p-3 transition-all',
                              aspetto.theme === t.id ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-line hover:border-ink',
                            )}
                          >
                            <MiniTema id={t.id} />
                            <span className="text-label font-semibold text-ink">{tr(t.label)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Sezione>

                  <details className="group rounded-[18px] border border-line">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      {tr("Altre opzioni")}
                      <ChevronDown size={18} className="text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="space-y-6 border-t border-line p-4">
                      <div>
                        <p className="mb-2 text-body font-semibold text-ink">{tr("Colore dei testi")}</p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Colore etichetta={tr("Titolo")} valore={aspetto.headingColor || '#FFFFFF'} onChange={(v) => set('headingColor', v)} />
                          <Colore etichetta={tr("Descrizione")} valore={aspetto.descriptionColor || '#FFFFFF'} onChange={(v) => set('descriptionColor', v)} />
                        </div>
                      </div>
                      <div>
                        <p className="mb-2 text-body font-semibold text-ink">{tr("Aggiunte alla pagina")}</p>
                        <div className="flex flex-wrap gap-2">
                          <Pillola icona={<Video size={15} />} onClick={() => setWidget('video')} attivo={Boolean(aspetto.videoUrl)}>{tr("Video")}</Pillola>
                          <Pillola icona={<Clock size={15} />} onClick={() => setWidget('orari')} attivo={aspetto.hoursEnabled ?? false}>{tr("Orari di apertura")}</Pillola>
                          <Pillola icona={<Tags size={15} />} onClick={() => setWidget('meta')} attivo={Boolean(testo('metaTitle'))}>{tr("Titolo per le chat")}</Pillola>
                        </div>
                      </div>
                    </div>
                  </details>
                </div>
              )}
            </div>

            {/* ------------------------ anteprima del telefono ------------------------ */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <LinkPagePreview aspetto={aspetto} links={links} />
              <p className="mt-3 text-center text-label text-ink-muted">{tr("Così si apre scansionando il codice.")}</p>
            </div>
          </div>
        )}

        {passo > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:divide-x lg:divide-y-0">
            <div className="p-5 md:p-6">
              {passo === 1 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">{tr("Personalizza il tuo QR Code")}</h2>
                  <div className="mt-6">
                    <QrCustomizer design={builder.design} onChange={builder.updateDesign} layout="tabs" title={null} />
                  </div>
                  <Navigazione indietro={() => setPasso(0)} avanti={() => setPasso(2)} etichetta={tr("Vai al download")} />
                </>
              )}
              {passo === 2 && (
                <>
                  <h2 className="text-[17px] font-bold text-ink">{tr("Scarica il tuo QR Code")}</h2>
                  <fieldset className="mt-5 flex flex-wrap items-center gap-4">
                    <legend className="sr-only">{tr("Formato")}</legend>
                    {FORMATI.map((f) => (
                      <label key={f} className="flex cursor-pointer items-center gap-1.5 text-label font-semibold text-ink uppercase">
                        <input type="radio" name={`${uid}-fmt`} checked={formato === f}
                          onChange={() => setFormato(f)} className="size-4 accent-indigo-500" />
                        {tr(f)}
                      </label>
                    ))}
                  </fieldset>
                  <Button variant="dark" size="md" rounded="input" className="mt-5"
                    loading={builder.downloading === formato}
                    iconLeft={<Download size={15} />} onClick={() => (isGuest ? setScaricaUpsellOpen(true) : void builder.download(formato, 1024, true))}>
                    {tr("Scarica QR Code")}
                  </Button>
                  <p role="status" className="mt-2 min-h-4 text-label text-green-500">
                    {builder.lastDownload && tr('File pronto: {file}', { file: builder.lastDownload })}
                  </p>
                  <Navigazione indietro={() => setPasso(1)} />
                </>
              )}
            </div>
            <div className="border-t border-line p-5 lg:border-t-0 md:p-6">
              <div className="lg:sticky lg:top-24">
                <h2 className="text-center text-body-lg font-bold tracking-[0.02em] text-ink uppercase">{tr("Anteprima")}</h2>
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
                {tr("Genera un QR Code dinamico")}
              </Button>
              {builder.status === 'success' ? (
                <span className="flex items-center gap-1.5 text-label font-semibold text-green-500">
                  <Check size={15} strokeWidth={3} />{' '}{tr("QR Code generato")}
                </span>
              ) : (
                <p className="flex items-start gap-1.5 text-label leading-snug text-ink-muted">
                  <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                  {tr("Per la pagina-link usiamo solo QR dinamici: così puoi cambiare i link dopo la stampa.")}
                </p>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* ------------------------------- widget ------------------------------ */}
      <Modal open={widget === 'video'} onClose={() => setWidget(null)} title={tr("Incorpora un video")} size="sm"
        footer={<Button variant="primary" size="md" onClick={() => setWidget(null)}>{tr("Salva")}</Button>}>
        <Input label={tr("Indirizzo del video")} type="url" placeholder={tr("https://youtube.com/watch?v=…")}
          value={testo('videoUrl')} onChange={(e) => set('videoUrl', e.target.value)} />
        <button type="button" onClick={() => set('videoUrl', '')}
          className="mt-3 flex items-center gap-1.5 text-label font-semibold text-red-500">
          <Trash2 size={14} aria-hidden />{' '}{tr("Elimina video")}
        </button>
      </Modal>

      <Modal open={widget === 'meta'} onClose={() => setWidget(null)} title={tr("Tag meta personalizzati")} size="sm"
        footer={<Button variant="primary" size="md" onClick={() => setWidget(null)}>{tr("Salva")}</Button>}>
        <div className="space-y-4">
          <Input label={tr("Titolo")} value={testo('metaTitle')} onChange={(e) => set('metaTitle', e.target.value)} />
          <Input label={tr("Descrizione")} value={testo('metaDescription')} onChange={(e) => set('metaDescription', e.target.value)} />
          <p className="text-label text-ink-subtle">
            {tr("Sono il titolo e la descrizione che compaiono condividendo il link.")}
          </p>
        </div>
      </Modal>

      <Modal open={widget === 'orari'} onClose={() => setWidget(null)} title={tr("Orari del negozio")} size="sm"
        footer={<Button variant="primary" size="md" onClick={() => setWidget(null)}>{tr("Salva")}</Button>}>
        <label className="flex cursor-pointer items-center gap-2 text-body text-ink">
          <input type="checkbox" className="size-4 accent-indigo-500"
            checked={aspetto.hoursEnabled ?? false} onChange={(e) => set('hoursEnabled', e.target.checked)} />
          {tr("Mostra gli orari sulla pagina")}
        </label>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={tr("Aperto da")} type="time" value={testo('hoursFrom')} onChange={(e) => set('hoursFrom', e.target.value)} />
          <Input label={tr("Aperto fino a")} type="time" value={testo('hoursTo')} onChange={(e) => set('hoursTo', e.target.value)} />
        </div>
      </Modal>
      <SalvaDashboardUpsell motivo="scarica" open={scaricaUpsellOpen} onClose={() => setScaricaUpsellOpen(false)} />
    </>
  );
}

/* ------------------------------------------------------------- pezzi -- */

function Sezione({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  const tr = useT();
  return (
    <section>
      <h2 className="mb-3 text-body-lg font-bold text-ink">{tr(titolo)}</h2>
      {children}
    </section>
  );
}

function Segmento({ valore, opzioni, onChange }: { valore: string; opzioni: { id: string; label: string }[]; onChange: (v: string) => void }) {
  const tr = useT();
  return (
    <div role="radiogroup" className="inline-flex rounded-pill border border-line bg-canvas-soft p-1">
      {opzioni.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={valore === o.id} onClick={() => onChange(o.id)}
          className={cn('min-h-9 rounded-pill px-4 text-body font-semibold transition-colors', valore === o.id ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}>
          {tr(o.label)}
        </button>
      ))}
    </div>
  );
}

function IconaAzione({ etichetta, onClick, disabled, pericolo, children }: {
  etichetta: string; onClick: () => void; disabled?: boolean; pericolo?: boolean; children: React.ReactNode;
}) {
  const tr = useT();
  return (
    <button type="button" aria-label={tr(etichetta)} title={tr(etichetta)} onClick={onClick} disabled={disabled}
      className={cn('flex size-9 items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-canvas-soft disabled:pointer-events-none disabled:opacity-30', pericolo ? 'hover:text-red-500' : 'hover:text-ink')}>
      {children}
    </button>
  );
}

const SFONDI = ['#0C1B29', '#0E0F0C', '#163300', '#9FE870', '#E8EBE6', '#FFFFFF'];

/** Colori pronti più il selettore libero: la scelta comune è un clic. */
function Campioni({ valore, onChange }: { valore: string; onChange: (v: string) => void }) {
  const tr = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {SFONDI.map((c) => (
        <button key={c} type="button" onClick={() => onChange(c)} aria-label={tr("Colore {v}", { v: c })} aria-pressed={valore.toUpperCase() === c}
          className={cn('size-9 rounded-pill border transition-transform hover:scale-105', valore.toUpperCase() === c ? 'border-ink ring-2 ring-yellow-500 ring-offset-2' : 'border-ink/20')}
          style={{ background: c }} />
      ))}
      <Colore valore={valore} onChange={onChange} compatto />
    </div>
  );
}

function Colore({ valore, onChange, etichetta, compatto }: { valore: string; onChange: (v: string) => void; etichetta?: string; compatto?: boolean }) {
  const tr = useT();
  return (
    <div className={cn('flex items-center gap-2.5 rounded-input border border-ink bg-surface px-2.5', compatto ? 'h-9' : 'h-11')}>
      <label className="size-6 shrink-0 cursor-pointer rounded-pill border border-ink/20" style={{ background: valore }}>
        <span className="sr-only">{etichetta ? tr("Colore {v}", { v: tr(etichetta) }) : tr("Scegli un colore")}</span>
        <input type="color" value={valore} onChange={(e) => onChange(e.target.value.toUpperCase())} className="sr-only" />
      </label>
      {etichetta && <span className="text-body text-ink-muted">{tr(etichetta)}</span>}
      <input type="text" value={valore} onChange={(e) => onChange(e.target.value)} spellCheck={false} maxLength={7}
        aria-label={etichetta ? tr("{v}, esadecimale", { v: tr(etichetta) }) : tr("Colore in esadecimale")}
        className={cn('min-w-0 border-0 bg-transparent font-mono text-label font-semibold text-ink uppercase outline-none', compatto ? 'w-[70px]' : 'w-full')} />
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

function Pillola({ icona, children, onClick, attivo }: { icona: React.ReactNode; children: React.ReactNode; onClick: () => void; attivo: boolean }) {
  const tr = useT();
  return (
    <button type="button" onClick={onClick} aria-pressed={attivo}
      className={cn('flex min-h-10 items-center gap-2 rounded-pill border px-4 text-body font-semibold transition-colors',
        attivo ? 'border-ink bg-ink text-white' : 'border-ink/20 bg-surface text-ink hover:border-ink')}>
      {tr(icona)}{children}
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
  const tr = useT();
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button variant="outline" size="md" rounded="input" uppercase={false} onClick={indietro}
        iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}>{tr("Indietro")}</Button>
      {avanti && (
        <Button variant="primary" size="md" onClick={avanti} iconRight={<ArrowRight size={15} strokeWidth={2.5} />}>
          {tr(etichetta)}
        </Button>
      )}
    </div>
  );
}

/** Miniatura di un modello: lo sfondo vero con titolo e tre pulsanti nei suoi colori. */
function MiniModello({ m, attivo }: { m: ModelloLink; attivo: boolean }) {
  const griglia = m.theme === 'griglia';
  const contorno = m.theme === 'contorno';
  const pill = (i: number) => (
    <span
      key={i}
      className={cn('block rounded-full', griglia ? 'h-3.5' : m.theme === 'compatto' ? 'h-2' : 'h-3')}
      style={{
        background: contorno || griglia ? 'rgba(255,255,255,.94)' : m.pulsante,
        border: contorno ? `1.5px solid ${m.pulsanteTesto}` : undefined,
      }}
    />
  );
  return (
    <span
      className={cn(
        'relative block aspect-[9/16] w-full overflow-hidden rounded-[14px] border-2 bg-cover bg-center shadow-card transition-all group-hover:-translate-y-0.5',
        attivo ? 'border-ink ring-2 ring-yellow-500 ring-offset-1' : 'border-transparent group-hover:border-ink/40',
      )}
      style={{ backgroundImage: `url(/multilink/modelli/${m.foto}.webp)` }}
    >
      <span className="absolute inset-x-0 top-[12%] flex flex-col items-center gap-1.5 px-2">
        <span className="block size-5 rounded-full bg-white/90" />
        <span className="block h-1.5 w-3/5 rounded-full" style={{ background: m.headingColor }} />
        <span className="block h-1 w-2/5 rounded-full opacity-70" style={{ background: m.descriptionColor }} />
      </span>
      <span className={cn('absolute inset-x-2 bottom-[10%] gap-1.5', griglia ? 'grid grid-cols-2' : 'flex flex-col')}>
        {(griglia ? [0, 1, 2, 3] : [0, 1, 2]).map(pill)}
      </span>
      {attivo && (
        <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-ink text-yellow-500">
          <Check size={12} strokeWidth={3} aria-hidden />
        </span>
      )}
    </span>
  );
}
