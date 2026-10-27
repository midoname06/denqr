'use client';

import { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, Info, Linkedin, Trash2, Upload } from 'lucide-react';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { useQrBuilder } from '@/hooks/useQrBuilder';
import { useScorriAlPasso } from '@/hooks/useScorriAlPasso';
import { useSession } from '@/hooks/useSession';
import { Card } from '@/components/ui/Card';
import { Stepper } from '@/components/ui/Stepper';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { QrPreview } from './QrPreview';
import { CampoTelefono } from './CampoTelefono';
import { SalvaDashboardUpsell } from './SalvaDashboardUpsell';
import { PulsanteTestoCornice, QrCustomizer } from './QrCustomizer';
import type { DownloadFormat } from '@/services/qrService';
import { BRAND_LOGOS } from '@/mock/brandLogos';
import { uploadImmagine } from '@/services/filesService';
import { friendlyError } from '@/lib/api';
import { erroreFormato } from '@/lib/validazione';
import { CARD_TEMPLATES, DEFAULT_CARD_COLOR, DEFAULT_CARD_GRADIENT } from './VCardTemplates';
import type { CardTemplate } from './VCardTemplates';
import { VCardPreview } from './VCardPreview';
import { FunzionePremiumDialog, type FunzioneBloccata } from './FunzionePremiumDialog';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Una voce dell'array `social` dello schema vCard. */
interface Social {
  label: string;
  url: string;
}

/**
 * Reti mostrate nella riga di icone.
 *
 * Quasi tutte hanno il badge ufficiale in `BRAND_LOGOS` (generato da Simple
 * Icons). LinkedIn no: Simple Icons l'ha rimossa per ragioni di marchio,
 * quindi il badge se lo disegna qui col glifo di lucide sul blu ufficiale —
 * stessa forma e stessa dimensione degli altri, così la riga resta uniforme.
 */
