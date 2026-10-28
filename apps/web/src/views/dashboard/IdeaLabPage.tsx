'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowUp, Check, Eye, EyeOff, Globe, Lightbulb, Mail, Pencil, Phone, Plus, Tag, Trash2, X } from 'lucide-react';
import { FORM_LINGUE, IDEALAB_LIMITI, idealabImpostazioni, pulisciCategorie, type FormLang, type IdeaLabData, type IdeaLabImpostazioni } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { Input, Textarea } from '@/components/ui/Field';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { PaginaOnline, type TestiQrOnline } from '@/components/denqr-page/PageBuilder';
import {
  archiveQrCode,
  cambiaStatoIdea,
  changeQrDestination,
  eliminaIdea,
  getQrCode,
  ideeLaboratorio,
  listQrCodes,
  pubblicaIdea,
  renameQrCode,
  riepilogoLaboratori,
  type Idea,
  type RiepilogoLaboratorio,
  type StatoIdea,
  type TipoEmailIdea,
} from '@/services/qrCodesService';
import { generateQr, type GeneratedQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import { DEFAULT_DESIGN, type QrCodeRecord, type QrDesign } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useLingua, useT } from '@/i18n/Traduzioni';

/**
 * DenQr IdeaLab: laboratori per raccogliere idee con un QR. Ogni laboratorio
 * è un QR dinamico di tipo `idealab` (titolo, descrizione e impostazioni nel
 * payload): chi lo inquadra apre la pagina pubblica e lascia un'idea, che
 * arriva qui come "nuova" e si approva, si rifiuta o si elimina. Le idee
 * approvate e pubblicate compaiono in "Idee della community", dove si votano.
 */

const TITOLO_MAX = 120;
const DESCRIZIONE_MAX = 1000;

const STATI: { id: StatoIdea; etichetta: string; tono: BadgeTone }[] = [
  { id: 'nuova', etichetta: 'Nuova', tono: 'indigo' },
  { id: 'approvata', etichetta: 'Approvata', tono: 'green' },
  { id: 'rifiutata', etichetta: 'Rifiutata', tono: 'red' },
];

const TESTI_QR: TestiQrOnline = {
  online: 'Il tuo laboratorio è online',
  titolo: 'Il QR del laboratorio',
  testo: 'Chi inquadra questo QR apre la pagina del laboratorio e può inviarti la sua idea. Le idee arrivano qui sotto.',
  apri: 'Apri la pagina pubblica',
};

const datiDi = (r: QrCodeRecord): Partial<IdeaLabData> => (r.payload ?? {}) as Partial<IdeaLabData>;
const titoloDi = (r: QrCodeRecord) => datiDi(r).title || r.name;

/* ------------------------------------------------------------- elenco -- */

