'use client';

import { useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  AtSign,
  Calendar,
  CheckSquare,
  ChevronDown,
  CircleDot,
  Clock,
  Copy,
  Eye,
  Hash,
  Heading,
  ImagePlus,
  ListChecks,
  MapPin,
  Monitor,
  Phone,
  Plus,
  Smartphone,
  Star,
  Trash2,
  Type,
  User,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { FORM_FIELD_INFO, FORM_KINDS_CON_OPZIONI, FORM_LIMITI, type DenqrFormData, type FormField, type FormFieldKind } from '@qrv/core';
import { useSession } from '@/hooks/useSession';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { Input, Textarea } from '@/components/ui/Field';
import { FunzionePremiumDialog, type FunzioneBloccata } from '@/components/qr/FunzionePremiumDialog';
import { PaginaOnline } from '@/components/denqr-page/PageBuilder';
import { uploadImmagine } from '@/services/filesService';
import { changeQrDestination } from '@/services/qrCodesService';
import { generateQr, type GeneratedQr } from '@/services/qrService';
import { DEFAULT_DESIGN, type QrDesign } from '@/types/qr';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { FormPreview } from './FormPreview';

const ICONA: Record<FormFieldKind, LucideIcon> = {
  nome: User,
  email: AtSign,
  telefono: Phone,
  indirizzo: MapPin,
  testo: Type,
  paragrafo: AlignLeft,
  numero: Hash,
  data: Calendar,
  ora: Clock,
  scelta: CircleDot,
  multipla: CheckSquare,
  tendina: ListChecks,
  stelle: Star,
  sezione: Heading,
};

const GRUPPI: { titolo: string; tipi: FormFieldKind[] }[] = [
  { titolo: 'Contatto', tipi: ['nome', 'email', 'telefono', 'indirizzo'] },
  { titolo: 'Risposte', tipi: ['testo', 'paragrafo', 'numero', 'data', 'ora'] },
  { titolo: 'Scelte', tipi: ['scelta', 'multipla', 'tendina', 'stelle'] },
  { titolo: 'Struttura', tipi: ['sezione'] },
];

const ACCENTI = ['#163300', '#0E0F0C', '#1F4FD8', '#B4235A', '#C2410C', '#0F766E', '#6D28D9'];
const SFONDI = ['#E8EBE6', '#FFFFFF', '#F4F1EA', '#EAF2FB', '#FBEFF3', '#163300', '#0E0F0C'];

const nuovoId = () => `c${Math.random().toString(36).slice(2, 8)}`;

function campoNuovo(kind: FormFieldKind): FormField {
  const info = FORM_FIELD_INFO[kind];
  return {
    id: nuovoId(),
    kind,
    label: info.etichetta,
    required: false,
    options: FORM_KINDS_CON_OPZIONI.includes(kind) ? ['Opzione 1', 'Opzione 2'] : [],
  };
}

export const MODULO_INIZIALE: DenqrFormData = {
  title: 'Il mio modulo',
  description: 'Compila i campi e premi Invia: ci vuole un minuto.',
  fields: [
    { id: 'nome', kind: 'nome', label: 'Nome e cognome', required: true, options: [] },
    { id: 'email', kind: 'email', label: 'Email', required: true, options: [] },
    { id: 'messaggio', kind: 'paragrafo', label: 'Messaggio', required: false, options: [] },
  ],
  submitLabel: 'Invia',
  thanksTitle: 'Grazie!',
  thanksText: 'Abbiamo ricevuto le tue risposte.',
  accent: '#163300',
  bgColor: '#E8EBE6',
  logo: '',
};

type Scheda = 'domande' | 'aspetto' | 'invio';

/**
 * Editor del DenQr Form: domande, aspetto e messaggio dopo l'invio a
 * sinistra, anteprima del telefono a destra (stesso renderer della pagina
 * pubblica). "Pubblica" crea il QR dinamico; in modifica salva sul QR già
 * stampato.
 */
export function FormBuilder({
  qrId,
  datiSalvati,
  qrSalvato,
}: {
  qrId?: string;
  datiSalvati?: Partial<DenqrFormData>;
  qrSalvato?: GeneratedQr;
}) {
  const { me } = useSession({ redirect: false });
  const pianoConModulo = (me?.entitlements?.features as { denqr_form?: boolean } | undefined)?.denqr_form === true;
  const modifica = Boolean(qrId);

  const [dati, setDati] = useState<DenqrFormData>(() => ({ ...MODULO_INIZIALE, ...(datiSalvati ?? {}), fields: datiSalvati?.fields?.length ? datiSalvati.fields : MODULO_INIZIALE.fields }));
  const [scheda, setScheda] = useState<Scheda>('domande');
  const [aperto, setAperto] = useState<string | null>(null);
  const [aggiungi, setAggiungi] = useState(false);
  const [vista, setVista] = useState<'mobile' | 'desktop'>('mobile');
  const [anteprimaAperta, setAnteprimaAperta] = useState(false);
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const [salvataggio, setSalvataggio] = useState<'idle' | 'loading' | 'ok'>('idle');
  const [errore, setErrore] = useState<string | null>(null);
  const [pubblicato, setPubblicato] = useState<GeneratedQr | null>(qrSalvato ?? null);
  const [design, setDesign] = useState<QrDesign>(qrSalvato?.design ?? DEFAULT_DESIGN);
  const [caricaLogo, setCaricaLogo] = useState(false);
  const fileLogo = useRef<HTMLInputElement>(null);

  const set = <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => {
    setDati((d) => ({ ...d, [k]: v }));
    setSalvataggio('idle');
  };
  const setCampo = (id: string, patch: Partial<FormField>) =>
    set('fields', dati.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const sposta = (id: string, verso: -1 | 1) => {
    const i = dati.fields.findIndex((f) => f.id === id);
    const j = i + verso;
    if (i < 0 || j < 0 || j >= dati.fields.length) return;
    const lista = [...dati.fields];
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
    set('fields', lista);
  };
  const duplica = (id: string) => {
    const i = dati.fields.findIndex((f) => f.id === id);
    if (i < 0 || dati.fields.length >= FORM_LIMITI.campi) return;
    const copia = { ...dati.fields[i]!, id: nuovoId(), options: [...(dati.fields[i]!.options ?? [])] };
    const lista = [...dati.fields];
    lista.splice(i + 1, 0, copia);
    set('fields', lista);
    setAperto(copia.id);
  };
  const elimina = (id: string) => set('fields', dati.fields.filter((f) => f.id !== id));
  const aggiungiCampo = (kind: FormFieldKind) => {
    if (dati.fields.length >= FORM_LIMITI.campi) return;
    const c = campoNuovo(kind);
    set('fields', [...dati.fields, c]);
    setAperto(c.id);
    setAggiungi(false);
    requestAnimationFrame(() => document.getElementById(`campo-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };

  /* Pulizia prima dell'invio: niente opzioni vuote o doppie. */
  const payload = (): DenqrFormData => ({
    ...dati,
    fields: dati.fields.map((f) => ({
      ...f,
      label: f.label?.trim() || FORM_FIELD_INFO[f.kind].etichetta,
      options: FORM_KINDS_CON_OPZIONI.includes(f.kind) ? [...new Set((f.options ?? []).map((o) => o.trim()).filter(Boolean))] : [],
    })),
  });

  const problema = useMemo(() => {
    if (!dati.title.trim()) return { scheda: 'domande' as Scheda, campo: null, testo: 'Dai un titolo al modulo.' };
    if (!dati.fields.some((f) => f.kind !== 'sezione')) return { scheda: 'domande' as Scheda, campo: null, testo: 'Aggiungi almeno una domanda.' };
    const senzaOpzioni = dati.fields.find((f) => FORM_KINDS_CON_OPZIONI.includes(f.kind) && !(f.options ?? []).some((o) => o.trim()));
    if (senzaOpzioni) return { scheda: 'domande' as Scheda, campo: senzaOpzioni.id, testo: `Aggiungi almeno un’opzione a “${senzaOpzioni.label || 'scelta'}”.` };
    return null;
  }, [dati]);

  const pubblica = async () => {
    setErrore(null);
    if (problema) {
      setScheda(problema.scheda);
      if (problema.campo) setAperto(problema.campo);
      setErrore(problema.testo);
      return;
    }
    if (!pianoConModulo) {
      setBloccata({
        titolo: 'DenQr Form',
        testo: 'DenQr Form è incluso nei piani Starter e Pro. Puoi preparare il modulo e provarlo in anteprima; per pubblicarlo e raccogliere risposte passa a un piano.',
        motivo: 'piano',
      });
      return;
    }
    setSalvataggio('loading');
    try {
      if (pubblicato) {
        await changeQrDestination(pubblicato.id, payload());
      } else {
        const qr = await generateQr({
          typeId: 'denqrform',
          data: { ...payload(), mode: 'dynamic' },
          design,
          mode: 'dynamic',
          name: dati.title.trim(),
        });
        setPubblicato(qr);
        requestAnimationFrame(() => document.getElementById('pagina-online')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
      setSalvataggio('ok');
    } catch (e) {
      setSalvataggio('idle');
      setErrore(friendlyError(e, 'Salvataggio non riuscito. Riprova tra poco.'));
    }
  };

  const scegliLogo = async (file: File | undefined) => {
    if (!file) return;
    setErrore(null);
    setCaricaLogo(true);
    try {
      const salvata = await uploadImmagine(file);
      set('logo', salvata.url);
    } catch (e) {
      setErrore(friendlyError(e, 'Caricamento del logo non riuscito.'));
    } finally {
      setCaricaLogo(false);
      if (fileLogo.current) fileLogo.current.value = '';
    }
  };

  const etichettaPubblica = pubblicato ? (salvataggio === 'ok' ? 'Salvato' : 'Salva modifiche') : 'Pubblica il modulo';

  return (
    <>
      {pubblicato && (
        <PaginaOnline
          qr={pubblicato}
          design={design}
          onDesign={(p) => setDesign((d) => ({ ...d, ...p }))}
          modifica={modifica}
          link={pubblicato.shortUrl}
          testi={{
            online: 'Il tuo modulo è online',
            titolo: 'Il QR del tuo modulo',
            testo: 'Chi inquadra questo QR apre il modulo e lo compila dal telefono. Puoi cambiare domande e colori quando vuoi, senza ristamparlo.',
            apri: 'Apri il modulo',
          }}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start xl:gap-8">
        <div className="min-w-0">
          <div role="tablist" aria-label="Sezioni del modulo" className="mb-5 inline-flex rounded-pill border border-line bg-surface p-1">
            {(
              [
                ['domande', 'Domande'],
                ['aspetto', 'Aspetto'],
                ['invio', 'Dopo l’invio'],
              ] as const
            ).map(([id, nome]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={scheda === id}
                onClick={() => setScheda(id)}
                className={cn('min-h-10 rounded-pill px-4 text-body font-semibold transition-colors sm:px-5', scheda === id ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
              >
                {nome}
              </button>
            ))}
          </div>

          {scheda === 'domande' && (
            <div className="space-y-4">
              <Riquadro>
                <Input label="Titolo del modulo" value={dati.title} onChange={(e) => set('title', e.target.value)} maxLength={120} required />
                <div className="mt-4">
<Textarea
                  label="Descrizione"
                  hint="Facoltativa: due righe su cosa chiedi e perché."
                  value={dati.description ?? ''}
                  onChange={(e) => set('description', e.target.value)}
                  rows={2}
                  maxLength={1000}
                />
              </div>
              </Riquadro>

              <ol className="space-y-2.5">
                {dati.fields.map((f, i) => (
                  <li key={f.id} id={`campo-${f.id}`} className="scroll-mt-24">
                    <SchedaCampo
                      campo={f}
                      aperto={aperto === f.id}
                      onApri={() => setAperto(aperto === f.id ? null : f.id)}
                      onChange={(p) => setCampo(f.id, p)}
                      onSu={i > 0 ? () => sposta(f.id, -1) : undefined}
                      onGiu={i < dati.fields.length - 1 ? () => sposta(f.id, 1) : undefined}
                      onDuplica={() => duplica(f.id)}
                      onElimina={() => elimina(f.id)}
                    />
                  </li>
                ))}
              </ol>

              {aggiungi ? (
                <Riquadro>
                  <div className="flex items-center justify-between">
                    <p className="text-body-lg font-semibold text-ink">Aggiungi una domanda</p>
                    <button type="button" onClick={() => setAggiungi(false)} aria-label="Chiudi" className="flex size-9 items-center justify-center rounded-pill text-ink hover:bg-canvas-soft">
                      <X size={18} />
                    </button>
                  </div>
                  <div className="mt-3 space-y-4">
                    {GRUPPI.map((g) => (
                      <div key={g.titolo}>
                        <p className="text-label font-semibold text-ink-muted">{g.titolo}</p>
                        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {g.tipi.map((k) => {
                            const Icona = ICONA[k];
                            return (
                              <button
                                key={k}
                                type="button"
                                onClick={() => aggiungiCampo(k)}
                                className="group flex min-h-12 items-center gap-2.5 rounded-input border border-line bg-surface px-3 text-left text-body font-semibold text-ink transition-colors hover:border-ink-deep hover:bg-yellow-100"
                              >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-ink-deep transition-colors group-hover:bg-yellow-500 group-hover:text-ink">
                                  <Icona size={16} strokeWidth={2.2} aria-hidden />
                                </span>
                                {FORM_FIELD_INFO[k].nome}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </Riquadro>
              ) : (
                <button
                  type="button"
                  onClick={() => setAggiungi(true)}
                  disabled={dati.fields.length >= FORM_LIMITI.campi}
                  className="flex min-h-14 w-full items-center justify-center gap-2 rounded-card border-2 border-dashed border-line-strong text-body-lg font-semibold text-ink transition-colors hover:border-ink-deep hover:bg-yellow-100 disabled:opacity-50"
                >
                  <Plus size={18} strokeWidth={2.5} aria-hidden /> Aggiungi una domanda
                </button>
              )}
            </div>
          )}

          {scheda === 'aspetto' && (
            <div className="space-y-4">
              <Riquadro titolo="Logo">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex size-20 items-center justify-center overflow-hidden rounded-card border border-line bg-canvas-soft">
                    {dati.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- immagine caricata dall'utente
                      <img src={dati.logo} alt="Logo del modulo" className="max-h-16 max-w-16 object-contain" />
                    ) : (
                      <ImagePlus size={22} className="text-ink-muted" aria-hidden />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input ref={fileLogo} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => void scegliLogo(e.target.files?.[0])} />
                    <Button variant="outline" size="sm" loading={caricaLogo} onClick={() => fileLogo.current?.click()}>
                      {dati.logo ? 'Cambia logo' : 'Carica logo'}
                    </Button>
                    {dati.logo && (
                      <Button variant="ghost" size="sm" onClick={() => set('logo', '')}>
                        Togli
                      </Button>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-label text-ink-muted">PNG, JPG o SVG. Compare in cima al modulo.</p>
              </Riquadro>
              <Riquadro titolo="Colore principale" sotto="Pulsante Invia, scelte selezionate e bordo del campo attivo.">
                <Colori valore={dati.accent ?? ''} opzioni={ACCENTI} onChange={(v) => set('accent', v)} />
              </Riquadro>
              <Riquadro titolo="Sfondo della pagina" sotto="Il colore attorno alla scheda bianca del modulo.">
                <Colori valore={dati.bgColor ?? ''} opzioni={SFONDI} onChange={(v) => set('bgColor', v)} />
              </Riquadro>
            </div>
          )}

          {scheda === 'invio' && (
            <div className="space-y-4">
              <Riquadro>
                <Input label="Testo del pulsante" value={dati.submitLabel ?? ''} onChange={(e) => set('submitLabel', e.target.value)} placeholder="Invia" maxLength={40} />
              </Riquadro>
              <Riquadro titolo="Messaggio di ringraziamento" sotto="Lo vede chi ha appena inviato le risposte.">
                <Input label="Titolo" value={dati.thanksTitle ?? ''} onChange={(e) => set('thanksTitle', e.target.value)} placeholder="Grazie!" maxLength={80} />
                <div className="mt-4">
<Textarea
                  label="Testo"
                  value={dati.thanksText ?? ''}
                  onChange={(e) => set('thanksText', e.target.value)}
                  placeholder="Abbiamo ricevuto le tue risposte."
                  rows={3}
                  maxLength={500}
                />
              </div>
              </Riquadro>
            </div>
          )}

          {errore && (
            <Alert tone="error" className="mt-5">
              {errore}
            </Alert>
          )}
          {!modifica && me && !pianoConModulo && (
            <Alert tone="info" className="mt-5">
              Puoi creare il modulo e provarlo nell’anteprima; per pubblicarlo serve il piano Starter o Pro.
            </Alert>
          )}

          <div className="sticky bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom)+12px)] z-20 mt-6 flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface/95 p-3 shadow-raised backdrop-blur lg:bottom-4">
            <Button variant="primary" size="lg" loading={salvataggio === 'loading'} onClick={() => void pubblica()} className="flex-1 sm:flex-none">
              {etichettaPubblica}
            </Button>
            <Button variant="outline" size="lg" iconLeft={<Eye size={16} />} onClick={() => setAnteprimaAperta(true)} className="lg:hidden">
              Anteprima
            </Button>
            <p className="text-label text-ink-muted">
              {dati.fields.filter((f) => f.kind !== 'sezione').length} domande · le modifiche si vedono subito sul QR già stampato
            </p>
          </div>
        </div>

        {/* Anteprima fissa su computer */}
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-body font-semibold text-ink">Anteprima</p>
            <VistaSwitch vista={vista} onChange={setVista} />
          </div>
          <FormPreview dati={dati} vista={vista} altezza={vista === 'mobile' ? 640 : 640} />
          <p className="mt-3 text-center text-label text-ink-muted">Prova a compilarlo: in anteprima non si invia nulla.</p>
        </aside>
      </div>

      <Modal open={anteprimaAperta} onClose={() => setAnteprimaAperta(false)} title="Anteprima del modulo" size="md">
        <FormPreview dati={dati} vista="mobile" altezza={560} />
      </Modal>

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
    </>
  );
}

/* ----------------------------------------------------------- componenti -- */

function Riquadro({ titolo, sotto, children }: { titolo?: string; sotto?: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface p-5">
      {titolo && <h3 className="text-body-lg font-semibold text-ink">{titolo}</h3>}
      {sotto && <p className="mt-0.5 text-body text-ink-muted">{sotto}</p>}
      <div className={cn(titolo && 'mt-4')}>{children}</div>
    </section>
  );
}

function VistaSwitch({ vista, onChange }: { vista: 'mobile' | 'desktop'; onChange: (v: 'mobile' | 'desktop') => void }) {
  return (
    <div role="radiogroup" aria-label="Vista dell'anteprima" className="inline-flex rounded-pill border border-line bg-surface p-1">
      {(
        [
          ['mobile', Smartphone, 'Telefono'],
          ['desktop', Monitor, 'Computer'],
        ] as const
      ).map(([v, Icona, nome]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={vista === v}
          aria-label={nome}
          onClick={() => onChange(v)}
          className={cn('flex size-9 items-center justify-center rounded-pill transition-colors', vista === v ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
        >
          <Icona size={16} aria-hidden />
        </button>
      ))}
    </div>
  );
}

function Colori({ valore, opzioni, onChange }: { valore: string; opzioni: string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {opzioni.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`Colore ${c}`}
          aria-pressed={valore.toLowerCase() === c.toLowerCase()}
          onClick={() => onChange(c)}
          className={cn(
            'size-10 rounded-pill ring-1 ring-line transition-transform hover:scale-105',
            valore.toLowerCase() === c.toLowerCase() && 'ring-[3px] ring-ink ring-offset-2',
          )}
          style={{ backgroundColor: c }}
        />
      ))}
      <label className="flex h-10 items-center gap-2 rounded-pill border border-line px-3 text-label font-semibold text-ink">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(valore) ? valore : '#163300'} onChange={(e) => onChange(e.target.value.toUpperCase())} className="size-6 cursor-pointer rounded-pill border-0 bg-transparent p-0" />
        Altro
      </label>
    </div>
  );
}

function SchedaCampo({
  campo,
  aperto,
  onApri,
  onChange,
  onSu,
  onGiu,
  onDuplica,
  onElimina,
}: {
  campo: FormField;
  aperto: boolean;
  onApri: () => void;
  onChange: (p: Partial<FormField>) => void;
  onSu?: () => void;
  onGiu?: () => void;
  onDuplica: () => void;
  onElimina: () => void;
}) {
  const info = FORM_FIELD_INFO[campo.kind];
  const Icona = ICONA[campo.kind];
  const conOpzioni = FORM_KINDS_CON_OPZIONI.includes(campo.kind);
  const sezione = campo.kind === 'sezione';
  const opzioni = campo.options ?? [];
  const conSegnaposto = ['nome', 'email', 'telefono', 'indirizzo', 'testo', 'paragrafo', 'numero', 'tendina'].includes(campo.kind);

  return (
    <div className={cn('rounded-card border bg-surface transition-colors', aperto ? 'border-ink-deep' : 'border-line')}>
      <div className="flex items-center gap-3 p-3 pr-2">
        <button type="button" onClick={onApri} aria-expanded={aperto} className="flex min-w-0 flex-1 items-center gap-3 rounded-input p-1 text-left">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-ink-deep">
            <Icona size={18} strokeWidth={2.2} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body-lg font-semibold text-ink">{campo.label || info.etichetta}</span>
            <span className="block truncate text-label text-ink-muted">
              {info.nome}
              {campo.required ? ' · obbligatoria' : ''}
              {conOpzioni ? ` · ${opzioni.length} opzioni` : ''}
            </span>
          </span>
          <ChevronDown size={18} aria-hidden className={cn('shrink-0 text-ink-muted transition-transform', aperto && 'rotate-180')} />
        </button>
        <div className="flex shrink-0 items-center">
          <IconaAzione etichetta="Sposta su" onClick={onSu}>
            <ArrowUp size={16} />
          </IconaAzione>
          <IconaAzione etichetta="Sposta giù" onClick={onGiu}>
            <ArrowDown size={16} />
          </IconaAzione>
        </div>
      </div>

      {aperto && (
        <div className="space-y-4 border-t border-line p-4">
          <Input label={sezione ? 'Titolo della sezione' : 'Domanda'} value={campo.label} onChange={(e) => onChange({ label: e.target.value })} maxLength={200} />
          <Input
            label={sezione ? 'Testo sotto il titolo' : 'Aiuto'}
            hint={sezione ? 'Facoltativo.' : 'Facoltativo: una riga sotto la domanda.'}
            value={campo.help ?? ''}
            onChange={(e) => onChange({ help: e.target.value })}
            maxLength={300}
          />
          {conSegnaposto && (
            <Input
              label={campo.kind === 'tendina' ? 'Testo prima della scelta' : 'Testo d’esempio nel campo'}
              value={campo.placeholder ?? ''}
              onChange={(e) => onChange({ placeholder: e.target.value })}
              placeholder={info.segnaposto}
              maxLength={120}
            />
          )}

          {conOpzioni && (
            <div>
              <p className="mb-2 text-body font-semibold text-ink">Opzioni</p>
              <ul className="space-y-2">
                {opzioni.map((o, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <input
                      value={o}
                      onChange={(e) => onChange({ options: opzioni.map((x, j) => (j === i ? e.target.value : x)) })}
                      aria-label={`Opzione ${i + 1}`}
                      maxLength={120}
                      className="h-11 min-w-0 flex-1 rounded-input border border-line-strong bg-surface px-3 text-body text-ink focus:border-ink focus:outline-none"
                    />
                    <IconaAzione etichetta={`Togli l’opzione ${i + 1}`} onClick={opzioni.length > 1 ? () => onChange({ options: opzioni.filter((_, j) => j !== i) }) : undefined}>
                      <X size={16} />
                    </IconaAzione>
                  </li>
                ))}
              </ul>
              {opzioni.length < FORM_LIMITI.opzioni && (
                <button
                  type="button"
                  onClick={() => onChange({ options: [...opzioni, `Opzione ${opzioni.length + 1}`] })}
                  className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-pill px-3 text-body font-semibold text-ink-deep hover:bg-yellow-100"
                >
                  <Plus size={16} strokeWidth={2.5} aria-hidden /> Aggiungi opzione
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {!sezione ? (
              <Toggle checked={Boolean(campo.required)} onChange={(v) => onChange({ required: v })} label="Obbligatoria" />
            ) : (
              <span />
            )}
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" iconLeft={<Copy size={14} />} onClick={onDuplica}>
                Duplica
              </Button>
              <Button variant="ghost" size="sm" iconLeft={<Trash2 size={14} />} onClick={onElimina} className="text-red-500">
                Elimina
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function IconaAzione({ etichetta, onClick, children }: { etichetta: string; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={etichetta}
      title={etichetta}
      onClick={onClick}
      disabled={!onClick}
      className="flex size-10 items-center justify-center rounded-pill text-ink transition-colors hover:bg-canvas-soft disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