const RETI: { id: string; label: string; placeholder: string }[] = [
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/…' },
  { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/…' },
  { id: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/…' },
  { id: 'x', label: 'X', placeholder: 'https://x.com/…' },
  { id: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/39…' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@…' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@…' },
  { id: 'telegram', label: 'Telegram', placeholder: 'https://t.me/…' },
  { id: 'pinterest', label: 'Pinterest', placeholder: 'https://pinterest.com/…' },
];

const LOGO_DI = new Map(BRAND_LOGOS.map((b) => [b.id, b]));

const FORMATI: DownloadFormat[] = ['png', 'svg', 'pdf'];

/**
 * Il biglietto d'esempio della galleria.
 *
 * Volutamente generico — "Il tuo nome", non i dati di chi sta compilando:
 * qui si sceglie *la forma*, e un campione neutro la mostra piena anche a
 * form vuoto. I dati veri stanno nell'anteprima del Passo 2.
 */
const ESEMPIO: Record<string, unknown> = {
  firstName: 'Il tuo',
  lastName: 'nome',
  role: 'Ruolo',
  company: 'Azienda',
  note: 'Descrizione personale',
  mobile: 'Cellulare',
  phone: 'Telefono',
  email: 'Email',
  website: 'Sito web',
};

/** Ritratti d'esempio, uno per modello (generati per la galleria). */
const RITRATTI = [
  '/vcard/ritratto-1.webp',
  '/vcard/ritratto-2.webp',
  '/vcard/ritratto-4.webp',
  '/vcard/ritratto-5.webp',
];

/** Il badge quadrato di una rete, uguale per tutte. */
function BadgeRete({ id, spento }: { id: string; spento: boolean }) {
  const logo = LOGO_DI.get(id);
  const comune = cn(
    'size-9 rounded-[7px] transition-all',
    spento && 'opacity-40 grayscale group-hover:opacity-75 group-hover:grayscale-0',
  );
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element -- data URI, non un file remoto
    return <img src={logo.src} alt="" aria-hidden className={comune} />;
  }
  return (
    <span
      aria-hidden
      className={cn(comune, 'flex items-center justify-center bg-[#0A66C2] text-white')}
    >
      <Linkedin size={19} strokeWidth={2.2} />
    </span>
  );
}

/**
 * VCardBuilder — la pagina vCard nella sua forma a due passi.
 *
 * Non usa `QrBuilder`: quello è pensato per un QR con un contenuto breve e
 * un pannello di personalizzazione del *codice*. Qui il prodotto è la
 * pagina-biglietto che si apre scansionando (`hostedPage: true`), quindi il
 * disegno da scegliere è quello della card, non quello del QR — e la scelta
 * del modello viene prima dei dati, non dopo.
 */
export function VCardBuilder({ type }: { type: QrTypeDefinition }) {
  const tr = useT();
  const builder = useQrBuilder(type);
  const { status: sessionStatus, me } = useSession({ redirect: false });
  const dato = (nome: string) => {
    const v = builder.data[nome];
    return typeof v === 'string' ? v : '';
  };
  const campo = (nome: string) => ({
    value: dato(nome),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      builder.setField(nome, e.target.value),
  });

  const modello = (dato('cardTemplate') || 'classico') as CardTemplate;
  const colore = dato('cardColor') || DEFAULT_CARD_COLOR;
  const gradiente = dato('cardGradient');

  const social = (builder.data.social as Social[] | undefined) ?? [];
  /* Quali reti hanno il campo aperto. Sta qui e non in `social` perché una
     rete appena aperta ha ancora l'URL vuoto: metterla subito nei dati
     significherebbe scrivere nel vCard una riga social senza indirizzo. */
  const [reti, setReti] = useState<string[]>(() => social.map((s) => s.label));
  const [formato, setFormato] = useState<DownloadFormat>('png');
  const [scaricaUpsellOpen, setScaricaUpsellOpen] = useState(false);
  const [caricando, setCaricando] = useState(false);
  const [erroreFoto, setErroreFoto] = useState<string | null>(null);
  const [bloccata, setBloccata] = useState<FunzioneBloccata | null>(null);

  /* Il caricamento immagini è una funzione di piano: `file_upload_max_bytes`
     vale 0 sul gratuito e 10 MB dallo Starter in su. Meglio dirlo prima di
     aprire il selettore, invece di far scegliere un file e poi rifiutarlo
     con un errore del server. */
  const limiteUpload = Number(
    (me?.entitlements?.features as Record<string, unknown> | undefined)?.file_upload_max_bytes ?? 0,
  );
  const puoCaricare = Boolean(me) && limiteUpload > 0;

  const perchePuoiNo = (): FunzioneBloccata | null => {
    if (sessionStatus !== 'unauthenticated' && !me) return null; // sessione ignota
    if (!me) {
      return {
        titolo: 'Serve un account per caricare la foto',
        testo:
          'L’immagine viene salvata insieme al tuo biglietto, quindi ha bisogno di un profilo a cui appartenere.',
        motivo: 'registrati',
      };
    }
    if (limiteUpload <= 0) {
      return {
        titolo: 'Il caricamento immagini parte dal piano Starter',
        testo:
          'Il piano gratuito non include spazio di archiviazione. Dallo Starter puoi caricare immagini fino a 10 MB e usarle come foto del biglietto.',
        motivo: 'piano',
      };
    }
    return null;
  };

  /** Carica l'immagine scelta e ne mette l'indirizzo nel campo `photo`. */
  const caricaFoto = async (file: File) => {
    setErroreFoto(null);
    setCaricando(true);
    try {
      const salvata = await uploadImmagine(file);
      builder.setField('photo', salvata.url);
    } catch (e) {
      setErroreFoto(friendlyError(e, 'Caricamento non riuscito. Riprova.'));
    } finally {
      setCaricando(false);
    }
  };
  const uid = useId();
  /** Passo visibile: 0 modello · 1 dati · 2 personalizza · 3 scarica. */
  const [passo, setPasso] = useState(0);
  const inizioRef = useRef<HTMLDivElement>(null);
  useScorriAlPasso(passo, inizioRef);

  const PASSI = [
    { label: 'Modello', description: 'Aspetto della card' },
    { label: 'Dati', description: 'I tuoi contatti' },
    { label: 'Personalizza', description: 'Disegno del codice' },
    { label: 'Scarica', description: 'Formato e file' },
  ];

  /* Il cancello "prima genera" non è un avviso da intercettare: è la
     struttura del percorso. L'unico modo per arrivare a "Personalizza" è
     passare dal pulsante che genera. */
  const generaEAvanza = async () => {
    const qr = await builder.generate();
    if (qr) setPasso(2);
  };

  const urlDi = (id: string) => social.find((s) => s.label === id)?.url ?? '';
  const scriviUrl = (id: string, url: string) => {
    const altri = social.filter((s) => s.label !== id);
    builder.setField('social', url.trim() ? [...altri, { label: id, url }] : altri);
  };
  const commutaRete = (id: string) => {
    if (reti.includes(id)) {
      setReti(reti.filter((r) => r !== id));
      scriviUrl(id, '');
      return;
    }
    setReti([...reti, id]);
  };

  return (
    <>
      <Card padding="none" radius="card" className="overflow-clip">
        <div ref={inizioRef} className="border-b border-line px-5 py-4 md:px-6">
          <Stepper steps={PASSI} current={passo} onStepClick={setPasso} />
        </div>

        {/* La colonna di sinistra tiene il passo corrente e al Passo 1 deve
            ospitare cinque biglietti affiancati: l'anteprima resta a destra
            ma stretta, con una larghezza massima, altrimenti si mangia lo
            spazio dei modelli e le card vengono tagliate. */}
        {/* Colonna dell'anteprima a larghezza FISSA, non in frazioni: il
            telefono è 248px e non cresce, quindi una colonna proporzionale
            gli costruisce attorno solo margine vuoto. Tutto lo spazio che
            avanza va ai modelli, che invece ne hanno bisogno. */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:divide-x lg:divide-y-0">
          {/* ----------------------- pannello del passo ---------------------- */}
          <div className="p-5 md:p-6">
            {passo === 0 && (
              <>
                <h2 className="text-[17px] font-bold text-ink">{tr("Scegli un modello")}</h2>
                <p className="mt-1.5 text-body text-ink-muted">
                  {tr("È l’aspetto della pagina-biglietto che si apre scansionando il codice.")}
                </p>
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARD_TEMPLATES.map((t, i) => {
            const scelto = modello === t.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => builder.setField('cardTemplate', t.id)}
                  aria-pressed={scelto}
                  className={cn(
                    'group flex w-full flex-col items-center gap-3 rounded-card border-2 p-3 transition-all',
                    scelto
                      ? 'border-indigo-500 bg-indigo-100/40 shadow-card'
                      : 'border-line hover:border-ink-subtle hover:shadow-card',
                  )}
                >
                  {/* Miniatura: la stessa card dell'anteprima grande, con
                      un campione neutro al posto dei dati veri — qui si
                      sceglie la forma, non si controlla il contenuto. */}
                  <span className="block h-[400px] w-full overflow-hidden rounded-input bg-white">
                    {/* `scala` rimpicciolisce il contenuto della card, non solo
                        il riquadro: senza, testi e righe restano a grandezza
                        piena e nella miniatura vengono tagliati a metà. */}
                    <VCardPreview
                      data={{ ...Object.fromEntries(Object.entries(ESEMPIO).map(([k, v]) => [k, tr(v)])), cardTemplate: t.id, cardColor: colore, cardGradient: gradiente }}
                      photo={RITRATTI[i]}
                      scala={0.92}
                      className="[&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none"
                    />
                  </span>
                  <span
                    className={cn(
                      'flex items-center gap-1.5 text-label font-semibold',
                      scelto ? 'text-indigo-500' : 'text-ink-muted',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'flex size-4 items-center justify-center rounded-pill border-2',
                        scelto ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-line-strong',
                      )}
                    >
                      {scelto && <Check size={10} strokeWidth={3.5} />}
                    </span>
                    {tr(t.label)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

                <div className="mt-7 flex border-t border-line pt-5">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => setPasso(1)}
                    iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
                  >
                    {tr("Inserisci i dati")}
                  </Button>
                </div>
              </>
            )}

            {passo === 1 && (
              <>
                <h2 className="text-[17px] font-bold text-ink">
                  {tr("Completa l’inserimento dei dati del vCard")}
                </h2>
            {/* Impaginazione compatta, come i generatori più usati: sezioni
                affiancate a due a due e campi senza etichetta sopra (il nome
                del campo sta dentro, e per gli screen reader in aria-label).
                Così tutto il form sta in poco spazio e mentre si scrive
                l'anteprima a destra resta sempre in vista. */}
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-x-5 gap-y-6 md:grid-cols-2">
                <Sezione titolo={tr("Il tuo nome")}>
                  <Campo nome="Nome *" required {...campo('firstName')} />
                  <Campo nome="Cognome *" required {...campo('lastName')} />
                  <Campo nome="Sito web (https://)" type="url" largo controllo="url" errore={builder.status === 'error' ? builder.erroriFormato.website : undefined} {...campo('website')} />
                </Sezione>

                <Sezione titolo={tr("Organizzazione")}>
                  <Campo nome="Nome dell’azienda" largo {...campo('company')} />
                  <Campo nome="Posizione" largo {...campo('role')} />
                </Sezione>

                <Sezione titolo={tr("Contatti")}>
                  <CampoTel etichetta={tr("Cellulare")} placeholder="333 123 4567" largo valore={dato('mobile')} onChange={(v) => builder.setField('mobile', v)} />
                  <CampoTel etichetta={tr("Telefono lavoro")} placeholder="02 1234 5678" largo valore={dato('phone')} onChange={(v) => builder.setField('phone', v)} />
                  <CampoTel etichetta={tr("Fax")} placeholder="02 1234 5679" largo valore={dato('fax')} onChange={(v) => builder.setField('fax', v)} />
                  <Campo nome="Email (nome@esempio.it)" type="email" largo controllo="email" errore={builder.status === 'error' ? builder.erroriFormato.email : undefined} {...campo('email')} />
                </Sezione>

                <Sezione titolo={tr("Indirizzo")}>
                  <Campo nome="Paese" {...campo('country')} />
                  <Campo nome="Provincia" {...campo('state')} />
                  <Campo nome="Via e numero civico" largo {...campo('address')} />
                  <Campo nome="Città" {...campo('city')} />
                  <Campo nome="CAP" {...campo('zip')} />
                </Sezione>
              </div>

              <div>
                <IntestazioneSezione titolo={tr("Descrizione personale")} />
                <Textarea
                  rows={3}
                  maxLength={600}
                  aria-label={tr("Descrizione personale")}
                  placeholder={tr("Due righe su di te o sul tuo ruolo.")}
                  counter={`${dato('note').length}/600`}
                  {...campo('note')}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Foto: il riquadro c'è, il caricamento no. Vedi la nota. */}
                <div>
                  <IntestazioneSezione titolo={tr("Foto principale")} />
                  {dato('photo') ? (
                    <div className="flex items-center gap-3 rounded-[10px] border border-ink bg-white p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element -- immagine caricata dall'utente */}
                      <img
                        src={dato('photo')}
                        alt=""
                        aria-hidden
                        className="size-14 shrink-0 rounded-pill object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-label font-semibold text-ink">{tr("Foto caricata")}</p>
                        <button
                          type="button"
                          onClick={() => builder.setField('photo', '')}
                          className="mt-0.5 flex items-center gap-1.5 text-label font-semibold text-ink-muted transition-colors hover:text-ink"
                        >
                          <Trash2 size={13} aria-hidden />
                          {tr("Rimuovi")}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      onClick={(e) => {
                        const motivo = perchePuoiNo();
                        if (motivo) {
                          e.preventDefault(); // non aprire il selettore file
                          setBloccata(motivo);
                        }
                      }}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-[10px] border border-dashed border-ink bg-white p-3 transition-colors hover:bg-canvas',
                        caricando && 'pointer-events-none opacity-60',
                      )}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-input bg-white text-indigo-500">
                        <Upload size={20} aria-hidden />
                      </span>
                      <span className="text-label leading-snug text-ink-muted">
                        {caricando
                          ? tr("Caricamento…")
                          : puoCaricare
                            ? tr("Scegli un’immagine — PNG, JPG o WebP.")
                            : tr("Carica la tua foto — incluso dal piano Starter.")}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          // Si azzera il campo: così riscegliere lo stesso
                          // file fa scattare di nuovo l'evento.
                          e.target.value = '';
                          if (file) void caricaFoto(file);
                        }}
                      />
                    </label>
                  )}
                  {erroreFoto && (
                    <p className="mt-2 text-label text-red-500">{tr(erroreFoto)}</p>
                  )}
                </div>

                <div>
                  <IntestazioneSezione titolo={tr("Sfondo della card")} />
                  <div className="flex flex-wrap items-center gap-5">
                    <RigaRadio
                      label={tr("Colore pieno")}
                      checked={!gradiente}
                      onSelect={() => builder.setField('cardGradient', '')}
                    />
                    <RigaRadio
                      label={tr("Gradiente")}
                      checked={Boolean(gradiente)}
                      onSelect={() => builder.setField('cardGradient', gradiente || DEFAULT_CARD_GRADIENT)}
                    />
                  </div>
                  <div className="mt-3 space-y-2.5">
                    <CampoColore
                      value={colore}
                      onChange={(v) => builder.setField('cardColor', v)}
                    />
                    {gradiente && (
                      <CampoColore
                        value={gradiente}
                        onChange={(v) => builder.setField('cardGradient', v)}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-5 gap-y-6 md:grid-cols-[minmax(0,1fr)_220px]">
                <div>
                  <IntestazioneSezione titolo={tr("Collegamenti ai social")} />
                  <ul className="flex flex-wrap gap-2.5">
                    {RETI.map((r) => {
                      const attiva = reti.includes(r.id);
                      return (
                        <li key={r.id}>
                          <button
                            type="button"
                            onClick={() => commutaRete(r.id)}
                            aria-pressed={attiva}
                            title={tr(r.label)}
                            className="group block rounded-[7px] outline-offset-2"
                          >
                            <BadgeRete id={r.id} spento={!attiva} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {reti.length > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {RETI.filter((r) => reti.includes(r.id)).map((r) => (
                        <Input
                          key={r.id}
                          label={tr(r.label)}
                          type="url"
                          placeholder={tr(r.placeholder)}
                          value={urlDi(r.id)}
                          onChange={(e) => scriviUrl(r.id, e.target.value)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              <div>
                  <IntestazioneSezione titolo={tr("Famiglia di caratteri")} />
                  <Select
                    options={[
                      { value: 'Inter', label: 'Inter' },
                      { value: 'Georgia', label: 'Georgia' },
                      { value: 'Courier New', label: 'Courier New' },
                      { value: 'Verdana', label: 'Verdana' },
                    ]}
                    {...campo('cardFont')}
                  />
                </div>
              </div>
            </div>

            {builder.status === 'error' && builder.error && (
              <Alert tone="error" className="mt-6">
                {builder.error}
              </Alert>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                loading={builder.status === 'loading'}
                onClick={() => void generaEAvanza()}
                iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
              >
                {tr("Genera un QR Code dinamico")}
              </Button>
              {builder.status === 'success' ? (
                <span className="flex items-center gap-1.5 text-label font-semibold text-green-500">
                  <Check size={15} strokeWidth={3} />
                  {tr("QR Code generato")}
                </span>
              ) : (
                <p className="flex items-start gap-1.5 text-label leading-snug text-ink-muted">
                  <Info size={14} className="mt-px shrink-0 text-indigo-500" aria-hidden />
                  {tr("Per la vCard usiamo solo QR dinamici: i dati sono troppi per starci dentro al codice, e così restano modificabili.")}
                </p>
              )}
            </div>

                <NavigazionePassi indietro={() => setPasso(0)} />
              </>
            )}

            {passo === 2 && (
              <>
                <h2 className="text-[17px] font-bold text-ink">{tr("Personalizza il tuo QR Code")}</h2>
                <div className="mt-6">
                  <QrCustomizer
                    design={builder.design}
                    onChange={builder.updateDesign}
                    layout="tabs"
                    title={null}
                  />
                </div>
                <NavigazionePassi
                  indietro={() => setPasso(1)}
                  avanti={() => setPasso(3)}
                  etichettaAvanti="Vai al download"
                />
              </>
            )}

            {passo === 3 && (
              <>
                <h2 className="text-[17px] font-bold text-ink">{tr("Scarica il tuo QR Code")}</h2>
                <p className="mt-1.5 text-body text-ink-muted">
                  {tr("Scegli il formato: l’anteprima qui accanto è già il file che ottieni.")}
                </p>

                {builder.result?.shortUrl && (
                  <p className="mt-5 rounded-input bg-canvas px-3.5 py-2.5 text-label text-ink-muted">
                    {tr("Link breve:")}{' '}
                    <span className="font-semibold text-ink">{builder.result.shortUrl}</span>
                  </p>
                )}

                <fieldset className="mt-5 flex flex-wrap items-center gap-4">
                  <legend className="sr-only">{tr("Formato del file")}</legend>
                  {FORMATI.map((f) => (
                    <label
                      key={f}
                      className="flex cursor-pointer items-center gap-1.5 text-label font-semibold text-ink uppercase"
                    >
                      <input
                        type="radio"
                        name={`${uid}-formato`}
                        value={f}
                        checked={formato === f}
                        onChange={() => setFormato(f)}
                        className="size-4 accent-indigo-500"
                      />
                      {tr(f)}
                    </label>
                  ))}
                </fieldset>

                <Button
                  variant="dark"
                  size="md"
                  rounded="input"
                  className="mt-5"
                  loading={builder.downloading === formato}
                  iconLeft={<Download size={15} />}
                  onClick={() => (sessionStatus === 'unauthenticated' ? setScaricaUpsellOpen(true) : void builder.download(formato, 1024, true))}
                >
                  {tr("Scarica QR Code")}
                </Button>

                <p role="status" className="mt-2 min-h-4 text-label text-green-500">
                  {builder.lastDownload && tr('File pronto: {file}', { file: builder.lastDownload })}
                </p>

                <NavigazionePassi indietro={() => setPasso(2)} />
              </>
            )}
          </div>

          {/* -------- anteprima: la card fino ai dati, poi il codice --------- */}
          <div className="border-t border-line p-5 lg:border-t-0 md:p-6">
            <div className="mx-auto w-full max-w-[264px] lg:sticky lg:top-24">
              <h2 className="text-center text-body-lg font-bold tracking-[0.02em] text-ink uppercase">
                {tr("Anteprima")}
              </h2>
              <p className="mt-1.5 text-center text-label text-ink-muted">
                {passo <= 1
                  ? tr("La pagina che si apre scansionando il codice.")
                  : tr("Il codice da stampare o condividere.")}
              </p>
              {passo <= 1 ? (
                <VCardPreview
                  data={builder.data}
                  variante="telefono"
                  photo={dato('photo') || undefined}
                  className="mt-5"
                />
              ) : (
                <div className="mt-6 flex justify-center">
                  <QrPreview
                    payload={builder.result?.content ?? builder.livePayload}
                    design={builder.design}
                    size={200}
                    loading={builder.status === 'loading'}
                  />
                </div>
              )}
              {passo === 2 && (
                <div className="mt-4 flex justify-center">
                  <PulsanteTestoCornice design={builder.design} />
                </div>
              )}
              {passo > 1 && (
                <p className="mt-4 flex items-start gap-2 text-label leading-snug text-ink-subtle">
                  <Info size={13} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden />
                  {tr("L’anteprima usa lo stesso renderer del file scaricato: quello che vedi è esattamente quello che ottieni.")}
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>

      <FunzionePremiumDialog funzione={bloccata} onClose={() => setBloccata(null)} />
      <SalvaDashboardUpsell motivo="scarica" open={scaricaUpsellOpen} onClose={() => setScaricaUpsellOpen(false)} />
    </>
  );
}

/* -------------------------------------------------------------- pezzi -- */

function IntestazioneSezione({ titolo }: { titolo: string }) {
  const tr = useT();
  return <p className="mb-3 text-body font-bold text-ink">{tr(titolo)}</p>;
}

function Sezione({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  const tr = useT();
  return (
    <div>
      <IntestazioneSezione titolo={tr(titolo)} />
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

/**
 * Campo compatto del passo Dati: niente etichetta sopra, il nome sta nel
 * placeholder e in `aria-label`. `largo` lo stende su tutta la sezione.
 */
function Campo({
  nome,
  largo,
  controllo,
  errore,
  ...rest
}: {
  nome: string;
  largo?: boolean;
  /** Se il campo contiene un link o un'email, il formato viene controllato. */
  controllo?: 'url' | 'email';
  /** Errore già deciso dal builder (dopo un "Genera" fallito). */
  errore?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const tr = useT();
  // Il formato si segnala uscendo dal campo, non a ogni tasto.
  const [toccato, setToccato] = useState(false);
  const mostrato = errore ?? (controllo && toccato ? erroreFormato(controllo, rest.value) : undefined);
  return (
    <Input
      aria-label={nome.replace(' *', '')}
      placeholder={tr(nome)}
      containerClassName={largo ? 'col-span-2' : undefined}
      error={mostrato}
      onBlur={() => setToccato(true)}
      {...rest}
    />
  );
}

/** Numero con bandiera e prefisso (stesso campo di WhatsApp e SMS). */
function CampoTel({ etichetta, placeholder, valore, onChange, largo }: { etichetta: string; placeholder: string; valore: string; onChange: (v: string) => void; largo?: boolean }) {
  const tr = useT();
  return (
    <div className={largo ? 'col-span-2' : undefined}>
      <CampoTelefono label={tr(etichetta)} value={valore} onChange={onChange} placeholder={tr(placeholder)} />
    </div>
  );
}

function RigaRadio({
  label,
  checked,
  onSelect,
}: {
  label: string;
  checked: boolean;
  onSelect: () => void;
}) {
  const tr = useT();
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="radio"
        className="size-4 accent-indigo-500"
        checked={checked}
        onChange={onSelect}
      />
      <span className="text-body text-ink">{tr(label)}</span>
    </label>
  );
}

function CampoColore({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const tr = useT();
  return (
    <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-ink bg-white px-2.5 focus-within:ring-[3px] focus-within:ring-yellow-500/60">
      <label
        className="relative size-7 shrink-0 cursor-pointer rounded-[4px] border border-line-strong"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
        />
      </label>
      <input
        type="text"
        value={value}
        spellCheck={false}
        aria-label={tr("Colore in esadecimale")}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 border-0 bg-transparent text-body font-medium text-ink outline-none"
      />
    </div>
  );
}

/** Barra "Indietro / Avanti" in fondo al pannello del passo. */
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
    <div className="mt-7 flex w-full flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button
        variant="outline"
        size="md"
        rounded="input"
        uppercase={false}
        onClick={indietro}
        iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}
      >
        {tr("Indietro")}
      </Button>
      {avanti && (
        <Button
          variant="primary"
          size="md"
          onClick={avanti}
          iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
        >
          {tr(etichettaAvanti)}
        </Button>
      )}
    </div>
  );
}