export function IdeaLabListaPage() {
  const tr = useT();
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [conti, setConti] = useState<Map<string, RiepilogoLaboratorio>>(new Map());
  const [crea, setCrea] = useState(false);
  const [modifica, setModifica] = useState<QrCodeRecord | null>(null);
  const [elimina, setElimina] = useState<QrCodeRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);

  const carica = useCallback(() => {
    listQrCodes({ typeId: 'idealab' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare i laboratori.')));
    riepilogoLaboratori()
      .then((l) => setConti(new Map(l.map((x) => [x.qrId, x]))))
      .catch(() => undefined);
  }, []);
  useEffect(() => carica(), [carica]);
  /* Arrivando da "Nuovo QR Code" (lista filtrata su IdeaLab) si apre subito la creazione. */
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('crea') !== '1') return;
    setCrea(true);
    url.searchParams.delete('crea');
    window.history.replaceState(null, '', url.pathname + url.search);
  }, []);

  const totIdee = [...conti.values()].reduce((a, x) => a + x.totale, 0);

  return (
    <>
      <PageHeader
        title="IdeaLab"
        description="Raccogli idee con un QR Code: chi lo inquadra scrive la sua proposta, tu la leggi qui e decidi se approvarla."
        actions={
          <Button variant="primary" iconLeft={<Plus size={16} />} onClick={() => setCrea(true)}>
            {tr("Raccogli idee")}
          </Button>
        }
      />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-56 w-full" /><Skeleton className="h-56 w-full" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Lightbulb}
            title="Nessun laboratorio ancora"
            description="Crea il tuo primo laboratorio: ti diamo subito il link e il QR Code da condividere."
            action={<Button variant="primary" iconLeft={<Plus size={16} />} onClick={() => setCrea(true)}>{tr("Raccogli idee")}</Button>}
            className="py-14"
          />
        </Card>
      ) : (
        <>
          <p className="mb-4 text-body text-ink-muted">
            {rows.length === 1 ? tr("1 laboratorio") : tr("{v1} laboratori", { v1: formatNumber(rows.length) })}
            {' · '}
            {totIdee === 1 ? tr("1 idea ricevuta") : tr("{v1} idee ricevute", { v1: formatNumber(totIdee) })}
          </p>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((r) => {
              const c = conti.get(r.id);
              const d = datiDi(r);
              return (
                <li key={r.id}>
                  <Card padding="md" className="flex h-full flex-col">
                    <div className="flex items-start gap-4">
                      <div className="min-w-0 flex-1">
                        <h2 className="text-body-lg font-semibold break-words text-ink">{titoloDi(r)}</h2>
                        {d.description && <p className="mt-1 line-clamp-2 text-body text-ink-muted">{d.description}</p>}
                        <p className="mt-2 text-label text-ink-muted">{tr("Creato il")}{' '}{formatDate(r.createdAt)}</p>
                      </div>
                      <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={64} showBrackets={false} />
                    </div>
                    <div className="mt-4 flex items-end gap-3 rounded-input bg-canvas-soft px-4 py-3">
                      <div>
                        <p className="text-label text-ink-muted">{tr("Idee ricevute")}</p>
                        <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink">{formatNumber(c?.totale ?? 0)}</p>
                      </div>
                      {(c?.nuove ?? 0) > 0 && <Badge tone="indigo" className="mb-0.5">{c!.nuove === 1 ? tr("1 nuova") : tr("{v1} nuove", { v1: c!.nuove })}</Badge>}
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      <ButtonLink to={`/dashboard/idealab/${r.id}`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Eye size={13} />}>
                        {tr("Visualizza")}
                      </ButtonLink>
                      <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />} onClick={() => setModifica(r)}>
                        {tr("Modifica")}
                      </Button>
                      <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Trash2 size={13} />} onClick={() => setElimina(r)}>
                        {tr("Elimina")}
                      </Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <CreaLaboratorio open={crea} onClose={() => setCrea(false)} />
      <ModificaLaboratorio
        qr={modifica}
        onClose={() => setModifica(null)}
        onSalvato={() => {
          setModifica(null);
          setAvviso('Laboratorio aggiornato.');
          carica();
        }}
      />
      <EliminaLaboratorio
        qr={elimina}
        onClose={() => setElimina(null)}
        onEliminato={() => {
          setElimina(null);
          setAvviso('Laboratorio spostato nel Cestino.');
          carica();
        }}
      />
    </>
  );
}

/* ------------------------------------------------- crea / modifica / elimina -- */

function CampiLaboratorio({ titolo, descrizione, onTitolo, onDescrizione }: { titolo: string; descrizione: string; onTitolo: (v: string) => void; onDescrizione: (v: string) => void }) {
  const tr = useT();
  return (
    <div className="space-y-4">
      <Input label="Titolo" value={titolo} onChange={(e) => onTitolo(e.target.value)} maxLength={TITOLO_MAX} placeholder={tr("Es. Idee per migliorare l'ufficio")} autoFocus required />
      <Textarea label="Descrizione" value={descrizione} onChange={(e) => onDescrizione(e.target.value)} maxLength={DESCRIZIONE_MAX} rows={4} placeholder={tr("Spiega su cosa vuoi ricevere idee.")} />
    </div>
  );
}

