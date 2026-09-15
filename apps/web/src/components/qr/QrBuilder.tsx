'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, FolderPlus, Info, ScanLine } from 'lucide-react';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useSession } from '@/hooks/useSession';
import { Card } from '@/components/ui/Card';
import { ButtonLink, Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Field';
import { Stepper } from '@/components/ui/Stepper';
import { QrForm } from './QrForm';
import { QrPreview } from './QrPreview';
import { QrCustomizer } from './QrCustomizer';
import { DynamicQrUpsell } from './DynamicQrUpsell';
import { LimiteDinamiciDialog } from './LimiteDinamiciDialog';
import { SalvaDashboardUpsell } from './SalvaDashboardUpsell';
import { DownloadDialog } from './DownloadDialog';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';
import { api } from '@/lib/api';
import { listFolders, type ApiFolder } from '@/services/foldersService';
import type { DownloadFormat } from '@/services/qrService';
import { cn } from '@/utils/cn';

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
  /** Sottoinsieme e ordine dei campi da mostrare. */
  fieldNames,
  /** `full` = Scarica + PNG/SVG/PDF + salva · `scan` = solo "Scansionami". */
  previewActions = 'full',
  previewBrackets = true,
  customizerTitle,
  className,
}: {
  type: QrTypeDefinition;
  formTitle?: string;
  formSubtitle?: string;
  previewCaption?: string;
  formFooter?: React.ReactNode;
  fieldNames?: string[];
  previewActions?: 'full' | 'scan';
  /** Cornice a mirino rossa attorno all'anteprima (assente nella home). */
  previewBrackets?: boolean;
  customizerTitle?: string;
  className?: string;
}) {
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
   * regola inventata qui: le statistiche sono incluse dal piano gratuito ma
   * vogliono un account e un codice dinamico (uno statico non passa da noi,
   * quindi non c'è niente da contare); la password è `password_protection`,
   * che è falsa su free e starter.
   */
  const funzioni = me?.entitlements?.features as Record<string, unknown> | undefined;

  const perchePuoiNo = (nome: string): FunzioneBloccata | null => {
    if (sessionStatus !== 'unauthenticated' && !me) return null; // sessione ancora ignota

    if (nome === 'track') {
      if (!me) {
        return {
          titolo: 'Serve un account per tracciare le scansioni',
          testo:
            'Le statistiche vivono nella tua dashboard: contiamo le scansioni sul link che passa dai nostri server, quindi serve un profilo a cui legarle. È incluso anche nel piano gratuito.',
          motivo: 'registrati',
        };
      }
      if (!chiedeDinamico) {
        return {
          titolo: 'Le statistiche vogliono un QR dinamico',
          testo:
            'Un QR statico porta il tuo indirizzo dentro al codice e non passa dai nostri server: non c’è nulla da contare. Con un QR dinamico ogni scansione viene registrata.',
          motivo: 'dinamico',
        };
      }
      return null;
    }

    if (nome === 'password') {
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

  return (
    <>
      <Card padding="none" radius="card" className={cn('overflow-hidden', className)}>
        <div className="border-b border-line px-5 py-4 md:px-6">
          <Stepper steps={PASSI} current={passo} onStepClick={setPasso} />
        </div>

        {/* Stessa scelta della vCard: l'anteprima del codice ha una
            dimensione propria e non guadagna nulla da una colonna larga. */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] lg:divide-x lg:divide-y-0">
          {/* ----------------------- pannello del passo ---------------------- */}
          <div className="p-5 md:p-6">
            {passo === 0 && (
              <>
                <h2 className="text-[17px] font-bold text-ink">
                  {(formTitle ?? `Inserisci i dati del tuo QR ${type.name}`).replace(/^\d+\.\s*/, '')}
                </h2>
                {formSubtitle && (
                  <p className="mt-1.5 text-[13px] text-ink-muted">{formSubtitle}</p>
                )}

                <div className="mt-5">
                  <QrForm type={effectiveType} data={builder.data} onChange={cambiaCampo} />
                </div>

                {formFooter && <div className="mt-5">{formFooter}</div>}

                {builder.status === 'error' && builder.error && (
                  <Alert tone="error" className="mt-5">
                    {builder.error}
                  </Alert>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    size="md"
                    loading={builder.status === 'loading'}
                    onClick={() => void generaEAvanza()}
                    iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
                  >
                    Genera QR Code
                  </Button>
                  <p className="flex items-start gap-1.5 text-[12.5px] leading-snug text-ink-muted">
                    <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                    Ti consigliamo un QR dinamico se vuoi monitorare le
                    prestazioni e modificare i dati anche dopo la stampa.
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
                  title={customizerTitle ?? undefined}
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
                <h2 className="text-[17px] font-bold text-ink">Scarica il tuo QR Code</h2>
                <p className="mt-1.5 text-[13px] text-ink-muted">
                  Scegli il formato: l’anteprima qui accanto è già il file che ottieni.
                </p>

                {builder.result?.shortUrl && (
                  <p className="mt-5 rounded-input bg-canvas px-3.5 py-2.5 text-[12.5px] text-ink-muted">
                    Link breve:{' '}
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
                    Scarica QR Code
                  </Button>
                  {/* I QR dinamici sono salvati nel momento in cui vengono
                      generati (è l'API a crearli): resta solo la scelta della
                      cartella. Gli statici si generano in locale e si salvano
                      con il bottone. Da ospiti il bottone spiega che serve un
                      account. */}
                  {isAuthenticated && builder.result?.persisted ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-green-500">
                        <CheckCircle2 size={15} aria-hidden />
                        Salvato nella dashboard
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
                        Sposta in una cartella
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
                      Salva nella dashboard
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
                      Salva nella dashboard
                    </Button>
                  )}
                </div>

                <p role="status" className="mt-2 min-h-4 text-[12px] text-green-500">
                  {builder.lastDownload && `File pronto: ${builder.lastDownload}`}
                </p>

                <NavigazionePassi indietro={() => setPasso(1)} />
              </>
            )}
          </div>

          {/* ------------------- anteprima, sempre a fianco ------------------- */}
          <div className="border-t border-line p-5 lg:border-t-0 md:p-6">
            <div className="lg:sticky lg:top-24">
              <h2 className="text-center text-[15px] font-bold tracking-[0.02em] text-ink uppercase">
                Anteprima
              </h2>
              {previewCaption && (
                <p className="mt-1.5 text-center text-[12.5px] text-ink-muted">{previewCaption}</p>
              )}

              <div className="my-6 flex justify-center">
                <QrPreview
                  payload={builder.result?.content ?? builder.livePayload}
                  design={builder.design}
                  size={216}
                  showBrackets={previewBrackets}
                  loading={redrawing || builder.status === 'loading'}
                />
              </div>

              {previewActions === 'scan' ? (
                <Button
                  variant="dark"
                  size="md"
                  fullWidth
                  rounded="input"
                  loading={builder.status === 'loading'}
                  iconLeft={<ScanLine size={15} />}
                  onClick={() => void generaEAvanza()}
                >
                  Scansionami
                </Button>
              ) : (
                <p className="flex items-start gap-2 text-[12px] leading-snug text-ink-subtle">
                  <Info size={13} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden />
                  L’anteprima usa lo stesso renderer del file scaricato: quello
                  che vedi è esattamente quello che ottieni.
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>


      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Salva nella dashboard"
        description={
          isAuthenticated
            ? 'Il QR Code resta disponibile nella tua area personale.'
            : 'Serve un account per salvare i QR Code nella dashboard.'
        }
        footer={
          isAuthenticated ? (
            <>
              <Button variant="outline" onClick={() => setSaveOpen(false)}>
                Chiudi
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
                  Sposta nella cartella
                </Button>
              )}
            </>
          ) : (
            <>
              <ButtonLink to="/login" variant="outline">
                Accedi
              </ButtonLink>
              <ButtonLink to="/registrati" variant="primary">
                Crea un account gratis
              </ButtonLink>
            </>
          )
        }
      >
        {!isAuthenticated ? (
          <Alert tone="info" title="Il tuo QR Code è pronto">
            Per scaricarlo, ritrovarlo nella dashboard e organizzarlo in
            cartelle crea un account gratuito: il codice resta qui ad
            aspettarti, con i dati che hai già inserito.
          </Alert>
        ) : builder.result?.persisted ? (
          <div className="space-y-4">
            <Alert tone="success" title="QR Code salvato">
              “{builder.result.name}” è già nella sezione “I miei QR Code”
              della dashboard.
            </Alert>
            {folders.length > 0 && (
              <Select
                label="Sposta in una cartella (opzionale)"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                placeholder="Nessuna cartella"
                options={folders.map((f) => ({ value: f.id, label: `${f.name} (${f.count})` }))}
              />
            )}
            {movedTo && (
              <p className="text-[12.5px] text-green-500">
                Spostato in “{folders.find((f) => f.id === movedTo)?.name}”.
              </p>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-ink-muted">Generazione in corso…</p>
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
                  titolo: `Serve un account per scaricare in ${f.toUpperCase()}`,
                  testo: 'PDF ed EPS vengono generati dal server per un tuo QR salvato: registrati gratis e ritrovi anche tutti i tuoi codici nella dashboard.',
                  motivo: 'registrati',
                }
              : {
                  titolo: `Il formato ${f.toUpperCase()} è dei piani a pagamento`,
                  testo:
                    f === 'pdf'
                      ? 'Il PDF pronto da stampare è incluso dal piano Starter in su. PNG e SVG restano sempre disponibili.'
                      : 'L’EPS per tipografie e Illustrator è incluso dal piano Pro in su.',
                  motivo: 'piano',
                },
          )
        }
        onDownload={async (format, size) => {
          await builder.download(format, size, isAuthenticated);
          setDownloadOpen(false);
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
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button
        variant="outline"
        size="md"
        rounded="input"
        uppercase={false}
        onClick={indietro}
        iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}
      >
        Indietro
      </Button>
      {avanti && (
        <Button
          variant="primary"
          size="md"
          onClick={avanti}
          iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
        >
          {etichettaAvanti}
        </Button>
      )}
    </div>
  );
}
