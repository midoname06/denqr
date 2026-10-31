'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlignLeft,
  AtSign,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  CircleDot,
  Clock,
  Copy,
  Download,
  Eye,
  GripVertical,
  Hash,
  Heading,
  ImagePlus,
  Link2,
  ListChecks,
  MapPin,
  Monitor,
  Phone,
  Pencil,
  Plus,
  QrCode,
  Save,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
  Type,
  User,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { erroreSlugPagina, normalizzaSlugPagina, formTestiDefault, motivoChiusura, segnapostoNellaLingua, testiChiusura, traduciEtichettaPredefinita, FORM_LINGUE, type FormLang, FORM_FIELD_INFO, FORM_KINDS_CON_OPZIONI, FORM_KINDS_QUIZ, FORM_LIMITI, type DenqrFormData, type FormField, type FormFieldKind } from '@qrv/core';
import { useSession } from '@/hooks/useSession';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { Input, Textarea } from '@/components/ui/Field';
import { QrPreview } from '@/components/qr/QrPreview';
import { QrCustomizer } from '@/components/qr/QrCustomizer';
import { FunzionePremiumDialog, type FunzioneBloccata } from '@/components/qr/FunzionePremiumDialog';
import { uploadImmagine } from '@/services/filesService';
import { aiModuloDisponibile, changeQrDestination, controllaSlugPagina, generaModuloAi, impostaSlugPagina } from '@/services/qrCodesService';
import { downloadQr, generateQr, type DownloadFormat, type GeneratedQr } from '@/services/qrService';
import { DEFAULT_DESIGN, type QrDesign } from '@/types/qr';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { CampoSlug } from '@/components/denqr-page/PageBuilder';
import { FormPreview } from './FormPreview';
import { useLingua, useT } from '@/i18n/Traduzioni';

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

/** Campi già pronti: un tipo base con etichetta e opzioni precompilate. */
const PRONTI = {
  genere: { nome: 'Genere', kind: 'scelta', icona: User, campo: { label: 'Genere', options: ['Donna', 'Uomo', 'Altro', 'Preferisco non dirlo'] } },
  sino: { nome: 'Sì / No', kind: 'scelta', icona: CircleDot, campo: { label: 'Domanda sì o no', options: ['Sì', 'No'] } },
  lista: { nome: 'Lista di controllo', kind: 'multipla', icona: ListChecks, campo: { label: 'Seleziona quello che serve', options: ['Voce 1', 'Voce 2', 'Voce 3'] } },
  consenso: { nome: 'Consenso privacy', kind: 'multipla', icona: CheckSquare, campo: { label: 'Privacy', required: true, options: ['Accetto il trattamento dei miei dati personali'] } },
  sito: { nome: 'Sito web', kind: 'testo', icona: Link2, campo: { label: 'Sito web', placeholder: 'https://' } },
  nascita: { nome: 'Data di nascita', kind: 'data', icona: Calendar, campo: { label: 'Data di nascita' } },
} as const satisfies Record<string, { nome: string; kind: FormFieldKind; icona: LucideIcon; campo: Partial<FormField> }>;
type ProntoId = keyof typeof PRONTI;
const GRUPPI_PRONTI: { id: string; titolo: string; ids: ProntoId[] }[] = [
  { id: 'comuni', titolo: 'Campi già pronti', ids: ['genere', 'nascita', 'sino', 'lista', 'consenso', 'sito'] },
];

const GRUPPI: { id: string; titolo: string; tipi: FormFieldKind[] }[] = [
  { id: 'contatto', titolo: 'Campi di contatto', tipi: ['nome', 'indirizzo', 'telefono', 'email'] },
  { id: 'risposte', titolo: 'Campi di risposta', tipi: ['testo', 'paragrafo', 'numero', 'data', 'ora'] },
  { id: 'scelte', titolo: 'Scelte', tipi: ['scelta', 'multipla', 'tendina', 'stelle'] },
  { id: 'struttura', titolo: 'Campi speciali', tipi: ['sezione'] },
];

const COLORI = ['#163300', '#0E0F0C', '#1F4FD8', '#B4235A', '#C2410C', '#0F766E', '#6D28D9'];
const SFONDI = ['#E8EBE6', '#FFFFFF', '#F4F1EA', '#EAF2FB', '#FBEFF3', '#163300', '#0E0F0C'];
/** Testo dell'intestazione: bianco, nero e qualche tinta che si legge su foto e colori. */
const TESTI_TESTA = ['#FFFFFF', '#0E0F0C', '#9FE870', '#FDE68A', '#163300', '#1F4FD8', '#B4235A'];
const CHIAVE_BOZZA = 'denqr:modulo:bozza';

const nuovoId = () => `c${Math.random().toString(36).slice(2, 8)}`;

function campoNuovo(kind: FormFieldKind): FormField {
  return {
    id: nuovoId(),
    kind,
    label: FORM_FIELD_INFO[kind].etichetta,
    required: false,
    options: FORM_KINDS_CON_OPZIONI.includes(kind) ? ['Opzione 1', 'Opzione 2'] : [],
  };
}

export const MODULO_INIZIALE: DenqrFormData = {
  title: '',
  description: '',
  fields: [
    { id: 'nome', kind: 'nome', label: 'Nome e cognome', required: true, options: [] },
    { id: 'email', kind: 'email', label: 'Email', required: true, options: [] },
  ],
  submitLabel: '',
  thanksTitle: '',
  thanksText: '',
  accent: '#163300',
  bgColor: '#E8EBE6',
  logo: '',
  headerType: 'pieno',
  headerColor: '#163300',
  headerImage: '',
  backdrop: '',
};

const leggiBozza = (): Partial<DenqrFormData> | null => {
  try {
    const v = localStorage.getItem(CHIAVE_BOZZA);
    return v ? (JSON.parse(v) as Partial<DenqrFormData>) : null;
  } catch {
    return null;
  }
};

/**
 * Editor del DenQr Form, sul modello del video di TIGER FORM:
 *  - a sinistra i componenti (un clic aggiunge il campo in fondo), l'aspetto
 *    e il messaggio dopo l'invio, in sezioni che si aprono e chiudono;
 *  - al centro il modulo com'è, modificabile: titolo e descrizione si
 *    scrivono direttamente nella fascia in testa, i campi si selezionano con
 *    un clic e si riordinano trascinando la maniglia;
 *  - a destra Genera QR Code, Salva per dopo, Anteprima e, sotto, le
 *    impostazioni del campo selezionato.
 * L'anteprima vera (stesso renderer della pagina pubblica) è a tutto schermo,
 * con telefono e computer.
 */