function Gruppo({ titolo, children }: { titolo: string; children: ReactNode }) {
  const tr = useT();
  return (
    <fieldset className="rounded-input border border-line p-4">
      <legend className="px-1.5 text-label font-semibold tracking-[0.04em] text-ink-muted uppercase">{tr(titolo)}</legend>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

const linguaValida = (l: unknown): FormLang => (typeof l === 'string' && l in FORM_LINGUE ? (l as FormLang) : 'it');

/** Le impostazioni del laboratorio: lingua, campi del modulo, categorie, community, email ai partecipanti. */
function ImpostazioniLaboratorio({
  valore,
  onChange,
  lingua,
  onLingua,
}: {
  valore: IdeaLabImpostazioni;
  onChange: (v: IdeaLabImpostazioni) => void;
  lingua: FormLang;
  onLingua: (l: FormLang) => void;
}) {
  const tr = useT();
  const [nuova, setNuova] = useState('');
  const set = (p: Partial<IdeaLabImpostazioni>) => onChange({ ...valore, ...p });
  const aggiungi = () => {
    set({ categories: pulisciCategorie([...valore.categories, nuova]) });
    setNuova('');
  };
  const piene = valore.categories.length >= IDEALAB_LIMITI.categorie;
  return (
    <div className="mt-5 space-y-4">
      <Gruppo titolo="Lingua">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-body font-medium text-ink">{tr("Lingua della pagina")}</span>
            <span className="mt-0.5 block text-label text-ink-subtle">
              {valore.autoLang
                ? tr("Automatica: ognuno la legge nella lingua del suo paese (dalla Francia in francese, dalla Germania in tedesco…). Dagli altri paesi, nella lingua del telefono se è una delle 5, altrimenti in inglese.")
                : tr("Tutti la leggono in questa lingua, da qualunque paese.")}
            </span>
            <span className="mt-1 block text-label text-ink-subtle">{tr("Cambiano etichette, pulsanti, messaggi ed email ai partecipanti. Titolo, descrizione e categorie restano come li scrivi tu.")}</span>
          </span>
          <select
            value={valore.autoLang ? 'auto' : lingua}
            onChange={(e) => {
              if (e.target.value === 'auto') set({ autoLang: true });
              else {
                set({ autoLang: false });
                onLingua(linguaValida(e.target.value));
              }
            }}
            className="h-10 shrink-0 self-start rounded-input border border-line-strong bg-surface px-2.5 text-body font-semibold text-ink focus:border-ink focus:outline-none"
          >
            <option value="auto">{tr("Automatica")}</option>
            {(Object.keys(FORM_LINGUE) as FormLang[]).map((l) => (
              <option key={l} value={l}>
                {FORM_LINGUE[l]}
              </option>
            ))}
          </select>
        </label>
      </Gruppo>

      <Gruppo titolo="Modulo">
        <Toggle label="Consentire idee anonime" description="Chi invia può nascondere nome, email e telefono: non vengono salvati." checked={valore.allowAnonymous} onChange={(v) => set({ allowAnonymous: v })} />
        <Toggle label="Mostrare campo email" checked={valore.showEmail} onChange={(v) => set({ showEmail: v, requireEmail: v && valore.requireEmail })} />
        <Toggle label="Rendere obbligatoria l'email" description="Solo per gli invii non anonimi." checked={valore.requireEmail} disabled={!valore.showEmail} onChange={(v) => set({ requireEmail: v })} />
        <Toggle label="Mostrare campo telefono" checked={valore.showPhone} onChange={(v) => set({ showPhone: v })} />
      </Gruppo>

      <Gruppo titolo="Categorie">
        <Toggle label="Attivare categorie personalizzate" description="Chi invia sceglie una categoria da un menu." checked={valore.categoriesEnabled} onChange={(v) => set({ categoriesEnabled: v })} />
        {valore.categoriesEnabled && (
          <div>
            {valore.categories.length > 0 ? (
              <ul className="mb-3 flex flex-wrap gap-2">
                {valore.categories.map((c) => (
                  <li key={c} className="inline-flex items-center gap-1 rounded-pill border border-line bg-canvas-soft py-1 pr-1 pl-3 text-body text-ink">
                    {c}
                    <button
                      type="button"
                      aria-label={tr("Rimuovi {v1}", { v1: c })}
                      onClick={() => set({ categories: valore.categories.filter((x) => x !== c) })}
                      className="inline-flex size-6 items-center justify-center rounded-pill text-ink-muted hover:bg-surface hover:text-ink"
                    >
                      <X size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-3 text-label text-ink-muted">{tr("Aggiungi almeno una categoria: senza, il menu non compare.")}</p>
            )}
            <div className="flex gap-2">
              <Input
                aria-label={tr("Nuova categoria")}
                containerClassName="flex-1"
                value={nuova}
                maxLength={IDEALAB_LIMITI.categoria}
                placeholder={tr("Es. Spazi comuni")}
                disabled={piene}
                onChange={(e) => setNuova(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (nuova.trim()) aggiungi();
                  }
                }}
              />
              <Button type="button" variant="outline" iconLeft={<Plus size={14} />} disabled={!nuova.trim() || piene} onClick={aggiungi}>
                {tr("Aggiungi")}
              </Button>
            </div>
          </div>
        )}
      </Gruppo>

      <Gruppo titolo="Community">
        <Toggle label="Pubblicare automaticamente le idee" description="Le idee approvate compaiono subito in “Idee della community”. Se è spento, le pubblichi tu una per una." checked={valore.autoPublish} onChange={(v) => set({ autoPublish: v })} />
        <Toggle label="Attivare votazioni pubbliche" description="I visitatori possono votare le idee della community, una volta per idea." checked={valore.voting} onChange={(v) => set({ voting: v })} />
      </Gruppo>

      <Gruppo titolo="Email ai partecipanti">
        <p className="-mt-1 text-label text-ink-muted">{tr("Partono solo a chi lascia l’email e chiede di ricevere aggiornamenti.")}</p>
        <Toggle label="Inviare email di conferma" checked={valore.confirmEmail} disabled={!valore.showEmail} onChange={(v) => set({ confirmEmail: v })} />
        <Toggle label="Inviare notifiche di approvazione" checked={valore.approvalEmail} disabled={!valore.showEmail} onChange={(v) => set({ approvalEmail: v })} />
        <Toggle label="Inviare notifica di rifiuto" description="Un messaggio gentile quando un’idea non viene accolta." checked={valore.rejectionEmail} disabled={!valore.showEmail} onChange={(v) => set({ rejectionEmail: v })} />
      </Gruppo>
    </div>
  );
}

function CreaLaboratorio({ open, onClose }: { open: boolean; onClose: () => void }) {
  const tr = useT();
  const lingua = useLingua();
  const router = useRouter();
  const [titolo, setTitolo] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [impostazioni, setImpostazioni] = useState<IdeaLabImpostazioni>(() => idealabImpostazioni({}));
  /* Di partenza la lingua della dashboard di chi lo crea. */
  const [linguaPagina, setLinguaPagina] = useState<FormLang>(() => linguaValida(lingua));
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const invia = async () => {
    if (!titolo.trim()) return;
    setOccupato(true);
    setErrore(null);
    try {
      const qr = await generateQr({
        typeId: 'idealab',
        data: { ...impostazioni, title: titolo.trim(), description: descrizione.trim(), lang: linguaPagina, mode: 'dynamic' },
        design: DEFAULT_DESIGN,
        mode: 'dynamic',
        name: titolo.trim(),
      });
      router.push(`/dashboard/idealab/${qr.id}?nuovo=1`);
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile creare il laboratorio.'));
      setOccupato(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={tr("Crea laboratorio")} description={tr("Ti diamo subito il link pubblico e il QR Code.")} size="md">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void invia();
        }}
      >
        <CampiLaboratorio titolo={titolo} descrizione={descrizione} onTitolo={setTitolo} onDescrizione={setDescrizione} />
        <ImpostazioniLaboratorio valore={impostazioni} onChange={setImpostazioni} lingua={linguaPagina} onLingua={setLinguaPagina} />
        {errore && <Alert tone="error" className="mt-4">{tr(errore)}</Alert>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" type="button" onClick={onClose}>{tr("Annulla")}</Button>
          <Button variant="primary" type="submit" loading={occupato} disabled={!titolo.trim()}>{tr("Crea")}</Button>
        </div>
      </form>
    </Modal>
  );
}

function ModificaLaboratorio({ qr, onClose, onSalvato }: { qr: QrCodeRecord | null; onClose: () => void; onSalvato: (r: QrCodeRecord) => void }) {
  const tr = useT();
  const [titolo, setTitolo] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [impostazioni, setImpostazioni] = useState<IdeaLabImpostazioni>(() => idealabImpostazioni({}));
  const [linguaPagina, setLinguaPagina] = useState<FormLang>('it');
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => {
    if (!qr) return;
    setTitolo(datiDi(qr).title ?? qr.name);
    setDescrizione(datiDi(qr).description ?? '');
    setImpostazioni(idealabImpostazioni(datiDi(qr)));
    setLinguaPagina(linguaValida(datiDi(qr).lang));
    setErrore(null);
  }, [qr]);

  const salva = async () => {
    if (!qr || !titolo.trim()) return;
    setOccupato(true);
    setErrore(null);
    try {
      /* Si tiene il resto del payload: cambia solo ciò che si vede qui. */
      const aggiornato = await changeQrDestination(qr.id, { ...datiDi(qr), ...impostazioni, lang: linguaPagina, title: titolo.trim(), description: descrizione.trim() });
      await renameQrCode(qr.id, titolo.trim());
      onSalvato({ ...aggiornato, name: titolo.trim() });
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile salvare il laboratorio.'));
    } finally {
      setOccupato(false);
    }
  };

  return (
    <Modal open={Boolean(qr)} onClose={onClose} title={tr("Modifica laboratorio")} description={tr("Il link e il QR Code restano gli stessi.")} size="md">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void salva();
        }}
      >
        <CampiLaboratorio titolo={titolo} descrizione={descrizione} onTitolo={setTitolo} onDescrizione={setDescrizione} />
        <ImpostazioniLaboratorio valore={impostazioni} onChange={setImpostazioni} lingua={linguaPagina} onLingua={setLinguaPagina} />
        {errore && <Alert tone="error" className="mt-4">{tr(errore)}</Alert>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" type="button" onClick={onClose}>{tr("Annulla")}</Button>
          <Button variant="primary" type="submit" loading={occupato} disabled={!titolo.trim()}>{tr("Salva")}</Button>
        </div>
      </form>
    </Modal>
  );
}

function EliminaLaboratorio({ qr, onClose, onEliminato }: { qr: QrCodeRecord | null; onClose: () => void; onEliminato: () => void }) {
  const tr = useT();
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const conferma = async () => {
    if (!qr) return;
    setOccupato(true);
    setErrore(null);
    try {
      await archiveQrCode(qr.id);
      onEliminato();
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile eliminare il laboratorio.'));
    } finally {
      setOccupato(false);
    }
  };
  return (
    <Modal
      open={Boolean(qr)}
      onClose={onClose}
      title={tr("Eliminare “{v1}”?", { v1: qr ? titoloDi(qr) : '' })}
      description={tr("Il laboratorio va nel Cestino: il QR smette di funzionare e non arrivano più idee. Dal Cestino puoi ripristinarlo entro 30 giorni; dopo viene eliminato per sempre, con le sue idee.")}
      size="sm"
    >
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onClose}>{tr("Annulla")}</Button>
        <Button variant="dark" loading={occupato} iconLeft={<Trash2 size={14} />} onClick={() => void conferma()}>{tr("Elimina")}</Button>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------ dettaglio -- */

export function IdeaLabDettaglioPage({ id }: { id: string }) {
  const tr = useT();
  const router = useRouter();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [design, setDesign] = useState<QrDesign>(DEFAULT_DESIGN);
  const [modifica, setModifica] = useState(false);
  const [elimina, setElimina] = useState(false);

  useEffect(() => {
    setNuovo(new URLSearchParams(window.location.search).get('nuovo') === '1');
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'idealab') throw new Error('Questo QR non è un laboratorio IdeaLab.');
        setQr(r);
        setDesign(r.design);
      })
      .catch((err) => setErrore(friendlyError(err, 'Laboratorio non trovato.')));
  }, [id]);

  const generato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const anteprima = buildQrPreview(qr);
    if (!anteprima) return undefined;
    return { id: qr.id, persisted: true, typeId: 'idealab', name: qr.name, content: anteprima.content, matrix: anteprima.matrix, design: qr.design, mode: 'dynamic', shortUrl: qr.shortUrl };
  }, [qr]);

  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/idealab" className="font-semibold underline">{tr("Torna a IdeaLab")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[480px] w-full" />;
  const d = datiDi(qr);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <Link href="/dashboard/idealab" className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
            <ArrowLeft size={14} aria-hidden /> {tr("I miei laboratori")}
          </Link>
          <h1 className="mt-2 text-display-app break-words text-ink">{titoloDi(qr)}</h1>
          {d.description && <p className="mt-1 max-w-[70ch] text-body whitespace-pre-line text-ink-muted">{d.description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" iconLeft={<Pencil size={14} />} onClick={() => setModifica(true)}>{tr("Modifica")}</Button>
          <Button variant="outline" size="sm" iconLeft={<Trash2 size={14} />} onClick={() => setElimina(true)}>{tr("Elimina")}</Button>
        </div>
      </div>

      {generato && (
        <PaginaOnline qr={generato} link={qr.shortUrl} design={design} onDesign={(p) => setDesign((x) => ({ ...x, ...p }))} modifica={!nuovo} testi={TESTI_QR} />
      )}

      <IdeeDelLaboratorio qrId={qr.id} />

      <ModificaLaboratorio
        qr={modifica ? qr : null}
        onClose={() => setModifica(false)}
        onSalvato={(r) => {
          setModifica(false);
          setQr((q) => (q ? { ...q, name: r.name, payload: r.payload } : q));
        }}
      />
      <EliminaLaboratorio qr={elimina ? qr : null} onClose={() => setElimina(false)} onEliminato={() => router.push('/dashboard/idealab')} />
    </>
  );
}

