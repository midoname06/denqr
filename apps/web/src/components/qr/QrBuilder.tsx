'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Eye,
  CheckCircle2,
  Crown,
  Download,
  FolderPlus,
  Info,
  Layers,
  Link2,
  Lock,
  RefreshCw,
  ScanLine,
  SlidersHorizontal,
  Wand2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { QrFieldSchema, QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useSession } from '@/hooks/useSession';
import { ButtonLink, Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { Stepper } from '@/components/ui/Stepper';
import { QrForm } from './QrForm';
import { QrPreview } from './QrPreview';
import { LOGO_D, QR_ESEMPIO_URL } from '@/lib/qrEsempio';
import { PulsanteTestoCornice, QrCustomizer } from './QrCustomizer';
import { DynamicQrUpsell } from './DynamicQrUpsell';
import { LimiteDinamiciDialog } from './LimiteDinamiciDialog';
import { SalvaDashboardUpsell } from './SalvaDashboardUpsell';
import { DownloadDialog } from './DownloadDialog';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';
import { api } from '@/lib/api';
import { listFolders, type ApiFolder } from '@/services/foldersService';
import type { DownloadFormat } from '@/services/qrService';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';
import { srcSetIcona } from '@/lib/srcSetIcona';

/**
 * Tipi che un visitatore senza account può generare (solo in versione
 * statica). Tutti gli altri chiedono di registrarsi già al primo "Genera":
 * lista decisa dal prodotto, non derivata dai piani.
 */
const TIPI_PER_OSPITI = new Set([
  'website',
  'wifi',
  'email',
  'event',
  'facebook',
  'youtube',
  'instagram',
  'pinterest',
  'tiktok',
  'x-twitter',
  'location',
  'text',
  'sms',
]);

/**
 * QrBuilder — il cuore del prodotto, come percorso a passi.
 *
 * Prima era una pagina unica lunghissima: form, poi personalizzazione, poi
 * download, tutto da scorrere. Ora si vede un passo alla volta e si avanza
 * restando fermi, con l'anteprima sempre a fianco.
 */
export function QrBuilder({
  type,
  formTitle,
  formSubtitle,
  previewCaption,
  /** Contenuto extra sotto il form (es. suggerimenti della pagina). */
  formFooter,
  /** Contenuto sotto la scheda del form, solo al primo passo e da `lg` in su:
      riempie lo spazio che resta a sinistra accanto all'anteprima (la colonna
      di destra è più alta). Su telefono le colonne si impilano e non serve. */
  /** Sottoinsieme e ordine dei campi da mostrare. */
  fieldNames,
  customizerTitle,
  className,
}: {
  type: QrTypeDefinition;
  formTitle?: string;
  formSubtitle?: string;
  previewCaption?: string;
  formFooter?: React.ReactNode;
  fieldNames?: string[];
  customizerTitle?: string;
  className?: string;
}) {
  const tr = useT();
  /* Il builder lavora sempre su uno schema: filtrandolo si ottengono le
     varianti dei mockup senza duplicare il componente. */
  const effectiveType = useMemo<QrTypeDefinition>(() => {
    const byName = new Map(type.fields.map((f) => [f.name, f]));
    const scelti = fieldNames
      ? fieldNames
          .map((n) => byName.get(n))
          .filter((f): f is QrTypeDefinition['fields'][number] => Boolean(f))
      : type.fields;

    return {
      ...type,
      // Il toggle Statico/Dinamico è sempre a riquadri grandi con
      // descrizione: nel primo passo c'è spazio, e la scelta merita di
      // essere spiegata invece di stare in due pallini inline.
      fields: scelti.map((f) =>
        f.name === 'mode'
          ? {
              ...f,
              inline: false,
              options: f.options?.map((o) => ({
                ...o,
                description:
                  o.description ??
                  (o.value === 'dynamic'
                    ? 'Modificabile e tracciabile in qualsiasi momento.'
                    : 'Link fisso e permanente, senza scadenza.'),
              })),
            }
          : f,
      ),
    };
  }, [type, fieldNames]);

  const builder = useQrBuilder(effectiveType);
  const { status: sessionStatus, me } = useSession({ redirect: false });
  const [saveOpen, setSaveOpen] = useState(false);
  const [salvaUpsellOpen, setSalvaUpsellOpen] = useState(false);
  /** Ospite che preme "Scarica": senza account il file non si scarica. */
  const [scaricaUpsellOpen, setScaricaUpsellOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [upsellOpen, setUpsellOpen] = useState(false);
  const [limiteOpen, setLimiteOpen] = useState(false);
  /** Passo visibile del percorso (0 = dati, 1 = personalizza, 2 = scarica). */
  const [passo, setPasso] = useState(0);
  const router = useRouter();
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);
  const [moving, setMoving] = useState(false);
  const [movedTo, setMovedTo] = useState<string | null>(null);
  const [folders, setFolders] = useState<ApiFolder[]>([]);
  const [folderId, setFolderId] = useState('');
  /**
   * Lampo di caricamento sull'anteprima a ogni cambio di design.
   *
   * Il ridisegno è istantaneo (lo fa il renderer in locale, non il server):
   * senza questo, applicare un modello dalla griglia sembra non fare nulla.
   * Il velo dura giusto il tempo di farsi notare.
   */
  const [redrawing, setRedrawing] = useState(false);
  const primoRender = useRef(true);
  /* Inizio del generatore e pannello del passo: a ogni cambio di passo si
     torna lì. Prima "Prossimo step" cambiava il contenuto restando dove si
     era: su telefono si finiva in fondo al passo nuovo, davanti a "Indietro"
     e "Vai al download", senza vedere da dove cominciare. */
  const inizioRef = useRef<HTMLDivElement>(null);
  const pannelloRef = useRef<HTMLDivElement>(null);
  const passoIniziale = useRef(true);

  const isAuthenticated = sessionStatus === 'authenticated';

  /* Un QR dinamico è un link nostro: senza un account a cui appartenere
     non può esistere. Senza questo controllo il generatore, ricevuto un
     `UNAUTHENTICATED`, ripiegava in silenzio su un QR *statico* etichettato
     come dinamico — l'utente si portava a casa un codice non tracciabile
     credendo il contrario. */
  const chiedeDinamico = builder.data.mode === 'dynamic';

  /* Un ospite può generare solo i tipi della lista, e solo statici. Sugli
     altri il pop-up di registrazione spiega perché, invece di un QR che
     sembra fatto e non lo è. */
  const isGuest = sessionStatus === 'unauthenticated';

  /* Dopo un "Prossimo step" fallito per campi obbligatori vuoti, l'errore
     compare anche sul campo stesso (bordo rosso, icona, messaggio). Si
     ricalcola sui dati correnti: appena il campo viene compilato torna normale. */
  const erroriCampi = useMemo(() => {
    if (builder.status !== 'error' || !builder.error) return undefined;
    const vuoto = (v: unknown) => v === undefined || v === null || String(v).trim() === '';
    const out: Record<string, string> = {};
    if (builder.error.startsWith('Compila i campi obbligatori')) {
      for (const f of effectiveType.fields) {
        if (f.required && vuoto(builder.data[f.name])) out[f.name] = 'Campo obbligatorio';
      }
    }
    // Link o email nel formato sbagliato: stesso bordo rosso, col messaggio.
    Object.assign(out, builder.erroriFormato);
    return Object.keys(out).length ? out : undefined;
  }, [builder.status, builder.error, builder.data, builder.erroriFormato, effectiveType.fields]);
  /* L'errore del builder arriva in italiano con l'elenco dei campi: si
     traducono la frase e i nomi dei campi separatamente. */
  const traduciErrore = (msg: string) => {
    const m = /^(Compila i campi obbligatori|Controlla il formato di): (.+)\.$/.exec(msg);
    if (!m) return tr(msg);
    return tr(`${m[1]}: {campi}.`, { campi: (m[2] ?? "").split(', ').map((c) => tr(c)).join(', ') });
  };
  const tipoRiservato = isGuest && !TIPI_PER_OSPITI.has(type.id);

  /* Quota dinamici del piano: `remaining === 0` vuol dire pieno. Con
     `limit === null` (piano illimitato) non c'è nulla da controllare. */
  const quotaDinamici = me?.entitlements?.quotas?.dynamic_qr;
  const dinamiciEsauriti = Boolean(
    quotaDinamici && quotaDinamici.limit !== null && quotaDinamici.remaining === 0,
  );

  /**
   * Funzioni riservate: si accendono solo se l'account le ha davvero.
   *
   * Il controllo scatta all'*accensione*, non nasconde l'interruttore: chi
   * sta valutando il prodotto vede cosa può avere, e perché ora non ce l'ha.
   * I requisiti seguono i piani veri (`packages/db/src/plans.ts`), non una
   * regola inventata qui: la protezione con password è `password_protection`,
   * che è falsa su free e starter. (Le statistiche non hanno un interruttore:
   * ogni QR dinamico è tracciato di suo.)
   */
  const funzioni = me?.entitlements?.features as Record<string, unknown> | undefined;

  const perchePuoiNo = (nome: string): FunzioneBloccata | null => {
    if (sessionStatus !== 'unauthenticated' && !me) return null; // sessione ancora ignota

    if (nome === 'protect') {
      if (!me) {
        return {
          titolo: 'Serve un account per proteggere il codice',
          testo:
            'La password si chiede nella pagina che apriamo noi prima di portare l’utente a destinazione, quindi il codice deve appartenere a un profilo.',
          motivo: 'registrati',
        };
      }
      if (funzioni?.password_protection !== true) {
        return {
          titolo: 'La protezione con password è del piano Pro',
          testo:
            'Con il tuo piano attuale il codice resta aperto a chiunque lo scansioni. Dal piano Pro puoi chiedere una password prima di mostrare la destinazione.',
          motivo: 'piano',
        };
      }
      return null;
    }

    return null;
  };

  const cambiaCampo = (nome: string, valore: unknown) => {
    /* Il pop-up scatta appena si sceglie "Dinamico", non a fine form: chi
       non può averlo lo sa subito e non compila per niente. L'opzione non
       viene selezionata, il form resta su "Statico". */
    if (nome === 'mode' && valore === 'dynamic') {
      if (isGuest) {
        setUpsellOpen(true);
        return;
      }
      if (dinamiciEsauriti) {
        setLimiteOpen(true);
        return;
      }
    }
    if (valore === true) {
      const motivo = perchePuoiNo(nome);
      if (motivo) {
        setBloccata(motivo);
        return; // l'interruttore non si accende
      }
    }
    builder.setField(nome, valore);
  };


  useEffect(() => {
    if (primoRender.current) {
      primoRender.current = false;
      return;
    }
    setRedrawing(true);
    const t = setTimeout(() => setRedrawing(false), 420);
    return () => clearTimeout(t);
  }, [builder.design]);

  useEffect(() => {
    if (passoIniziale.current) {
      passoIniziale.current = false;
      return;
    }
    const inizio = inizioRef.current;
    if (inizio) {
      /* Sotto la barra di navigazione fissa (la sua altezza vera, non una
         stima), con un po' di respiro. */
      const barra = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      const top = inizio.getBoundingClientRect().top + window.scrollY - Math.max(0, barra) - 16;
      const lento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, top), behavior: lento ? 'auto' : 'smooth' });
    }
    pannelloRef.current?.focus({ preventScroll: true });
  }, [passo]);

  useEffect(() => {
    if (!saveOpen || !isAuthenticated) return;
    let active = true;
    listFolders()
      .then((list) => {
        if (active) setFolders(list);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [saveOpen, isAuthenticated]);

  /* ------------------------------------------------------------------ *
   * Percorso a passi.
   *
   * Prima l'utente doveva scorrere una pagina lunghissima: form, poi
   * personalizzazione, poi download. Ora si vede un passo alla volta e si
   * avanza restando fermi. Il cancello "prima genera" non è più un avviso
   * da intercettare: è la struttura stessa: l'unico modo per arrivare a
   * "Personalizza" è passare dal pulsante che genera.
   * ------------------------------------------------------------------ */
  const PASSI = [
    { label: 'Dati', description: 'Contenuto del codice' },
    { label: 'Personalizza', description: 'Forma, colori, cornice' },
    { label: 'Scarica', description: 'Formato e file' },
  ];

  const generaEAvanza = async () => {
    if (isGuest && (chiedeDinamico || tipoRiservato)) {
      setUpsellOpen(true);
      return;
    }
    if (chiedeDinamico && dinamiciEsauriti) {
      setLimiteOpen(true);
      return;
    }
    const qr = await builder.generate();
    if (qr) {
      setPasso(1);
      return;
    }
    // Il conteggio locale può essere vecchio (QR creati in un'altra scheda):
    // l'API resta l'arbitro, e il suo rifiuto apre lo stesso pop-up.
    if (builder.lastErrorCode() === 'QUOTA_EXCEEDED' && chiedeDinamico) setLimiteOpen(true);
  };

  /* La scelta Statico/Dinamico esce dal form e ha un riquadro suo, con le
     due opzioni grandi: è la decisione più importante del primo passo. */
  const campoMode = effectiveType.fields.find((f) => f.name === 'mode' && f.kind === 'radio');
  const tipoSenzaMode = useMemo<QrTypeDefinition>(
    () => ({ ...effectiveType, fields: effectiveType.fields.filter((f) => f.name !== 'mode') }),
    [effectiveType],
  );
  const haCampiVisibili = tipoSenzaMode.fields.some((f) => f.kind !== 'hidden');

  const titoloForm = (formTitle ? tr(formTitle) : tr('Inserisci i dati del tuo QR {tipo}', { tipo: tr(type.name) })).replace(/^\d+\.\s*/, '');

  /* Sotto l'anteprima: il dominio se il contenuto è un link, altrimenti il
     tipo di codice. */
  const urlDigitato = builder.data.url;
  /* Finché l'utente non preme "Prossimo step" (che genera il codice) l'anteprima mostra il QR di esempio
     di DenQr (scansionabile, apre www.denqr.com) con la "D" al centro, anche
     mentre scrive: il suo QR compare solo quando lo genera. */
  const inEsempio = !builder.result;

  const etichettaAnteprima = useMemo(() => {
    if (inEsempio) return 'Esempio · denqr.com';
    const candidato = builder.result?.content ?? (typeof urlDigitato === 'string' ? urlDigitato : '');
    try {
      const u = new URL(candidato);
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.hostname.replace(/^www\./, '');
    } catch {
      /* non è un URL */
    }
    return `QR ${tr(type.name)}`;
  }, [builder.result?.content, urlDigitato, type.name, inEsempio]);

  const statoAnteprima =
    passo === 0 ? (inEsempio ? 'Il tuo QR compare al prossimo step' : 'QR generato') : passo === 1 ? 'Pronto per la personalizzazione' : 'Pronto da scaricare';

  return (
    <>
      <div ref={inizioRef} data-generatore className={cn('space-y-5', className)}>
        <div className={cn(PANNELLO, 'px-5 py-4 md:px-7 md:py-5')}>
          <Stepper steps={PASSI} current={passo} onStepClick={setPasso} />
        </div>

        {/* L'anteprima del codice ha una dimensione propria e non guadagna
            nulla da una colonna larga: resta a destra, stretta e appiccicata. */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* ----------------------- pannello del passo ---------------------- */}
          <div className="space-y-5">
          <div ref={pannelloRef} tabIndex={-1} className={cn(PANNELLO, 'p-5 outline-none md:p-7')}>
            {passo === 0 && (
              <>
                <IntestazionePasso
                  passo={1}
                  titolo={tr("Crea il tuo QR Code")}
                  sottotitolo={
                    tr(formSubtitle) ??
                    (campoMode
                      ? tr('Inserisci i dati del tuo QR {tipo} e scegli se crearlo dinamico o statico.', { tipo: tr(type.name) })
                      : tr('Inserisci i dati del tuo QR {tipo}: l’anteprima si aggiorna mentre scrivi.', { tipo: tr(type.name) }))
                  }
                />

                <div className="mt-6 space-y-4">
                  {haCampiVisibili && (
                    <SezioneBox icon={type.icon} title={tr(titoloForm)}>
                      <QrForm type={tipoSenzaMode} data={builder.data} onChange={cambiaCampo} errors={erroriCampi} />
                    </SezioneBox>
                  )}

                  {campoMode && (
                    <SezioneBox icon={SlidersHorizontal} immagine="/home/builder/tipo.webp" title={tr(campoMode.label)}>
                      <SceltaTipoQr
                        field={campoMode}
                        value={String(builder.data.mode ?? campoMode.defaultValue ?? 'static')}
                        onChange={(v) => cambiaCampo('mode', v)}
                      />
                    </SezioneBox>
                  )}

                  {/* Solo i dinamici passano dalla nostra pagina: è lì che si
                      chiede la password prima di portare a destinazione. */}
                  {campoMode && chiedeDinamico && (
                    <SezioneBox icon={Lock} title={tr("Protezione con password")}>
                      <Toggle
                        checked={builder.data.protect === true}
                        onChange={(v) => cambiaCampo('protect', v)}
                        tone="indigo"
                        label={tr("Chiedi una password prima di aprire il contenuto")}
                        description={tr("Chi scansiona vede una pagina di sblocco su qr.denqr.com. Inclusa dal piano Pro.")}
                      />
                      {builder.data.protect === true && (
                        <Input
                          className="mt-4"
                          label={tr("Password")}
                          type="password"
                          autoComplete="new-password"
                          value={typeof builder.data.protectPassword === 'string' ? builder.data.protectPassword : ''}
                          onChange={(e) => cambiaCampo('protectPassword', e.target.value)}
                          placeholder={tr("Almeno 4 caratteri")}
                          minLength={4}
                          maxLength={72}
                        />
                      )}
                    </SezioneBox>
                  )}

                  {tr(formFooter)}
                </div>

                {builder.status === 'error' && builder.error && (
                  <Alert tone="error" className="mt-5">
                    {traduciErrore(builder.error)}
                  </Alert>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Button
                    variant="primary"
                    size="lg"
                    rounded="input"
                    uppercase={false}
                    loading={builder.status === 'loading'}
                    onClick={() => void generaEAvanza()}
                    iconLeft={<Wand2 size={17} strokeWidth={2.2} />}
                    iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
                  >
                    {tr("Prossimo step")}
                  </Button>
                  <p className="flex max-w-[40ch] items-start gap-1.5 text-label leading-snug text-ink-muted">
                    <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                    {tr("Ti consigliamo un QR dinamico se vuoi monitorare le prestazioni e modificare i dati anche dopo la stampa.")}
                  </p>
                </div>
              </>
            )}

            {passo === 1 && (
              <>
                <QrCustomizer
                  design={builder.design}
                  onChange={builder.updateDesign}
                  layout="tabs"
                  title={tr(customizerTitle) ?? undefined}
                />
                <NavigazionePassi
                  indietro={() => setPasso(0)}
                  avanti={() => setPasso(2)}
                  etichettaAvanti="Vai al download"
                />
              </>
            )}

            {passo === 2 && (
              <>
                <IntestazionePasso
                  passo={3}
                  titolo={tr("Scarica il tuo QR Code")}
                  sottotitolo={tr("Scegli il formato: l’anteprima qui accanto è già il file che ottieni.")}
                />

                {builder.result?.shortUrl && (
                  <p className="mt-5 rounded-input bg-canvas px-3.5 py-2.5 text-label text-ink-muted">
                    {tr("Link breve:")}{' '}
                    <span className="font-semibold text-ink">{builder.result.shortUrl}</span>
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button
                    variant="dark"
                    size="md"
                    rounded="input"
                    iconLeft={<Download size={15} />}
                    onClick={() => (isGuest ? setScaricaUpsellOpen(true) : setDownloadOpen(true))}
                  >
                    {tr("Scarica QR Code")}
                  </Button>
                  {/* I QR dinamici sono salvati nel momento in cui vengono
                      generati (è l'API a crearli): resta solo la scelta della
                      cartella. Gli statici si generano in locale e si salvano
                      con il bottone. Da ospiti il bottone spiega che serve un
                      account. */}
                  {isAuthenticated && builder.result?.persisted ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-label font-semibold text-green-500">
                        <CheckCircle2 size={15} aria-hidden />
                        {tr("Salvato nella dashboard")}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        uppercase={false}
                        className="text-indigo-500"
                        iconLeft={<FolderPlus size={15} />}
                        onClick={() => {
                          setMovedTo(null);
                          setSaveOpen(true);
                        }}
                      >
                        {tr("Sposta in una cartella")}
                      </Button>
                    </>
                  ) : isAuthenticated ? (
                    /* QR statico: generato in locale, si salva solo se lo
                       chiede l'utente (i dinamici sono salvati subito). */
                    <Button
                      variant="ghost"
                      size="sm"
                      uppercase={false}
                      className="text-indigo-500"
                      iconLeft={<FolderPlus size={15} />}
                      loading={builder.status === 'loading'}
                      onClick={() => {
                        void builder.salva().then((qr) => {
                          if (qr?.persisted) {
                            setMovedTo(null);
                            setSaveOpen(true);
                          }
                        });
                      }}
                    >
                      {tr("Salva nella dashboard")}
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      uppercase={false}
                      className="text-indigo-500"
                      iconLeft={<FolderPlus size={15} />}
                      onClick={() => setSalvaUpsellOpen(true)}
                    >
                      {tr("Salva nella dashboard")}
                    </Button>
                  )}
                </div>

                <p role="status" className="mt-2 min-h-4 text-label text-green-500">
                  {builder.lastDownload && tr('File pronto: {file}', { file: builder.lastDownload })}
                </p>

                <NavigazionePassi indietro={() => setPasso(1)} />
              </>
            )}
          </div>

          {passo === 0 && campoMode && (
            <VantaggiDinamico chiedeDinamico={!!chiedeDinamico} className="hidden lg:block" />
          )}
          </div>

          {/* ------------------- anteprima, sempre a fianco ------------------- */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className={cn(PANNELLO, 'p-6')}>
              {/* Intestazione centrata: icona, titolo, sottotitolo, stato. */}
              <div className="flex flex-col items-center text-center">
                <span className="flex size-14 items-center justify-center rounded-[18px] bg-indigo-100 text-indigo-500">
                  <Eye size={26} strokeWidth={2.2} aria-hidden />
                </span>
                <h2 className="mt-3 text-[22px] font-bold tracking-[-0.01em] text-ink">{tr("Anteprima live")}</h2>
                {previewCaption && (
                  <p className="mt-1 text-body text-ink-muted">{tr(previewCaption)}</p>
                )}
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-green-100 px-3 py-1.5 text-label font-semibold text-green-600">
                  <span className="size-2 rounded-pill bg-green-500" aria-hidden />
                  {tr(statoAnteprima)}
                </span>
              </div>

              <div className="mt-6 flex justify-center">
                <div className="relative rounded-[28px] bg-white p-7 shadow-raised ring-1 ring-line">
                  {/* Mirino lime attorno al codice: solo quando il codice non
                      ha già una cornice sua, altrimenti si sommano. */}
                  {builder.design.frame === 'none' && <MirinoOro />}
                  <QrPreview
                    payload={inEsempio ? QR_ESEMPIO_URL : builder.result?.content ?? builder.livePayload}
                    design={inEsempio && !builder.design.logo ? { ...builder.design, logo: LOGO_D } : builder.design}
                    size={196}
                    loading={redrawing || builder.status === 'loading'}
                  />
                </div>
              </div>

              {/* Al passo "Personalizza", con una cornice: scorciatoia per colore e grandezza della scritta. */}
              {passo === 1 && (
                <div className="mt-4 flex justify-center">
                  <PulsanteTestoCornice design={builder.design} />
                </div>
              )}

              <div className="mt-4 flex justify-center">
                <span className="inline-flex max-w-full items-center gap-2 rounded-pill border border-line bg-canvas px-4 py-2 text-body font-semibold text-ink">
                  <Link2 size={16} className="shrink-0 text-indigo-500" aria-hidden />
                  <span className="truncate">{tr(etichettaAnteprima)}</span>
                </span>
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-[18px] border border-line bg-canvas p-4 text-body leading-snug text-ink-muted">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-indigo-100 text-indigo-500">
                  <Info size={17} strokeWidth={2.4} aria-hidden />
                </span>
                <span className="pt-0.5">
                  {tr("L’anteprima usa lo stesso renderer del file scaricato: quello che vedi è esattamente quello che ottieni.")}
                </span>
              </div>

              {campoMode && (
                <VantaggiDinamico chiedeDinamico={!!chiedeDinamico} className="mt-4 lg:hidden" />
              )}
            </div>

            <ul className="grid grid-cols-3 gap-2.5">
              {FIDUCIA.map((f) => (
                <li
                  key={f.titolo}
                  className="group flex flex-col items-center rounded-[22px] border border-line bg-gradient-to-b from-surface to-yellow-100/70 px-2 pt-3 pb-4 text-center shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-yellow-500 hover:shadow-raised"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- icona statica, dimensioni note */}
                  <img
                    src={f.immagine}
                    srcSet={srcSetIcona(f.immagine)}
                    sizes="68px"
                    width={160}
                    height={160}
                    alt=""
                    aria-hidden
                    loading="lazy"
                    decoding="async"
                    className="size-[68px] object-contain drop-shadow-[0_6px_8px_rgba(14,15,12,0.12)] transition-transform duration-200 group-hover:scale-110"
                  />
                  <span className="mt-2 block text-body leading-tight font-bold text-ink">
                    {tr(f.titolo)}
                  </span>
                  <span className="mt-0.5 block text-label leading-snug text-ink-muted">
                    {tr(f.sotto)}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>


      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title={tr("Salva nella dashboard")}
        description={
          isAuthenticated
            ? tr("Il QR Code resta disponibile nella tua area personale.")
            : tr("Serve un account per salvare i QR Code nella dashboard.")
        }
        footer={
          isAuthenticated ? (
            <>
              <Button variant="outline" onClick={() => setSaveOpen(false)}>
                {tr("Chiudi")}
              </Button>
              {builder.result?.persisted && folderId && (
                <Button
                  variant="primary"
                  loading={moving}
                  onClick={async () => {
                    if (!builder.result) return;
                    setMoving(true);
                    try {
                      await api(`/api/v1/qr/${builder.result.id}`, {
                        method: 'PATCH',
                        body: { folderId },
                      });
                      setMovedTo(folderId);
                    } catch {
                      // il messaggio d'errore resta comunque visibile sopra
                    } finally {
                      setMoving(false);
                    }
                  }}
                >
                  {tr("Sposta nella cartella")}
                </Button>
              )}
            </>
          ) : (
            <>
              <ButtonLink to="/login" variant="outline">
                {tr("Accedi")}
              </ButtonLink>
              <ButtonLink to="/registrati" variant="primary">
                {tr("Crea un account gratis")}
              </ButtonLink>
            </>
          )
        }
      >
        {!isAuthenticated ? (
          <Alert tone="info" title={tr("Il tuo QR Code è pronto")}>
            {tr("Per scaricarlo, ritrovarlo nella dashboard e organizzarlo in cartelle crea un account gratuito: il codice resta qui ad aspettarti, con i dati che hai già inserito.")}
          </Alert>
        ) : builder.result?.persisted ? (
          <div className="space-y-4">
            <Alert tone="success" title={tr("QR Code salvato")}>
              “{tr(builder.result.name)}{tr("” è già nella sezione “I miei QR Code” della dashboard.")}
            </Alert>
            {folders.length > 0 && (
              <Select
                label={tr("Sposta in una cartella (opzionale)")}
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                placeholder={tr("Nessuna cartella")}
                options={folders.map((f) => ({ value: f.id, label: `${f.name} (${f.count})` }))}
              />
            )}
            {movedTo && (
              <p className="text-label text-green-500">
                {tr("Spostato in “")}{tr(folders.find((f) => f.id === movedTo)?.name)}”.
              </p>
            )}
          </div>
        ) : (
          <p className="text-body text-ink-muted">{tr("Generazione in corso…")}</p>
        )}
      </Modal>

      <SalvaDashboardUpsell open={salvaUpsellOpen} onClose={() => setSalvaUpsellOpen(false)} />
      <SalvaDashboardUpsell motivo="scarica" open={scaricaUpsellOpen} onClose={() => setScaricaUpsellOpen(false)} />

      <DownloadDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        nome={builder.result?.name ?? type.name}
        contenuto={builder.result?.content}
        design={builder.design}
        loading={builder.downloading !== null}
        formatiDisponibili={
          /* Un QR statico non ancora salvato si esporta in locale: solo PNG e
             SVG. PDF ed EPS li produce il server dopo "Salva nella dashboard". */
          builder.result?.persisted
            ? ((me?.entitlements?.features as { download_formats?: DownloadFormat[] } | undefined)
                ?.download_formats ?? ['png', 'svg'])
            : ['png', 'svg']
        }
        onFormatoBloccato={(f) =>
          setBloccata(
            !me
              ? {
                  titolo: tr('Serve un account per scaricare in {formato}', { formato: f.toUpperCase() }),
                  testo: 'PDF ed EPS vengono generati dal server per un tuo QR salvato: registrati gratis e ritrovi anche tutti i tuoi codici nella dashboard.',
                  motivo: 'registrati',
                }
              : {
                  titolo: tr('Il formato {formato} è dei piani a pagamento', { formato: f.toUpperCase() }),
                  testo:
                    f === 'pdf'
                      ? 'Il PDF pronto da stampare è incluso dal piano Starter in su. PNG e SVG restano sempre disponibili.'
                      : 'L’EPS per tipografie e Illustrator è incluso dal piano Pro in su.',
                  motivo: 'piano',
                },
          )
        }
        onDownload={async (format, size) => {
          const ok = await builder.download(format, size, isAuthenticated);
          setDownloadOpen(false);
          /* QR dinamico di un utente registrato: è già nella dashboard, quindi
             dopo il download si va a "I miei QR Code", dove ritrova questo e i
             codici creati prima. Lo statico (e l'ospite) scarica e resta qui. */
          if (ok && isAuthenticated && chiedeDinamico && builder.result?.persisted) {
            window.setTimeout(() => router.push('/dashboard/qr-code'), 700);
          }
        }}
      />

      <DynamicQrUpsell
        open={upsellOpen}
        onClose={() => setUpsellOpen(false)}
        motivo={tipoRiservato ? 'tipo' : 'dinamico'}
      />

      <LimiteDinamiciDialog
        open={limiteOpen}
        onClose={() => setLimiteOpen(false)}
        piano={me?.entitlements?.planName ?? 'Free'}
        limite={quotaDinamici?.limit ?? 3}
      />

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />

    </>
  );
}

const VANTAGGI_DINAMICO: { titolo: string; testo: string; icona: LucideIcon }[] = [
  { titolo: 'Modifica il contenuto anche dopo la stampa', testo: 'Aggiorna link, testi o file quando vuoi.', icona: RefreshCw },
  { titolo: 'Traccia le scansioni', testo: 'Scopri quante persone lo scansionano e da dove.', icona: ScanLine },
  { titolo: 'Statistiche in tempo reale', testo: 'Dati sempre aggiornati, giorno per giorno.', icona: BarChart3 },
  { titolo: 'Maggiore flessibilità', testo: 'Un solo QR stampato, tanti contenuti possibili.', icona: Layers },
];

/** Riquadro dei vantaggi del QR dinamico: pannello verde scuro, 4 tessere. */
function VantaggiDinamico({ chiedeDinamico, className }: { chiedeDinamico: boolean; className?: string }) {
  const tr = useT();
  return (
    <section className={cn('relative overflow-hidden rounded-panel bg-ink-deep p-6 text-white sm:p-8', className)}>
      <IconaBuilder
        src="/home/builder/dinamico.webp"
        size={96}
        className="pointer-events-none absolute -top-2 right-4 opacity-95 sm:right-8"
      />
      <h3 className="max-w-[22ch] pr-24 font-display-wise text-[30px] leading-[0.95] uppercase sm:text-[36px]">
        {chiedeDinamico ? tr("Il tuo QR dinamico include") : tr("Perché scegliere un QR dinamico?")}
      </h3>
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {VANTAGGI_DINAMICO.map(({ titolo, testo, icona: Icona }) => (
          <li key={titolo} className="rounded-[20px] bg-white/[0.07] p-4 ring-1 ring-white/10">
            <span className="flex size-10 items-center justify-center rounded-pill bg-yellow-500 text-ink">
              <Icona size={19} strokeWidth={2.4} aria-hidden />
            </span>
            <p className="mt-3 text-body font-semibold">{tr(titolo)}</p>
            <p className="mt-1 text-label leading-snug text-white/75">{tr(testo)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Icone 3D generate con l'API Higgsfield (`/public/home/fiducia`), stessa
   famiglia di quelle dei tipi di QR: lime e verde scuro, senza testo. */
const FIDUCIA: { immagine: string; titolo: string; sotto: string }[] = [
  { immagine: '/home/fiducia/sicuro.webp', titolo: 'Sicuro', sotto: 'e affidabile' },
  { immagine: '/home/fiducia/assistenza.webp', titolo: 'Assistenza', sotto: 'rapida' },
  { immagine: '/home/fiducia/fianco.webp', titolo: 'Sempre', sotto: 'al tuo fianco' },
];

/** Pillola "Step N di 3" + titolo grande + sottotitolo, in testa al pannello. */
function IntestazionePasso({
  passo,
  titolo,
  sottotitolo,
}: {
  passo: number;
  titolo: string;
  sottotitolo?: string;
}) {
  const tr = useT();
  return (
    <div>
      <span className="inline-flex rounded-pill bg-yellow-100 px-3 py-1 text-label font-bold text-yellow-600">
        {tr("Step")}{' '}{tr(passo)}{' '}{tr("di 3")}
      </span>
      <h2 className="mt-3 text-display-card text-ink">
        {tr(titolo)}
      </h2>
      {sottotitolo && (
        <p className="mt-1.5 max-w-[62ch] text-body leading-snug text-ink-muted">{tr(sottotitolo)}</p>
      )}
    </div>
  );
}

/**
 * Pannelli del generatore (passi, barra dei passi, anteprima): bordo deciso e
 * ombra morbida, perché si staccano dalla pagina chiara. Prima erano card con
 * il bordo dei divisori (#ebece8) su fondo #fbfbfb: si confondevano con lo
 * sfondo e non si capiva dove cominciava il generatore.
 */
const PANNELLO =
  'rounded-panel border border-line-strong bg-surface shadow-[0_18px_44px_-22px_rgba(12,27,41,0.28)]';

/** Riquadro di sezione con icona oro e titolo, dentro al pannello del passo:
    fondo appena colorato, così campi e scelte (bianchi) risaltano. */
function SezioneBox({
  icon: Icon,
  immagine,
  title,
  children,
}: {
  icon: LucideIcon;
  /** Icona 3D al posto del quadratino con l'icona piatta. */
  immagine?: string;
  title: string;
  children: ReactNode;
}) {
  const tr = useT();
  return (
    <section className="rounded-card border border-line bg-[#f5f7f2] p-5">
      <header className="mb-4 flex items-center gap-3">
        {immagine ? (
          <IconaBuilder src={immagine} size={44} />
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-yellow-100 text-yellow-600">
            <Icon size={18} strokeWidth={2.2} aria-hidden />
          </span>
        )}
        <h3 className="text-body-lg font-bold text-ink">{tr(title)}</h3>
      </header>
      {children}
    </section>
  );
}

/** Icona 3D del builder (`/public/home/builder`, API Higgsfield). */
function IconaBuilder({ src, size, className }: { src: string; size: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- icona statica, dimensioni note
    <img
      src={src}
      srcSet={srcSetIcona(src)}
      sizes={`${size}px`}
      width={160}
      height={160}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      style={{ width: size, height: size }}
      className={cn(
        'shrink-0 object-contain drop-shadow-[0_6px_8px_rgba(14,15,12,0.12)]',
        className,
      )}
    />
  );
}

/**
 * Scelta Dinamico/Statico a due riquadri grandi. Statico a sinistra,
 * dinamico a destra con la corona. Le descrizioni sono fisse perché la
 * differenza è sempre la stessa, qualunque sia il tipo.
 */
function SceltaTipoQr({
  field,
  value,
  onChange,
}: {
  field: QrFieldSchema;
  value: string;
  onChange: (value: string) => void;
}) {
  const tr = useT();
  const opzioni = [...(field.options ?? [])].sort((a) => (a.value === 'static' ? -1 : 1));

  return (
    <div role="radiogroup" aria-label={tr(field.label)} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {opzioni.map((o) => {
        const dinamico = o.value === 'dynamic';
        const checked = o.value === value;
        return (
          <label
            key={o.value}
            className={cn(
              'relative flex cursor-pointer flex-col gap-3 rounded-[20px] border-2 p-5 transition-all duration-150',
              'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-yellow-500/35',
              checked
                ? 'border-ink bg-surface shadow-card'
                : 'border-line bg-canvas/60 hover:border-ink-subtle hover:bg-surface',
            )}
          >
            <input
              type="radio"
              name={field.name}
              value={o.value}
              checked={checked}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />

            <span className="flex items-start justify-between">
              <IconaBuilder
                src={dinamico ? '/home/builder/dinamico.webp' : '/home/builder/statico.webp'}
                size={64}
                className={cn(
                  'transition-all duration-200',
                  checked ? 'scale-100' : 'scale-95 opacity-60 grayscale-[0.5]',
                )}
              />
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-pill border-2 transition-colors',
                  checked ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface',
                )}
                aria-hidden
              >
                {checked && <Check size={13} strokeWidth={3.2} />}
              </span>
            </span>

            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[17px] leading-tight font-bold text-ink">
                {tr(o.label)}
                {dinamico && (
                  <Crown size={15} className="text-yellow-500" fill="currentColor" aria-hidden />
                )}
              </span>
              <span className="mt-1.5 block text-body leading-snug text-ink-muted">
                {dinamico
                  ? tr("Modificabile, tracciabile e con statistiche.")
                  : tr("Link permanente, senza statistiche.")}
              </span>
            </span>

            {/* Il 3 riprende il fallback già in uso per `LimiteDinamiciDialog`
                (`quotaDinamici?.limit ?? 3`), non è un numero nuovo. La nota
                sulla carta toglie il dubbio che la corona voglia dire "a
                pagamento". Per lo statico: gratuito e senza scadenza, come
                scritto nella mail di benvenuto. */}
            <span className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-pill bg-yellow-100 px-3 py-1.5 text-label font-semibold text-ink-deep">
              <Check size={13} strokeWidth={3} aria-hidden />
              {dinamico ? tr("Gratis fino a 3, senza carta di credito") : tr("Gratis, senza limiti e non scade")}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** Quattro angoli lime attorno al riquadro dell'anteprima. */
function MirinoOro() {
  const base = 'pointer-events-none absolute size-6 border-yellow-500';
  return (
    <>
      <span className={cn(base, 'top-2 left-2 rounded-tl-[6px] border-t-[3px] border-l-[3px]')} aria-hidden />
      <span className={cn(base, 'top-2 right-2 rounded-tr-[6px] border-t-[3px] border-r-[3px]')} aria-hidden />
      <span className={cn(base, 'bottom-2 left-2 rounded-bl-[6px] border-b-[3px] border-l-[3px]')} aria-hidden />
      <span className={cn(base, 'right-2 bottom-2 rounded-br-[6px] border-r-[3px] border-b-[3px]')} aria-hidden />
    </>
  );
}

/**
 * Barra "Indietro / Avanti" in fondo al pannello del passo.
 * Senza `avanti` mostra solo il ritorno: l'ultimo passo non ha un dopo.
 */
function NavigazionePassi({
  indietro,
  avanti,
  etichettaAvanti = 'Avanti',
}: {
  indietro: () => void;
  avanti?: () => void;
  etichettaAvanti?: string;
}) {
  const tr = useT();
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
      <Button
        variant="outline"
        size="lg"
        rounded="input"
        uppercase={false}
        onClick={indietro}
        iconLeft={<ArrowLeft size={16} strokeWidth={2.5} />}
      >
        {tr("Indietro")}
      </Button>
      {avanti && (
        <Button
          variant="primary"
          size="lg"
          rounded="input"
          onClick={avanti}
          iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
        >
          {tr(etichettaAvanti)}
        </Button>
      )}
    </div>
  );
}