export function FormBuilder({
  qrId,
  datiSalvati,
  qrSalvato,
  slugSalvato,
  daModello,
}: {
  slugSalvato?: string | null;
  qrId?: string;
  datiSalvati?: Partial<DenqrFormData>;
  qrSalvato?: GeneratedQr;
  /** Il modulo parte da un modello pronto: non si riprende la bozza salvata. */
  daModello?: boolean;
}) {
  const tr = useT();
  const { me } = useSession({ redirect: false });
  const pianoConModulo = (me?.entitlements?.features as { denqr_form?: boolean } | undefined)?.denqr_form === true;
  const quotaModuli = me?.entitlements?.quotas?.denqr_form;
  const nomePiano = me?.entitlements?.planName ?? 'attuale';
  const modifica = Boolean(qrId);

  const [dati, setDati] = useState<DenqrFormData>(() => ({
    ...MODULO_INIZIALE,
    ...(datiSalvati ?? {}),
    fields: datiSalvati?.fields?.length ? datiSalvati.fields : MODULO_INIZIALE.fields,
  }));
  /* Link breve denqr.com/f/<nome>: segue il titolo finché non lo si tocca. */
  const [slug, setSlug] = useState(slugSalvato ?? '');
  const [slugToccato, setSlugToccato] = useState(Boolean(slugSalvato));
  const [slugAttivo, setSlugAttivo] = useState<string | null>(slugSalvato ?? null);
  const [statoSlug, setStatoSlug] = useState<{ stato: 'vuoto' | 'controllo' | 'libero' | 'occupato'; messaggio: string | null }>({ stato: 'vuoto', messaggio: null });
  const [scelto, setScelto] = useState<string | null>(null);
  const [modificaAperta, setModificaAperta] = useState(false);
  const [scheda, setScheda] = useState<'campi' | 'aspetto' | 'invio'>('campi');
  const [vistaTela, setVistaTela] = useState<'desktop' | 'mobile'>('desktop');
  const [anteprima, setAnteprima] = useState<'mobile' | 'desktop' | null>(null);
  const [mostraQr, setMostraQr] = useState(false);
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const [stato, setStato] = useState<'idle' | 'loading' | 'ok' | 'bozza'>('idle');
  const [errore, setErrore] = useState<string | null>(null);
  const [pubblicato, setPubblicato] = useState<GeneratedQr | null>(qrSalvato ?? null);
  const [design, setDesign] = useState<QrDesign>(qrSalvato?.design ?? DEFAULT_DESIGN);
  const [trascinato, setTrascinato] = useState<string | null>(null);
  const [sopra, setSopra] = useState<string | null>(null);
  const titoloRef = useRef<HTMLTextAreaElement>(null);
  /* Un modulo nuovo parte nella lingua dell'account (o del sito): pulsante,
     ringraziamento ed etichette dei campi già pronti in quella lingua. */
  const linguaInterfaccia = useLingua();
  const linguaImpostata = useRef(false);

  /* Bozza nel browser: solo per i moduli nuovi, mai sopra uno già pubblicato. */
  useEffect(() => {
    if (modifica || daModello) return;
    const b = leggiBozza();
    if (b?.fields?.length) setDati((d) => ({ ...d, ...b }));
  }, [modifica, daModello]);

  const set = <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => {
    setDati((d) => ({ ...d, [k]: v }));
    setStato('idle');
  };
  const setCampo = (id: string, patch: Partial<FormField>) => set('fields', dati.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const campoScelto = dati.fields.find((f) => f.id === scelto) ?? null;

  /* Cambiando lingua: i testi lasciati ai valori predefiniti (pulsante, ringraziamento, etichette dei campi) passano alla nuova lingua; quelli scritti dall'utente restano. */
  const cambiaLingua = (lang: FormLang) => {
    const prima = (Object.keys(FORM_LINGUE) as FormLang[]).map((l) => formTestiDefault(l));
    const predefinito = (v: string | undefined, k: 'invia' | 'graziet' | 'graziex') => !v?.trim() || prima.some((t) => t[k] === v.trim());
    setDati((d) => ({
      ...d,
      lang,
      submitLabel: predefinito(d.submitLabel, 'invia') ? '' : d.submitLabel,
      thanksTitle: predefinito(d.thanksTitle, 'graziet') ? '' : d.thanksTitle,
      thanksText: predefinito(d.thanksText, 'graziex') ? '' : d.thanksText,
      fields: d.fields.map((f) => {
        const t = traduciEtichettaPredefinita(f.kind, f.label ?? '', lang);
        return t ? { ...f, label: t } : f;
      }),
    }));
  };
  useEffect(() => {
    if (linguaImpostata.current) return;
    linguaImpostata.current = true;
    if (modifica || datiSalvati?.lang || linguaInterfaccia === 'it') return;
    if ((['en', 'fr', 'de', 'es'] as string[]).includes(linguaInterfaccia) && (dati.lang ?? 'it') === 'it') cambiaLingua(linguaInterfaccia as FormLang);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo all'apertura
  }, []);
  const aggiungi = (kind: FormFieldKind, preset?: Partial<FormField>) => {
    if (dati.fields.length >= FORM_LIMITI.campi) return;
    const base = campoNuovo(kind);
    const c = { ...base, label: traduciEtichettaPredefinita(kind, base.label, dati.lang ?? 'it') ?? base.label, ...(preset ?? {}) } as FormField;
    if (preset?.options) c.options = [...preset.options];
    set('fields', [...dati.fields, c]);
    setScelto(c.id);
    requestAnimationFrame(() => document.getElementById(`campo-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };
  const duplica = (id: string) => {
    const i = dati.fields.findIndex((f) => f.id === id);
    if (i < 0 || dati.fields.length >= FORM_LIMITI.campi) return;
    const copia = { ...dati.fields[i]!, id: nuovoId(), options: [...(dati.fields[i]!.options ?? [])] };
    const lista = [...dati.fields];
    lista.splice(i + 1, 0, copia);
    set('fields', lista);
    setScelto(copia.id);
  };
  const elimina = (id: string) => {
    set('fields', dati.fields.filter((f) => f.id !== id));
    if (scelto === id) {
      setScelto(null);
      setModificaAperta(false);
    }
  };
  const sposta = (da: string, a: string) => {
    if (da === a) return;
    const lista = [...dati.fields];
    const i = lista.findIndex((f) => f.id === da);
    const j = lista.findIndex((f) => f.id === a);
    if (i < 0 || j < 0) return;
    const [x] = lista.splice(i, 1);
    lista.splice(j, 0, x!);
    set('fields', lista);
  };

  /* Il modulo pensato dall'AI prende il posto di quello in editor; l'aspetto (colori, logo) resta. */
  const sostituisciConAi = (m: Partial<DenqrFormData>) => {
    setDati((d) => ({ ...d, ...m, fields: m.fields?.length ? m.fields : d.fields }));
    setScelto(null);
    setScheda('campi');
  };

  useEffect(() => {
    if (slugSalvato === undefined) return;
    setSlug(slugSalvato ?? '');
    setSlugAttivo(slugSalvato ?? null);
    setSlugToccato(Boolean(slugSalvato));
  }, [slugSalvato]);
  useEffect(() => {
    if (!slugToccato) setSlug(normalizzaSlugPagina(dati.title));
  }, [dati.title, slugToccato]);
  const idQr = qrId ?? pubblicato?.id;
  useEffect(() => {
    if (!slug) return setStatoSlug({ stato: 'vuoto', messaggio: null });
    const errore = erroreSlugPagina(slug);
    if (errore) return setStatoSlug({ stato: 'occupato', messaggio: errore });
    if (slug === slugAttivo) return setStatoSlug({ stato: 'libero', messaggio: null });
    if (!me) return setStatoSlug({ stato: 'vuoto', messaggio: null });
    setStatoSlug({ stato: 'controllo', messaggio: null });
    let annullato = false;
    const t = setTimeout(() => {
      controllaSlugPagina(slug, idQr)
        .then((r) => !annullato && setStatoSlug({ stato: r.available ? 'libero' : 'occupato', messaggio: r.reason }))
        .catch(() => !annullato && setStatoSlug({ stato: 'vuoto', messaggio: null }));
    }, 400);
    return () => {
      annullato = true;
      clearTimeout(t);
    };
  }, [slug, slugAttivo, me, idQr]);

  /* Il nome si salva dopo il modulo: se non va a buon fine il modulo resta online sul link del QR. */
  const salvaSlug = async (id: string) => {
    const voluto = slug || null;
    if (voluto === slugAttivo) return;
    try {
      const r = await impostaSlugPagina(id, voluto);
      setSlugAttivo(r.pageSlug ?? null);
    } catch (e) {
      setErrore(tr('Il modulo è salvato, ma il link denqr.com/f/{slug} no: {motivo}', { slug, motivo: tr(friendlyError(e, 'riprova.')) }));
    }
  };

  const payload = (): DenqrFormData => ({
    ...dati,
    title: dati.title.trim(),
    fields: dati.fields.map((f) => ({
      ...f,
      label: f.label?.trim() || FORM_FIELD_INFO[f.kind].etichetta,
      options: FORM_KINDS_CON_OPZIONI.includes(f.kind) ? [...new Set((f.options ?? []).map((o) => o.trim()).filter(Boolean))] : [],
      /* Risposte giuste: solo quelle che sono ancora tra le opzioni, e solo se il quiz è acceso. */
      correct: dati.quiz && FORM_KINDS_QUIZ.includes(f.kind) ? (f.correct ?? []).filter((c) => (f.options ?? []).some((o) => o.trim() === c)) : [],
    })),
    notifyTo: dati.notify ? dati.notifyTo?.trim() ?? '' : '',
  });

  const problema = useMemo(() => {
    if (!dati.title.trim()) return { campo: '_titolo', testo: 'Scrivi il titolo del modulo nella fascia in alto.' };
    if (!dati.fields.some((f) => f.kind !== 'sezione')) return { campo: null, testo: 'Aggiungi almeno un campo da compilare.' };
    const senza = dati.fields.find((f) => FORM_KINDS_CON_OPZIONI.includes(f.kind) && !(f.options ?? []).some((o) => o.trim()));
    if (senza) return { campo: senza.id, testo: tr("Aggiungi almeno un’opzione a “{v1}”.", { v1: senza.label || tr('scelta') }) };
    if (dati.quiz) {
      const conRisposta = dati.fields.filter((f) => FORM_KINDS_QUIZ.includes(f.kind) && (f.correct ?? []).some((c) => (f.options ?? []).includes(c)));
      if (conRisposta.length === 0) return { campo: null, testo: 'Quiz acceso: scegli una domanda a scelta e segna la risposta giusta (nelle impostazioni del campo).' };
    }
    if (dati.notify && dati.notifyTo?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dati.notifyTo.trim())) return { campo: null, testo: 'L’indirizzo per le notifiche non è valido (scheda “Dopo l’invio”).' };
    return null;
  }, [dati]);

  const controlla = () => {
    if (!problema) return true;
    setErrore(problema.testo);
    if (problema.campo === '_titolo') titoloRef.current?.focus();
    else if (problema.campo) {
      setScelto(problema.campo);
      document.getElementById(`campo-${problema.campo}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return false;
  };

  /* Pubblica (la prima volta) o salva sul QR già stampato. */
  const salvaOnline = async (): Promise<GeneratedQr | null> => {
    setErrore(null);
    if (!controlla()) return null;
    if (!pianoConModulo) {
      setBloccata({
        titolo: 'DenQr Form',
        testo: 'DenQr Form è incluso nei piani Starter e Pro. Puoi preparare il modulo e provarlo in anteprima; per pubblicarlo e raccogliere risposte passa a un piano.',
        motivo: 'piano',
      });
      return null;
    }
    /* Limite di moduli del piano (Starter 1, Pro 5): vale solo per un modulo nuovo, uno già pubblicato si salva sempre. */
    if (!pubblicato && quotaModuli?.exceeded && quotaModuli.limit !== null) {
      const n = quotaModuli.limit;
      setBloccata({
        titolo: 'Hai raggiunto il limite di moduli',
        testo: (n === 1 ? tr("Il piano {v1} include 1 DenQr Form e lo stai già usando. Puoi archiviare un modulo che non ti serve{v4}.", { v1: nomePiano, v4: n < 5 ? tr(' oppure passare a Pro, che ne include 5') : '' }) : tr("Il piano {v1} include {v2} DenQr Form e li stai già usando tutti. Puoi archiviare un modulo che non ti serve{v4}.", { v1: nomePiano, v2: n, v4: n < 5 ? tr(' oppure passare a Pro, che ne include 5') : '' })),
        motivo: 'piano',
      });
      return null;
    }
    if (slug && statoSlug.stato === 'occupato') {
      setErrore(tr('Il link denqr.com/f/{slug} non è disponibile: scegli un altro nome nella scheda “Dopo l’invio” o lascia il campo vuoto.', { slug }));
      return null;
    }
    setStato('loading');
    try {
      if (pubblicato) {
        await changeQrDestination(pubblicato.id, payload());
        await salvaSlug(pubblicato.id);
        setStato('ok');
        return pubblicato;
      }
      const qr = await generateQr({ typeId: 'denqrform', data: { ...payload(), mode: 'dynamic' }, design, mode: 'dynamic', name: dati.title.trim() });
      setPubblicato(qr);
      await salvaSlug(qr.id);
      setStato('ok');
      try {
        localStorage.removeItem(CHIAVE_BOZZA);
      } catch {
        /* niente */
      }
      return qr;
    } catch (e) {
      setStato('idle');
      setErrore(friendlyError(e, 'Salvataggio non riuscito. Riprova tra poco.'));
      return null;
    }
  };

  const generaQr = async () => {
    const qr = await salvaOnline();
    if (qr) setMostraQr(true);
  };

  const salvaPerDopo = async () => {
    setErrore(null);
    if (pubblicato) {
      await salvaOnline();
      return;
    }
    try {
      localStorage.setItem(CHIAVE_BOZZA, JSON.stringify(dati));
      setStato('bozza');
    } catch {
      setErrore('Non riesco a salvare la bozza in questo browser.');
    }
  };

  const accento = dati.accent || '#163300';

  /* ---------------------------------------------------------- vista -- */
  const tipoTela = vistaTela === 'mobile' ? 'max-w-[400px]' : 'max-w-[760px]';

  return (
    <>
      {errore && (
        <Alert tone="error" className="mb-4">
          {tr(errore)}
        </Alert>
      )}
      {!modifica && me && !pianoConModulo && (
        <Alert tone="info" className="mb-4">
          {tr("Puoi creare il modulo e provarlo nell’anteprima; per pubblicarlo serve il piano Starter o Pro.")}
        </Alert>
      )}

      {/* Due colonne, come l'editor di oggi: pannello a sinistra, modulo a destra. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
        {/* ------------------------------------------------ pannello -- */}
        <aside className="order-2 lg:order-1">
          <div className="flex flex-col overflow-hidden rounded-card border border-line bg-surface lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)]">
            <div className="flex min-h-0 flex-1 flex-col">
              <div role="tablist" aria-label={tr("Pannello del modulo")} className="m-3 grid grid-cols-3 gap-1 rounded-[22px] bg-canvas-soft p-1">
                {(
                  [
                    ['campi', 'Campi'],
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
                    /* Nomi lunghi in altre lingue ("Nach dem Absenden", "Después del envío"):
                       vanno a capo dentro la scheda invece di uscire dalla barra. */
                    className={cn('min-h-10 min-w-0 rounded-[18px] px-1.5 py-1 text-[15px] leading-tight font-semibold text-balance break-words transition-colors', scheda === id ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}
                  >
                    {id === 'invio' ? (<><span className="sm:hidden">{tr("Invio")}</span><span className="hidden sm:inline">{tr(nome)}</span></>) : tr(nome)}
                  </button>
                ))}
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
                {scheda === 'campi' && (
                  <div className="space-y-4">
                    <CreaConAi onModulo={sostituisciConAi} />
                    <Campi dati={dati} set={set} cambiaLingua={cambiaLingua} onAggiungi={aggiungi} />
                  </div>
                )}
                {scheda === 'aspetto' && <Aspetto dati={dati} set={set} />}
                {scheda === 'invio' && <DopoInvio
                    dati={dati}
                    set={set}
                    emailAccount={me?.user?.email ?? ''}
                    linkBreve={
                      <CampoSlug
                        id="denqr-form-slug"
                        prefisso="denqr.com/f/"
                        etichetta={tr("Link breve del modulo")}
                        valore={slug}
                        stato={statoSlug}
                        onChange={(v) => {
                          setSlugToccato(true);
                          setSlug(normalizzaSlugPagina(v));
                        }}
                        onBlur={() => undefined}
                      />
                    }
                  />}
              </div>
            </div>

            <div className="grid gap-2.5 border-t border-line bg-surface px-4 pt-4 pb-5">
              <Button variant="primary" size="md" iconLeft={<QrCode size={16} />} loading={stato === 'loading'} onClick={() => void generaQr()}>
                {pubblicato ? tr("Salva e vedi il QR") : tr("Genera QR Code")}
              </Button>
              {/* Affiancati se ci stanno; con i testi lunghi (Für später speichern) ognuno va su una riga intera. */}
              <div className="flex flex-wrap gap-2 [&>*]:flex-auto [&>*]:whitespace-nowrap">
                <Button variant="outline" size="md" iconLeft={stato === 'ok' || stato === 'bozza' ? <Check size={16} /> : <Save size={16} />} onClick={() => void salvaPerDopo()}>
                  {stato === 'bozza' ? tr("Bozza salvata") : stato === 'ok' && pubblicato ? tr("Salvato") : pubblicato ? tr("Salva") : tr("Salva per dopo")}
                </Button>
                <Button variant="outline" size="md" iconLeft={<Eye size={16} />} onClick={() => setAnteprima(vistaTela)}>
                  {tr("Anteprima")}
                </Button>
              </div>
              {pubblicato && (
                <a href={slugAttivo && typeof window !== 'undefined' ? `${window.location.origin}/f/${slugAttivo}` : pubblicato.shortUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-input px-3 py-2 text-label font-semibold text-ink-deep hover:bg-yellow-100">
                  <Link2 size={14} aria-hidden /> <span className="min-w-0 truncate">{slugAttivo ? `denqr.com/f/${slugAttivo}` : pubblicato.shortUrl.replace(/^https?:\/\//, '')}</span>
                </a>
              )}
            </div>
          </div>
        </aside>

        {/* --------------------------------------------------- modulo -- */}
        <div className="order-1 min-w-0 lg:order-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-body text-ink-muted">{tr("Clicca un campo per modificarlo · trascina la maniglia per spostarlo")}</p>
            <div role="radiogroup" aria-label={tr("Vista")} className="hidden shrink-0 rounded-pill border border-line bg-surface p-1 sm:inline-flex">
              {(
                [
                  ['desktop', Monitor, 'Computer'],
                  ['mobile', Smartphone, 'Telefono'],
                ] as const
              ).map(([v, Icona, nome]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={vistaTela === v}
                  aria-label={tr(nome)}
                  title={tr(nome)}
                  onClick={() => setVistaTela(v)}
                  className={cn('flex size-9 items-center justify-center rounded-pill transition-colors', vistaTela === v ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
                >
                  <Icona size={16} aria-hidden />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] p-3 sm:p-6" style={{ backgroundColor: dati.bgColor || '#E8EBE6' }}>
            <div className={cn('mx-auto overflow-hidden rounded-[28px] bg-surface shadow-[0_24px_60px_-32px_rgba(14,15,12,0.35)] ring-1 ring-line transition-[max-width] duration-300', tipoTela)}>
              <Testa dati={dati} set={set} titoloRef={titoloRef} />
              <ol className="space-y-1 p-4 sm:p-6" onClick={(e) => e.target === e.currentTarget && setScelto(null)}>
                {dati.fields.map((f) => (
                  <li
                    key={f.id}
                    id={`campo-${f.id}`}
                    className="scroll-mt-28"
                    onDragOver={(e) => {
                      if (!trascinato) return;
                      e.preventDefault();
                      setSopra(f.id);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (trascinato) sposta(trascinato, f.id);
                      setTrascinato(null);
                      setSopra(null);
                    }}
                  >
                    <CampoTela
                      campo={f}
                      lingua={dati.lang}
                      accento={accento}
                      scelto={scelto === f.id}
                      sopra={sopra === f.id && trascinato !== f.id}
                      onScegli={() => setScelto(f.id)}
                      onModifica={() => setModificaAperta(true)}
                      onDuplica={() => duplica(f.id)}
                      onElimina={() => elimina(f.id)}
                      onTrascina={(on) => {
                        setTrascinato(on ? f.id : null);
                        if (!on) setSopra(null);
                      }}
                    />
                  </li>
                ))}
              </ol>
              <div className="px-4 pb-6 sm:px-6">
                <div className="flex h-13 w-full items-center justify-center rounded-pill text-body-lg font-semibold" style={{ backgroundColor: accento, color: chiaro(accento) ? '#0E0F0C' : '#FFFFFF' }}>
                  {dati.submitLabel?.trim() || formTestiDefault(dati.lang).invia}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Anteprima vera a tutto schermo */}
      <Modal open={anteprima !== null} onClose={() => setAnteprima(null)} title={tr("Anteprima del modulo")} size="lg">
        <div className="mb-4 flex justify-center">
          <div role="radiogroup" aria-label={tr("Vista")} className="inline-flex rounded-pill border border-line bg-surface p-1">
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
                aria-checked={anteprima === v}
                onClick={() => setAnteprima(v)}
                className={cn('inline-flex min-h-9 items-center gap-2 rounded-pill px-4 text-body font-semibold transition-colors', anteprima === v ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
              >
                <Icona size={15} aria-hidden /> {tr(nome)}
              </button>
            ))}
          </div>
        </div>
        {anteprima && <FormPreview dati={dati} vista={anteprima} altezza={anteprima === 'mobile' ? 600 : 760} />}
        <p className="mt-3 text-center text-label text-ink-muted">{tr("Puoi compilarlo: in anteprima non si invia nulla.")}</p>
      </Modal>

      <Modal
        open={modificaAperta && Boolean(campoScelto)}
        onClose={() => setModificaAperta(false)}
        title={campoScelto ? tr(FORM_FIELD_INFO[campoScelto.kind].nome) : tr("Campo")}
        size="md"
        footer={<Button variant="primary" size="md" onClick={() => setModificaAperta(false)}>{tr("Fatto")}</Button>}
      >
        {campoScelto && <Impostazioni quiz={Boolean(dati.quiz)} campo={campoScelto} onChange={(p) => setCampo(campoScelto.id, p)} />}
      </Modal>
      {pubblicato && (
        <QrDelModulo aperto={mostraQr} onChiudi={() => setMostraQr(false)} qr={pubblicato} design={design} onDesign={(p) => setDesign((d) => ({ ...d, ...p }))} />
      )}

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
    </>
  );
}

/* ---------------------------------------------------------------- util -- */

function chiaro(hex: string): boolean {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]! > 0.45;
}

/* ---------------------------------------------------- pannello sinistro -- */

/** Scheda "Campi": i componenti in gruppi; un clic aggiunge il campo in fondo al modulo. */
function Campi({
  dati,
  set,
  cambiaLingua,
  onAggiungi,
}: {
  cambiaLingua: (l: FormLang) => void;
  dati: DenqrFormData;
  set: <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => void;
  onAggiungi: (k: FormFieldKind, preset?: Partial<FormField>) => void;
}) {
  const tr = useT();
  const voce = 'group flex min-h-12 items-center gap-2.5 rounded-input bg-canvas-soft px-3 text-left text-body font-semibold text-ink transition-colors hover:bg-yellow-100 hover:text-ink-deep';
  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h3 className="text-body font-semibold text-ink">{tr("Intestazione")}</h3>
          <label className="flex items-center gap-2 text-label text-ink-muted">
            {tr("Lingua")}
            <select
              value={dati.lang ?? 'it'}
              onChange={(e) => cambiaLingua(e.target.value as FormLang)}
              aria-label={tr("Lingua del modulo")}
              className="h-10 rounded-input border border-line-strong bg-surface px-2.5 text-body font-semibold text-ink focus:border-ink focus:outline-none"
            >
              {(Object.keys(FORM_LINGUE) as FormLang[]).map((l) => (
                <option key={l} value={l}>
                  {FORM_LINGUE[l]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Input label={tr("Titolo del modulo")} value={dati.title} onChange={(e) => set('title', e.target.value)} placeholder={tr("Es. Iscrizione al workshop")} maxLength={120} />
        <Textarea label={tr("Descrizione")} value={dati.description ?? ''} onChange={(e) => set('description', e.target.value)} placeholder={tr("Due righe su cosa chiedi e perché")} rows={3} maxLength={1000} />
        <p className="text-label text-ink-muted">{tr("La lingua cambia pulsante, errori e ringraziamento; le domande le scrivi tu.")}</p>
      </section>

      <p className="text-label text-ink-muted">{tr("Un clic aggiunge il campo in fondo al modulo.")}</p>
      {GRUPPI.map((g) => (
        <section key={g.id}>
          <h3 className="mb-2 text-body font-semibold text-ink">{tr(g.titolo)}</h3>
          <div className="grid grid-cols-2 gap-2">
            {g.tipi.map((k) => {
              const Icona = ICONA[k];
              return (
                <button key={k} type="button" onClick={() => onAggiungi(k)} className={voce}>
                  <Icona size={17} strokeWidth={2.2} className="shrink-0 text-ink-muted group-hover:text-ink-deep" aria-hidden />
                  <span className="min-w-0 leading-tight">{tr(FORM_FIELD_INFO[k].nome)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {GRUPPI_PRONTI.map((g) => (
        <section key={g.id}>
          <h3 className="mb-2 text-body font-semibold text-ink">{tr(g.titolo)}</h3>
          <div className="grid grid-cols-2 gap-2">
            {g.ids.map((id) => {
              const p = PRONTI[id];
              const Icona = p.icona;
              return (
                <button key={id} type="button" onClick={() => onAggiungi(p.kind, p.campo as Partial<FormField>)} className={voce}>
                  <Icona size={17} strokeWidth={2.2} className="shrink-0 text-ink-muted group-hover:text-ink-deep" aria-hidden />
                  <span className="min-w-0 leading-tight">{tr(p.nome)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Titoli pronti per la pagina "chiuso", nella lingua del modulo (è chi risponde a leggerli). */
const TITOLI_CHIUSURA: Record<FormLang, string[]> = {
  it: ['Modulo chiuso', 'Sondaggio chiuso', 'Iscrizioni chiuse', 'QR Code scaduto'],
  en: ['Form closed', 'Survey closed', 'Registration closed', 'QR Code expired'],
  es: ['Formulario cerrado', 'Encuesta cerrada', 'Inscripciones cerradas', 'Código QR caducado'],
  fr: ['Formulaire fermé', 'Sondage terminé', 'Inscriptions closes', 'QR Code expiré'],
  de: ['Formular geschlossen', 'Umfrage beendet', 'Anmeldung geschlossen', 'QR-Code abgelaufen'],
  pt: ['Formulário encerrado', 'Pesquisa encerrada', 'Inscrições encerradas', 'QR Code vencido'],
};

/** ISO → valore di `<input type="datetime-local">` nel fuso del dispositivo. */
function perInputLocale(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * Chiusura automatica del modulo: dopo la data scelta chi inquadra il QR vede
 * il messaggio di chiusura (stessa grafica del modulo) e le risposte vengono
 * rifiutate dal server.
 */
function Scadenza({ dati, set }: { dati: DenqrFormData; set: <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => void }) {
  const tr = useT();
  const attiva = Boolean(dati.closesAt);
  const predefiniti = testiChiusura({ lang: dati.lang });
  const titoli = TITOLI_CHIUSURA[dati.lang && dati.lang in TITOLI_CHIUSURA ? dati.lang : 'it'];
  const accendi = (v: boolean) => {
    if (!v) return set('closesAt', '');
    // Proposta: tra una settimana, alle 23:59 del dispositivo.
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setHours(23, 59, 0, 0);
    set('closesAt', d.toISOString());
  };
  const messaggi = (
    <div className="space-y-3.5">
      <div>
        <p className="mb-1.5 text-label font-semibold text-ink">{tr("Titolo del messaggio")}</p>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {titoli.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={(dati.closedTitle ?? '') === t}
              onClick={() => set('closedTitle', t)}
              className={cn('min-h-8 rounded-pill px-3 text-label font-semibold ring-1 ring-line transition-colors hover:bg-canvas-soft', (dati.closedTitle ?? '') === t && 'bg-ink text-white ring-ink hover:bg-ink')}
            >
              {t}
            </button>
          ))}
        </div>
        <Input aria-label={tr("Titolo del messaggio")} value={dati.closedTitle ?? ''} onChange={(e) => set('closedTitle', e.target.value)} placeholder={predefiniti.titolo} maxLength={80} />
      </div>
      <Textarea label={tr("Messaggio")} value={dati.closedText ?? ''} onChange={(e) => set('closedText', e.target.value)} placeholder={predefiniti.testo} rows={3} maxLength={500} />
    </div>
  );
  return (
    <>
    <section className="rounded-card border border-line p-4">
      <Toggle checked={Boolean(dati.closed)} onChange={(v) => set('closed', v)} label={tr("Chiudi subito il modulo")} />
      <p className="mt-1.5 text-body text-ink-muted">{tr("Chiude il modulo a mano, senza aspettare una data: chi inquadra il QR vede il tuo messaggio. Spegni l’interruttore per riaprirlo.")}</p>
      {dati.closed && !attiva && <div className="mt-3">{messaggi}</div>}
    </section>
    <section className="rounded-card border border-line p-4">
      <Toggle checked={attiva} onChange={accendi} label={tr("Scadenza del modulo")} />
      <p className="mt-1.5 text-body text-ink-muted">{tr("Dal momento scelto il modulo si chiude: chi inquadra il QR vede il tuo messaggio e le nuove risposte non vengono accettate.")}</p>
      {attiva && (
        <div className="mt-3 space-y-3.5">
          <Input
            label={tr("Si chiude il")}
            type="datetime-local"
            value={perInputLocale(dati.closesAt ?? '')}
            onChange={(e) => {
              const d = new Date(e.target.value);
              if (!Number.isNaN(d.getTime())) set('closesAt', d.toISOString());
            }}
            hint={motivoChiusura(dati) === 'scadenza' ? tr("La data è già passata: il modulo ora è chiuso.") : tr("Data e ora del tuo dispositivo.")}
          />
          {messaggi}
        </div>
      )}
    </section>
    </>
  );
}

function DopoInvio({ dati, set, emailAccount, linkBreve }: { linkBreve: ReactNode; dati: DenqrFormData; set: <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => void; emailAccount: string }) {
  const tr = useT();
  const domande = dati.fields.filter((f) => FORM_KINDS_QUIZ.includes(f.kind));
  const conRisposta = domande.filter((f) => (f.correct ?? []).length > 0);
  const punti = conRisposta.reduce((t, f) => t + (f.points ?? 1), 0);
  return (
    <div className="space-y-5">
      {linkBreve}
      <div className="space-y-3.5">
        <Input label={tr("Testo del pulsante")} value={dati.submitLabel ?? ''} onChange={(e) => set('submitLabel', e.target.value)} placeholder={formTestiDefault(dati.lang).invia} maxLength={40} />
        <Input label={tr("Titolo del ringraziamento")} value={dati.thanksTitle ?? ''} onChange={(e) => set('thanksTitle', e.target.value)} placeholder={formTestiDefault(dati.lang).graziet} maxLength={80} />
        <Textarea label={tr("Messaggio")} value={dati.thanksText ?? ''} onChange={(e) => set('thanksText', e.target.value)} placeholder={formTestiDefault(dati.lang).graziex} rows={4} maxLength={500} />
      </div>

      <Scadenza dati={dati} set={set} />

      <section className="rounded-card border border-line p-4">
        <Toggle checked={Boolean(dati.notify)} onChange={(v) => set('notify', v)} label={tr("Email a ogni risposta")} />
        <p className="mt-1.5 text-body text-ink-muted">{tr("Ti scriviamo appena qualcuno compila il modulo, con le sue risposte. Se ne arrivano tante insieme, un solo messaggio.")}</p>
        {dati.notify && (
          <div className="mt-3">
            <Input
              label={tr("Scrivi a")}
              type="email"
              value={dati.notifyTo ?? ''}
              onChange={(e) => set('notifyTo', e.target.value)}
              placeholder={emailAccount || tr("nome@esempio.it")}
              hint={emailAccount ? tr("Lascia vuoto per usare {v1}.", { v1: emailAccount }) : tr("Lascia vuoto per usare l’email del tuo account.")}
              maxLength={200}
            />
          </div>
        )}
      </section>

      <section className="rounded-card border border-line p-4">
        <Toggle checked={Boolean(dati.quiz)} onChange={(v) => set('quiz', v)} label={tr("Quiz con punteggio")} />
        <p className="mt-1.5 text-body text-ink-muted">{tr("Trasforma il modulo in un test: per ogni domanda a scelta segni la risposta giusta e i punti. Il punteggio si calcola sul nostro server, le risposte giuste non si vedono nella pagina.")}</p>
        {dati.quiz && (
          <div className="mt-3 space-y-3.5">
            <p className={cn('rounded-input px-3 py-2 text-body', conRisposta.length ? 'bg-yellow-100 text-ink-deep' : 'bg-red-100 text-red-500')}>
              {conRisposta.length
                ? tr("{v1} {v2}, {v3} {v4} in tutto.", { v1: conRisposta.length, v2: conRisposta.length === 1 ? tr('domanda con risposta giusta') : tr('domande con risposta giusta'), v3: punti, v4: punti === 1 ? tr('punto') : tr('punti') })
                : domande.length
                  ? tr("Seleziona una domanda a scelta e segna la risposta giusta.")
                  : tr("Aggiungi un campo “Scelta singola”, “Scelta multipla” o “Menu a tendina” per fare le domande.")}
            </p>
            <Input
              label={tr("Punteggio minimo per superarlo (%)")}
              type="number"
              min={0}
              max={100}
              value={String(dati.quizPass ?? 0)}
              onChange={(e) => set('quizPass', Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0))))}
              hint={tr("0 = nessuna soglia, si mostra solo il punteggio.")}
            />
            <Toggle checked={dati.quizShowResult !== false} onChange={(v) => set('quizShowResult', v)} label={tr("Mostra il punteggio a chi risponde")} />
            {dati.quizShowResult !== false && (
              <>
                <Toggle checked={Boolean(dati.quizShowCorrect)} onChange={(v) => set('quizShowCorrect', v)} label={tr("Mostra le risposte giuste")} />
                <Input label={tr("Messaggio se supera")} value={dati.quizPassText ?? ''} onChange={(e) => set('quizPassText', e.target.value)} placeholder={tr("Complimenti, hai superato il quiz!")} maxLength={300} />
                <Input label={tr("Messaggio se non supera")} value={dati.quizFailText ?? ''} onChange={(e) => set('quizFailText', e.target.value)} placeholder={tr("Non hai raggiunto il punteggio minimo.")} maxLength={300} />
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

/** Crea il modulo con l'AI: una descrizione, il modulo (o il quiz) pronto da rivedere. */
function CreaConAi({ onModulo }: { onModulo: (m: Partial<DenqrFormData>) => void }) {
  const tr = useT();
  const [disponibile, setDisponibile] = useState<boolean | null>(null);
  const [aperto, setAperto] = useState(false);
  const [testo, setTesto] = useState('');
  const [attesa, setAttesa] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [fatto, setFatto] = useState(false);

  useEffect(() => {
    let vivo = true;
    aiModuloDisponibile().then((v) => vivo && setDisponibile(v)).catch(() => vivo && setDisponibile(false));
    return () => {
      vivo = false;
    };
  }, []);
  if (disponibile === false) return null;

  const crea = async () => {
    setErrore(null);
    setFatto(false);
    setAttesa(true);
    try {
      onModulo(await generaModuloAi(testo.trim()));
      setFatto(true);
    } catch (e) {
      setErrore(friendlyError(e));
    } finally {
      setAttesa(false);
    }
  };

  return (
    <section className="rounded-card border border-line bg-canvas-soft p-3.5">
      <button type="button" onClick={() => setAperto((v) => !v)} aria-expanded={aperto} className="flex w-full items-center gap-2.5 text-left">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-ink-deep">
          <Sparkles size={16} aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block text-body-lg font-semibold text-ink">{tr("Crea con l’AI")}</span>
          <span className="block text-body text-ink-muted">{tr("Descrivi il modulo o il quiz, lo prepariamo noi.")}</span>
        </span>
        <ChevronDown size={18} aria-hidden className={cn('shrink-0 text-ink-muted transition-transform', aperto && 'rotate-180')} />
      </button>
      {aperto && (
        <div className="mt-3 space-y-3">
          <Textarea
            label={tr("Che modulo ti serve?")}
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            rows={4}
            maxLength={1500}
            placeholder={tr("Es. Iscrizione a una cena di beneficenza con scelta del menu e allergie. Oppure: quiz di 5 domande sulla storia di Roma.")}
          />
          {errore && <Alert tone="error">{tr(errore)}</Alert>}
          {fatto && <Alert tone="success">{tr("Fatto. Rivedi i campi qui sotto: sostituiscono quelli di prima.")}</Alert>}
          <Button variant="primary" size="md" iconLeft={<Sparkles size={16} />} loading={attesa} disabled={testo.trim().length < 8} onClick={() => void crea()}>
            {attesa ? tr("Sto preparando il modulo…") : tr("Crea il modulo")}
          </Button>
        </div>
      )}
    </section>
  );
}

function CaricaImmagine({ etichetta, valore, onChange, nota }: { etichetta: string; valore: string; onChange: (v: string) => void; nota?: string }) {
  const tr = useT();
  const ref = useRef<HTMLInputElement>(null);
  const [carico, setCarico] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const scegli = async (file?: File) => {
    if (!file) return;
    setErrore(null);
    setCarico(true);
    try {
      const r = await uploadImmagine(file);
      onChange(r.url);
    } catch (e) {
      setErrore(friendlyError(e, 'Caricamento non riuscito.'));
    } finally {
      setCarico(false);
      if (ref.current) ref.current.value = '';
    }
  };
  return (
    <div>
      <p className="mb-1.5 text-label font-semibold text-ink">{tr(etichetta)}</p>
      <div className="flex items-center gap-2.5 rounded-input border border-line p-2">
        <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-canvas-soft">
          {valore ? (
            // eslint-disable-next-line @next/next/no-img-element -- immagine caricata dall'utente
            <img src={valore} alt="" className="size-full object-cover" />
          ) : (
            <ImagePlus size={18} className="text-ink-muted" aria-hidden />
          )}
        </span>
        <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => void scegli(e.target.files?.[0])} />
        <Button variant="outline" size="sm" loading={carico} onClick={() => ref.current?.click()}>
          {valore ? tr("Cambia") : tr("Carica")}
        </Button>
        {valore && (
          <button type="button" onClick={() => onChange('')} aria-label={tr("Togli {v1}", { v1: etichetta.toLowerCase() })} className="ml-auto flex size-8 items-center justify-center rounded-pill text-ink-muted hover:bg-canvas-soft hover:text-ink">
            <X size={15} />
          </button>
        )}
      </div>
      {(errore || nota) && <p className={cn('mt-1 text-label', errore ? 'text-red-500' : 'text-ink-muted')}>{tr(errore) ?? tr(nota)}</p>}
    </div>
  );
}

function Colori({ etichetta, valore, opzioni, onChange, auto }: { etichetta: string; valore: string; opzioni: string[]; onChange: (v: string) => void; auto?: boolean }) {
  const tr = useT();
  return (
    <div>
      <p className="mb-1.5 text-label font-semibold text-ink">{tr(etichetta)}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {auto && (
          <button
            type="button"
            aria-pressed={valore === 'auto' || !valore}
            onClick={() => onChange('auto')}
            className={cn('h-8 rounded-pill px-3 text-label font-semibold ring-1 ring-line transition-colors hover:bg-canvas-soft', (valore === 'auto' || !valore) && 'bg-ink text-white ring-ink hover:bg-ink')}
          >
            {tr("Automatico")}
          </button>
        )}
        {opzioni.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={tr("Colore {v1}", { v1: c })}
            aria-pressed={valore.toLowerCase() === c.toLowerCase()}
            onClick={() => onChange(c)}
            className={cn('size-8 rounded-pill ring-1 ring-line transition-transform hover:scale-105', valore.toLowerCase() === c.toLowerCase() && 'ring-[3px] ring-ink ring-offset-2')}
            style={{ backgroundColor: c }}
          />
        ))}
        <label className="relative flex size-8 cursor-pointer items-center justify-center rounded-pill ring-1 ring-line" title={tr("Altro colore")}>
          <Plus size={14} aria-hidden />
          <span className="sr-only">{tr("Altro colore")}</span>
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(valore) ? valore : '#163300'} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
      </div>
    </div>
  );
}

function Segmenti<T extends string>({ etichetta, valore, opzioni, onChange }: { etichetta: string; valore: T; opzioni: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  const tr = useT();
  return (
    <div>
      <p className="mb-1 text-label text-ink-muted">{tr(etichetta)}</p>
      <div role="radiogroup" aria-label={tr(etichetta)} className="grid gap-1 rounded-input bg-canvas-soft p-1" style={{ gridTemplateColumns: `repeat(${opzioni.length}, minmax(0, 1fr))` }}>
        {opzioni.map(([v, n]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={valore === v}
            onClick={() => onChange(v)}
            className={cn('min-h-9 rounded-[10px] px-1 text-label font-semibold transition-colors', valore === v ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink')}
          >
            {tr(n)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Aspetto({ dati, set }: { dati: DenqrFormData; set: <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => void }) {
  const tr = useT();
  const tipo = dati.headerType ?? 'pieno';
  return (
    <div className="space-y-4">
      <CaricaImmagine etichetta={tr("Logo")} valore={dati.logo ?? ''} onChange={(v) => set('logo', v)} nota={tr("In cima alla fascia del modulo.")} />
      <div>
        <p className="mb-1.5 text-label font-semibold text-ink">{tr("Fascia in alto")}</p>
        <div role="radiogroup" className="grid grid-cols-3 gap-1 rounded-input bg-canvas-soft p-1">
          {(
            [
              ['pieno', 'Pieno'],
              ['sfumato', 'Sfumato'],
              ['immagine', 'Immagine'],
            ] as const
          ).map(([v, n]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={tipo === v}
              onClick={() => set('headerType', v)}
              className={cn('min-h-9 rounded-[10px] text-label font-semibold transition-colors', tipo === v ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink')}
            >
              {tr(n)}
            </button>
          ))}
        </div>
      </div>
      {tipo === 'immagine' ? (
        <CaricaImmagine etichetta={tr("Immagine della fascia")} valore={dati.headerImage ?? ''} onChange={(v) => set('headerImage', v)} nota={tr("Il testo diventa bianco sopra la foto.")} />
      ) : (
        <Colori etichetta={tr("Colore della fascia")} valore={dati.headerColor ?? ''} opzioni={COLORI} onChange={(v) => set('headerColor', v)} />
      )}
      <div className="space-y-3">
        <p className="text-label font-semibold text-ink">{tr("Testo della fascia")}</p>
        <Segmenti
          etichetta={tr("Allineamento")}
          valore={dati.headerAlign ?? 'centro'}
          opzioni={[['sinistra', 'A sinistra'], ['centro', 'Al centro']]}
          onChange={(v) => set('headerAlign', v)}
        />
        <Segmenti
          etichetta={tr("Grandezza del titolo")}
          valore={dati.headerSize ?? 'medio'}
          opzioni={[['piccolo', 'Piccolo'], ['medio', 'Medio'], ['grande', 'Grande']]}
          onChange={(v) => set('headerSize', v)}
        />
      </div>
      {/* Colore libero del titolo e della descrizione nell'intestazione;
          "Automatico" lo sceglie in base allo sfondo. */}
      <Colori
        etichetta={tr("Colore del testo")}
        valore={dati.headerText === 'chiaro' ? '#FFFFFF' : dati.headerText === 'scuro' ? '#0E0F0C' : dati.headerText ?? 'auto'}
        opzioni={TESTI_TESTA}
        auto
        onChange={(v) => set('headerText', v)}
      />
      <Colori etichetta={tr("Pulsante e scelte")} valore={dati.accent ?? ''} opzioni={COLORI} onChange={(v) => set('accent', v)} />
      <Colori etichetta={tr("Sfondo della pagina")} valore={dati.bgColor ?? ''} opzioni={SFONDI} onChange={(v) => set('bgColor', v)} />
      <CaricaImmagine etichetta={tr("Immagine di sfondo")} valore={dati.backdrop ?? ''} onChange={(v) => set('backdrop', v)} nota={tr("Si vede attorno al modulo su tablet e computer.")} />
    </div>
  );
}

/* ------------------------------------------------------ modulo al centro -- */

function Testa({ dati, set, titoloRef }: { dati: DenqrFormData; set: <K extends keyof DenqrFormData>(k: K, v: DenqrFormData[K]) => void; titoloRef: React.RefObject<HTMLTextAreaElement | null> }) {
  const tr = useT();
  const tipo = dati.headerType ?? 'pieno';
  const colore = dati.headerColor || dati.accent || '#163300';
  const conImmagine = tipo === 'immagine' && dati.headerImage;
  const sfondo = conImmagine
    ? `linear-gradient(rgba(14,15,12,.45),rgba(14,15,12,.55)),url("${dati.headerImage}") center/cover`
    : tipo === 'sfumato'
      ? `linear-gradient(135deg,${colore},${colore}b8)`
      : colore;
  const testo = dati.headerText === 'chiaro' ? '#FFFFFF' : dati.headerText === 'scuro' ? '#0E0F0C' : /^#[0-9a-f]{6}$/i.test(dati.headerText ?? '') ? dati.headerText! : conImmagine || !chiaro(colore) ? '#FFFFFF' : '#0E0F0C';
  const sinistra = dati.headerAlign === 'sinistra';
  const px = dati.headerSize === 'piccolo' ? 22 : dati.headerSize === 'grande' ? 36 : 28;
  const segnaposto = testo === '#FFFFFF' ? 'placeholder:text-white/55' : 'placeholder:text-ink/45';
  /* Titolo e descrizione crescono con il testo: su telefono il titolo va a
     capo invece di scorrere di lato dentro un campo di una riga. */
  const descrizioneRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    for (const el of [titoloRef.current, descrizioneRef.current]) {
      if (!el) continue;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [dati.title, dati.description, px, titoloRef]);
  return (
    <header className={cn('group/testa px-5 pt-7 pb-6 sm:px-8', sinistra ? 'text-left' : 'text-center')} style={{ background: sfondo, color: testo }}>
      {dati.logo && (
        // eslint-disable-next-line @next/next/no-img-element -- logo caricato dall'utente
        <img src={dati.logo} alt="" className={cn('mb-4 max-h-14 max-w-[160px] rounded-[10px] object-contain', sinistra ? 'mr-auto' : 'mx-auto')} />
      )}
      <p className="pointer-events-none mb-1 text-[12px] font-semibold tracking-wide uppercase opacity-0 transition-opacity group-hover/testa:opacity-70 group-focus-within/testa:opacity-70">{tr("Clicca per scrivere il titolo e la descrizione")}</p>
      <label className="sr-only" htmlFor="modulo-titolo">{tr("Titolo del modulo")}</label>
      <textarea
        id="modulo-titolo"
        ref={titoloRef}
        value={dati.title}
        onChange={(e) => set('title', e.target.value.replace(/\n/g, ' '))}
        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
        placeholder={tr("Titolo del modulo")}
        maxLength={120}
        rows={1}
        className={cn('block w-full resize-none overflow-hidden rounded-input bg-transparent px-2 py-1 leading-tight font-extrabold tracking-[-0.02em] outline-1 outline-dashed outline-transparent transition-colors hover:bg-white/10 hover:outline-current/40 focus:bg-white/15 focus:outline-solid focus:outline-current/70', sinistra ? 'text-left' : 'text-center', segnaposto)}
        style={{ color: testo, fontSize: px }}
      />
      <label className="sr-only" htmlFor="modulo-descrizione">{tr("Descrizione")}</label>
      <textarea
        id="modulo-descrizione"
        ref={descrizioneRef}
        value={dati.description ?? ''}
        onChange={(e) => set('description', e.target.value)}
        placeholder={tr("Descrizione (facoltativa): due righe su cosa chiedi e perché")}
        rows={2}
        maxLength={1000}
        className={cn('mt-1 block w-full resize-none overflow-hidden rounded-input bg-transparent px-2 py-1 text-body-lg opacity-90 outline-1 outline-dashed outline-transparent transition-colors hover:bg-white/10 hover:outline-current/40 focus:bg-white/15 focus:outline-solid focus:outline-current/70', sinistra ? 'text-left' : 'text-center', segnaposto)}
        style={{ color: testo }}
      />
    </header>
  );
}

function CampoTela({
  campo,
  accento,
  scelto,
  sopra,
  onScegli,
  onModifica,
  onDuplica,
  onElimina,
  onTrascina,
  lingua,
}: {
  campo: FormField;
  /** Lingua del modulo: i segnaposto predefiniti la seguono (Camille Martin, +33…), come nella pagina pubblica. */
  lingua?: string;
  accento: string;
  scelto: boolean;
  sopra: boolean;
  onScegli: () => void;
  onModifica: () => void;
  onDuplica: () => void;
  onElimina: () => void;
  onTrascina: (on: boolean) => void;
}) {
  const tr = useT();
  const info = FORM_FIELD_INFO[campo.kind];
  const etichetta = campo.label || info.etichetta;
  const segnaposto = campo.placeholder || segnapostoNellaLingua(campo.kind, lingua) || info.segnaposto;
  const scatola = 'flex min-h-11 items-center rounded-[12px] border border-line-strong bg-surface px-3 text-body text-ink-subtle';

  let controllo: ReactNode = null;
  switch (campo.kind) {
    case 'sezione':
      controllo = null;
      break;
    case 'paragrafo':
      controllo = <div className={cn(scatola, 'min-h-20 items-start pt-2.5')}>{tr(segnaposto)}</div>;
      break;
    case 'data':
      controllo = <div className={cn(scatola, 'justify-between')}>{tr("gg/mm/aaaa")}{' '}<Calendar size={16} aria-hidden /></div>;
      break;
    case 'ora':
      controllo = <div className={cn(scatola, 'justify-between')}>--:-- <Clock size={16} aria-hidden /></div>;
      break;
    case 'tendina':
      controllo = <div className={cn(scatola, 'justify-between')}>{tr(segnaposto)} <ChevronDown size={16} aria-hidden /></div>;
      break;
    case 'scelta':
    case 'multipla':
      controllo = (
        <div className="space-y-1.5">
          {(campo.options ?? []).map((o, i) => (
            <div key={i} className="flex min-h-10 items-center gap-2.5 rounded-[12px] border border-line-strong px-3 text-body text-ink">
              <span className={cn('size-4.5 shrink-0 border-[1.5px] border-line-strong', campo.kind === 'scelta' ? 'rounded-pill' : 'rounded-[5px]')} />
              {tr(o) || <span className="text-ink-subtle">{tr("Opzione vuota")}</span>}
            </div>
          ))}
        </div>
      );
      break;
    case 'stelle':
      controllo = (
        <div className="flex gap-1 text-line-strong">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} size={30} fill="currentColor" strokeWidth={0} aria-hidden />
          ))}
        </div>
      );
      break;
    default:
      controllo = <div className={scatola}>{tr(segnaposto)}</div>;
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onScegli}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget && (e.preventDefault(), onScegli())}
      className={cn(
        'group relative rounded-[16px] border-2 p-3 pr-10 text-left transition-colors outline-none focus-visible:border-ink',
        scelto ? 'bg-yellow-100/50' : 'border-transparent hover:bg-canvas-soft/70',
        sopra && 'border-dashed border-ink-deep',
      )}
      style={scelto ? { borderColor: accento } : undefined}
    >
      <span
        draggable
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', campo.id);
          onTrascina(true);
        }}
        onDragEnd={() => onTrascina(false)}
        onClick={(e) => e.stopPropagation()}
        title={tr("Trascina per spostare")}
        aria-label={tr("Trascina per spostare")}
        className="absolute top-3 right-2 flex size-8 cursor-grab items-center justify-center rounded-[8px] text-ink-muted opacity-60 group-hover:opacity-100 hover:bg-surface active:cursor-grabbing"
      >
        <GripVertical size={16} aria-hidden />
      </span>

      {campo.kind === 'sezione' ? (
        <div className="border-t border-line pt-3">
          <p className="text-[19px] font-extrabold tracking-[-0.01em] text-ink">{tr(etichetta)}</p>
          {campo.help && <p className="mt-1 text-body text-ink-muted">{campo.help}</p>}
        </div>
      ) : (
        <>
          <p className="mb-2 text-body font-semibold text-ink">
            {tr(etichetta)}
            {campo.required && <span className="ml-0.5 text-red-500">*</span>}
          </p>
          {campo.help && <p className="-mt-1 mb-2 text-label text-ink-muted">{campo.help}</p>}
          {tr(controllo)}
        </>
      )}

      {scelto && (
        <div className="mt-3 flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={onModifica} className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-ink px-3 text-label font-semibold text-white hover:bg-ink/90">
            <Pencil size={13} aria-hidden />{' '}{tr("Modifica")}
          </button>
          <button type="button" onClick={onDuplica} className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-surface px-3 text-label font-semibold text-ink ring-1 ring-line hover:bg-canvas-soft">
            <Copy size={13} aria-hidden />{' '}{tr("Duplica")}
          </button>
          <button type="button" onClick={onElimina} className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-surface px-3 text-label font-semibold text-red-500 ring-1 ring-line hover:bg-red-100">
            <Trash2 size={13} aria-hidden />{' '}{tr("Elimina")}
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------- impostazioni campo -- */

function Impostazioni({ campo, onChange, quiz }: { campo: FormField; onChange: (p: Partial<FormField>) => void; quiz: boolean }) {
  const tr = useT();
  const info = FORM_FIELD_INFO[campo.kind];
  const sezione = campo.kind === 'sezione';
  const conOpzioni = FORM_KINDS_CON_OPZIONI.includes(campo.kind);
  const opzioni = campo.options ?? [];
  const conSegnaposto = ['nome', 'email', 'telefono', 'indirizzo', 'testo', 'paragrafo', 'numero', 'tendina'].includes(campo.kind);

  return (
    <div>
      <div className="mt-4 space-y-3.5">
        <Input label={sezione ? tr("Titolo") : tr("Etichetta")} value={campo.label} onChange={(e) => onChange({ label: e.target.value })} maxLength={200} />
        <Input label={sezione ? tr("Testo sotto il titolo") : tr("Aiuto")} value={campo.help ?? ''} onChange={(e) => onChange({ help: e.target.value })} placeholder={tr("Facoltativo")} maxLength={300} />
        {conSegnaposto && (
          <Input label={tr("Testo d’esempio")} value={campo.placeholder ?? ''} onChange={(e) => onChange({ placeholder: e.target.value })} placeholder={info.segnaposto} maxLength={120} />
        )}
        {conOpzioni && (
          <div>
            <p className="mb-1.5 text-label font-semibold text-ink">{tr("Opzioni")}</p>
            <ul className="space-y-1.5">
              {opzioni.map((o, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <input
                    value={o}
                    onChange={(e) => onChange({ options: opzioni.map((x, j) => (j === i ? e.target.value : x)), correct: (campo.correct ?? []).map((c) => (c === o ? e.target.value : c)) })}
                    aria-label={tr("Opzione {v1}", { v1: i + 1 })}
                    maxLength={120}
                    className="h-10 min-w-0 flex-1 rounded-input border border-line-strong bg-surface px-3 text-body text-ink focus:border-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={tr("Togli l’opzione {v1}", { v1: i + 1 })}
                    disabled={opzioni.length <= 1}
                    onClick={() => onChange({ options: opzioni.filter((_, j) => j !== i), correct: (campo.correct ?? []).filter((c) => c !== o) })}
                    className="flex size-9 shrink-0 items-center justify-center rounded-pill text-ink-muted hover:bg-red-100 hover:text-red-500 disabled:opacity-30"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
            {opzioni.length < FORM_LIMITI.opzioni && (
              <button type="button" onClick={() => onChange({ options: [...opzioni, tr("Opzione {v1}", { v1: opzioni.length + 1 })] })} className="mt-1.5 inline-flex h-9 items-center gap-1.5 rounded-pill px-2.5 text-body font-semibold text-ink-deep hover:bg-yellow-100">
                <Plus size={15} strokeWidth={2.5} aria-hidden />{' '}{tr("Aggiungi opzione")}
              </button>
            )}
          </div>
        )}
        {quiz && FORM_KINDS_QUIZ.includes(campo.kind) && (
          <div className="rounded-input border border-line bg-canvas-soft p-3">
            <p className="text-label font-semibold text-ink">{tr("Quiz: risposta giusta")}</p>
            <p className="mt-0.5 text-body text-ink-muted">{campo.kind === 'multipla' ? tr("Segna tutte le opzioni giuste.") : tr("Segna l’opzione giusta.")}</p>
            <ul className="mt-2 space-y-1">
              {opzioni.filter((o) => o.trim()).map((o, i) => {
                const giusta = (campo.correct ?? []).includes(o);
                return (
                  <li key={i}>
                    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-input px-2 hover:bg-surface">
                      <input
                        type={campo.kind === 'multipla' ? 'checkbox' : 'radio'}
                        name={`giusta-${campo.id}`}
                        checked={giusta}
                        onChange={() =>
                          onChange({
                            correct: campo.kind === 'multipla' ? (giusta ? (campo.correct ?? []).filter((c) => c !== o) : [...(campo.correct ?? []), o]) : [o],
                          })
                        }
                        className="size-4 accent-[#163300]"
                      />
                      <span className="min-w-0 flex-1 truncate text-body text-ink">{tr(o)}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="mt-2.5 flex items-center gap-2.5">
              <label htmlFor={`punti-${campo.id}`} className="text-body font-semibold text-ink">{tr("Punti")}</label>
              <input
                id={`punti-${campo.id}`}
                type="number"
                min={0}
                max={100}
                value={campo.points ?? 1}
                onChange={(e) => onChange({ points: Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0))) })}
                className="h-10 w-20 rounded-input border border-line-strong bg-surface px-3 text-body text-ink focus:border-ink focus:outline-none"
              />
              {(campo.correct ?? []).length === 0 && <span className="text-body text-ink-muted">{tr("Senza risposta giusta non conta.")}</span>}
            </div>
          </div>
        )}
        {!sezione && (
          <div className="border-t border-line pt-3">
            <Toggle checked={Boolean(campo.required)} onChange={(v) => onChange({ required: v })} label={tr("Obbligatorio")} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------- QR del modulo -- */

const FORMATI: DownloadFormat[] = ['png', 'svg', 'pdf'];

function QrDelModulo({ aperto, onChiudi, qr, design, onDesign }: { aperto: boolean; onChiudi: () => void; qr: GeneratedQr; design: QrDesign; onDesign: (p: Partial<QrDesign>) => void }) {
  const tr = useT();
  const [scarico, setScarico] = useState<DownloadFormat | null>(null);
  const [copiato, setCopiato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const scarica = async (f: DownloadFormat) => {
    setErrore(null);
    setScarico(f);
    try {
      await downloadQr({ ...qr, design }, f, 1024, { consentiLocale: true });
    } catch (e) {
      setErrore(friendlyError(e, 'Download non riuscito.'));
    } finally {
      setScarico(null);
    }
  };
  const copia = async () => {
    try {
      await navigator.clipboard.writeText(qr.shortUrl);
      setCopiato(true);
      setTimeout(() => setCopiato(false), 2000);
    } catch {
      setErrore('Copia non riuscita: seleziona il link e copialo a mano.');
    }
  };
  return (
    <Modal open={aperto} onClose={onChiudi} title={tr("Il QR del tuo modulo")} description={tr("Personalizzalo e scaricalo. Il link resta lo stesso anche se cambi il modulo.")} size="lg">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="md:sticky md:top-0 md:self-start">
          <div className="rounded-card bg-canvas-soft p-4">
            <QrPreview payload={qr.content} design={design} size={188} />
          </div>
          <div className="mt-3 flex items-center gap-1.5 rounded-pill border border-line p-1 pl-3">
            <span className="min-w-0 flex-1 truncate text-label font-semibold text-ink">{qr.shortUrl.replace(/^https?:\/\//, '')}</span>
            <button type="button" onClick={() => void copia()} className="inline-flex h-8 items-center gap-1 rounded-pill bg-ink px-3 text-label font-semibold text-white">
              {copiato ? <Check size={13} /> : <Copy size={13} />} {copiato ? tr("Copiato") : tr("Copia")}
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {FORMATI.map((f) => (
              <Button key={f} variant={f === 'png' ? 'primary' : 'outline'} size="sm" loading={scarico === f} iconLeft={<Download size={14} />} onClick={() => void scarica(f)}>
                {f.toUpperCase()}
              </Button>
            ))}
          </div>
          {errore && <p className="mt-2 text-label text-red-500">{tr(errore)}</p>}
        </div>
        <QrCustomizer design={design} onChange={onDesign} layout="list" title={null} />
      </div>
    </Modal>
  );
}