/* ---------------------------------------------------------------- idee -- */

type Filtro = StatoIdea | 'tutte' | 'votate';

function IdeeDelLaboratorio({ qrId }: { qrId: string }) {
  const tr = useT();
  const [idee, setIdee] = useState<Idea[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('tutte');
  const [aperta, setAperta] = useState<Idea | null>(null);
  const [daEliminare, setDaEliminare] = useState<Idea | null>(null);
  const [occupato, setOccupato] = useState<string | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    ideeLaboratorio(qrId)
      .then((r) => setIdee(r.idee))
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare le idee.')));
  }, [qrId]);

  const conta = (s: StatoIdea) => (idee ?? []).filter((i) => i.status === s).length;
  /* "Più votate": solo quelle con almeno un voto, dalla più votata. */
  const votate = (idee ?? []).filter((i) => i.votesCount > 0).sort((a, b) => b.votesCount - a.votesCount || Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const visibili = filtro === 'votate' ? votate : (idee ?? []).filter((i) => filtro === 'tutte' || i.status === filtro);

  const aggiorna = (id: string, p: Partial<Idea>) => {
    setIdee((l) => (l ?? []).map((i) => (i.id === id ? { ...i, ...p } : i)));
    setAperta((a) => (a?.id === id ? { ...a, ...p } : a));
  };

  const cambiaStato = async (idea: Idea, status: StatoIdea) => {
    setOccupato(idea.id);
    setErrore(null);
    try {
      const r = await cambiaStatoIdea(qrId, idea.id, status);
      aggiorna(idea.id, { status, published: r.published });
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile aggiornare l’idea.'));
    } finally {
      setOccupato(null);
    }
  };

  const pubblica = async (idea: Idea) => {
    setOccupato(idea.id);
    setErrore(null);
    try {
      await pubblicaIdea(qrId, idea.id, !idea.published);
      aggiorna(idea.id, { published: !idea.published });
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile aggiornare l’idea.'));
    } finally {
      setOccupato(null);
    }
  };

  const elimina = async (idea: Idea) => {
    setOccupato(idea.id);
    setErrore(null);
    try {
      await eliminaIdea(qrId, idea.id);
      setIdee((l) => (l ?? []).filter((i) => i.id !== idea.id));
      setDaEliminare(null);
      setAperta(null);
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile eliminare l’idea.'));
    } finally {
      setOccupato(null);
    }
  };

  const filtri: { id: Filtro; etichetta: string; n: number }[] = [
    { id: 'tutte', etichetta: 'Tutte', n: idee?.length ?? 0 },
    ...STATI.map((s) => ({ id: s.id, etichetta: s.id === 'nuova' ? 'Nuove' : s.id === 'approvata' ? 'Approvate' : 'Rifiutate', n: conta(s.id) })),
    { id: 'votate', etichetta: 'Più votate', n: votate.length },
  ];

  const azioni = (idea: Idea, conLeggi: boolean) => (
    <AzioniIdea
      idea={idea}
      occupato={occupato === idea.id}
      onLeggi={conLeggi ? () => setAperta(idea) : undefined}
      onStato={(s) => void cambiaStato(idea, s)}
      onPubblica={() => void pubblica(idea)}
      onElimina={() => setDaEliminare(idea)}
    />
  );

  return (
    <section aria-labelledby="idee-titolo">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="idee-titolo" className="text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{tr("Idee ricevute")}</h2>
        <div role="tablist" aria-label={tr("Filtra per stato")} className="flex max-w-full gap-1 overflow-x-auto rounded-pill border border-line bg-surface p-1">
          {filtri.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filtro === f.id}
              onClick={() => setFiltro(f.id)}
              className={cn('min-h-9 shrink-0 rounded-pill px-3.5 text-body font-semibold whitespace-nowrap transition-colors', filtro === f.id ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
            >
              {tr(f.etichetta)} <span className="tabular-nums opacity-70">{f.n}</span>
            </button>
          ))}
        </div>
      </div>

      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}

      {!idee ? (
        <div className="space-y-3"><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>
      ) : visibili.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Lightbulb}
            title={idee.length === 0 ? 'Nessuna idea ancora' : filtro === 'votate' ? 'Nessuna idea ha ancora voti' : 'Nessuna idea in questo stato'}
            description={idee.length === 0 ? 'Condividi il link o stampa il QR Code: le idee che arrivano compaiono qui.' : undefined}
            className="py-12"
          />
        </Card>
      ) : (
        <ul className="space-y-3">
          {visibili.map((idea) => (
            <li key={idea.id}>
              <Card padding="md">
                <EtichetteIdea idea={idea} />
                <h3 className="mt-2 text-body-lg font-semibold break-words text-ink">{idea.title}</h3>
                <p className="mt-1 line-clamp-3 text-body break-words whitespace-pre-line text-ink-muted">{idea.description}</p>
                <DatiIdea idea={idea} />
                {azioni(idea, true)}
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(aperta)} onClose={() => setAperta(null)} title={aperta?.title ?? ''} size="md">
        {aperta && (
          <>
            <EtichetteIdea idea={aperta} />
            <p className="mt-4 text-body-lg break-words whitespace-pre-line text-ink">{aperta.description}</p>
            <DatiIdea idea={aperta} />
            <EmailIdea idea={aperta} />
            {azioni(aperta, false)}
          </>
        )}
      </Modal>

      <Modal
        open={Boolean(daEliminare)}
        onClose={() => setDaEliminare(null)}
        title={tr("Eliminare questa idea?")}
        description={tr("L’idea viene cancellata per sempre.")}
        size="sm"
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setDaEliminare(null)}>{tr("Annulla")}</Button>
          <Button variant="dark" loading={Boolean(daEliminare) && occupato === daEliminare?.id} iconLeft={<Trash2 size={14} />} onClick={() => daEliminare && void elimina(daEliminare)}>
            {tr("Elimina")}
          </Button>
        </div>
      </Modal>
    </section>
  );
}

function StatoBadge({ stato }: { stato: StatoIdea }) {
  const tr = useT();
  const s = STATI.find((x) => x.id === stato) ?? STATI[0]!;
  return <Badge tone={s.tono}>{tr(s.etichetta)}</Badge>;
}

/** Stato, "nella community" e categoria. */
function EtichetteIdea({ idea }: { idea: Idea }) {
  const tr = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatoBadge stato={idea.status} />
      {idea.status === 'approvata' && idea.published && (
        <Badge tone="dark"><Globe size={11} aria-hidden className="mr-1 inline" />{tr("Nella community")}</Badge>
      )}
      {idea.category && (
        <Badge tone="neutral"><Tag size={11} aria-hidden className="mr-1 inline" />{idea.category}</Badge>
      )}
    </div>
  );
}

/** Chi l'ha mandata (o Anonimo), quando, i voti e i contatti se ci sono. */
function DatiIdea({ idea }: { idea: Idea }) {
  const tr = useT();
  const voce = 'inline-flex min-w-0 items-center gap-1.5';
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-label text-ink-muted">
      <li className={voce}>
        {idea.anonymous && <EyeOff size={13} aria-hidden />}
        <span className="font-semibold text-ink">{idea.anonymous || !idea.name ? tr("Anonimo") : idea.name}</span>
      </li>
      <li>{formatDate(idea.createdAt)}</li>
      <li className={voce}>
        <ArrowUp size={13} aria-hidden />
        {idea.votesCount === 1 ? tr("1 voto") : tr("{v1} voti", { v1: formatNumber(idea.votesCount) })}
      </li>
      {idea.email && (
        <li className={voce}>
          <Mail size={13} aria-hidden />
          <a href={`mailto:${idea.email}`} className="break-all text-ink underline-offset-2 hover:underline">{idea.email}</a>
        </li>
      )}
      {idea.phone && (
        <li className={voce}>
          <Phone size={13} aria-hidden />
          <a href={`tel:${idea.phone.replace(/[^\d+]/g, '')}`} className="text-ink underline-offset-2 hover:underline">{idea.phone}</a>
        </li>
      )}
    </ul>
  );
}

const EMAIL_TIPI: Record<TipoEmailIdea, string> = {
  ricevuta: 'Conferma di ricezione',
  approvata: 'Notifica di approvazione',
  rifiutata: 'Notifica di rifiuto',
};

/** Consenso agli aggiornamenti ed esito delle email mandate al partecipante. */
function EmailIdea({ idea }: { idea: Idea }) {
  const tr = useT();
  if (!idea.email) return null;
  const esito = (e: Idea['emails'][number]) =>
    e.status === 'inviata' ? (e.sentAt ? tr("inviata il {v1}", { v1: formatDate(e.sentAt) }) : tr("inviata")) : e.status === 'errore' ? tr("non riuscita") : tr("in invio");
  return (
    <div className="mt-4 rounded-input bg-canvas-soft px-4 py-3 text-label text-ink-muted">
      <p className="font-semibold text-ink">{idea.wantsUpdates ? tr("Ha chiesto aggiornamenti via email") : tr("Non ha chiesto aggiornamenti via email")}</p>
      {idea.emails.length > 0 && (
        <ul className="mt-1.5 space-y-0.5">
          {idea.emails.map((e) => (
            <li key={e.kind}>
              {tr(EMAIL_TIPI[e.kind])}: <span className={cn(e.status === 'errore' && 'font-semibold text-red-600')}>{esito(e)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Leggi (solo nella lista), approva, rifiuta, pubblica, elimina. Approva e Rifiuta, se già scelti, riportano l'idea a "nuova". */
function AzioniIdea({ idea, occupato, onLeggi, onStato, onPubblica, onElimina }: { idea: Idea; occupato: boolean; onLeggi?: () => void; onStato: (s: StatoIdea) => void; onPubblica: () => void; onElimina: () => void }) {
  const tr = useT();
  const approvata = idea.status === 'approvata';
  const rifiutata = idea.status === 'rifiutata';
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {onLeggi && (
        <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Eye size={13} />} onClick={onLeggi}>
          {tr("Leggi")}
        </Button>
      )}
      <Button
        variant={approvata ? 'dark' : 'outline'}
        size="sm"
        rounded="input"
        uppercase={false}
        disabled={occupato}
        aria-pressed={approvata}
        iconLeft={<Check size={13} strokeWidth={3} />}
        onClick={() => onStato(approvata ? 'nuova' : 'approvata')}
      >
        {approvata ? tr("Approvata") : tr("Approva")}
      </Button>
      <Button
        variant={rifiutata ? 'dark' : 'outline'}
        size="sm"
        rounded="input"
        uppercase={false}
        disabled={occupato}
        aria-pressed={rifiutata}
        iconLeft={<X size={13} strokeWidth={3} />}
        onClick={() => onStato(rifiutata ? 'nuova' : 'rifiutata')}
      >
        {rifiutata ? tr("Rifiutata") : tr("Rifiuta")}
      </Button>
      {approvata && (
        <Button
          variant={idea.published ? 'dark' : 'outline'}
          size="sm"
          rounded="input"
          uppercase={false}
          disabled={occupato}
          aria-pressed={idea.published}
          iconLeft={<Globe size={13} />}
          onClick={onPubblica}
        >
          {idea.published ? tr("Pubblicata") : tr("Pubblica")}
        </Button>
      )}
      <Button variant="outline" size="sm" rounded="input" uppercase={false} disabled={occupato} iconLeft={<Trash2 size={13} />} onClick={onElimina}>
        {tr("Elimina")}
      </Button>
    </div>
  );
}
