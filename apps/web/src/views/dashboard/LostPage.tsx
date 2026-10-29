'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, ExternalLink, Inbox, KeyRound, Mail, MailX, MessageSquareText, Pencil, Plus, Printer, Reply, Send, Trash2 } from 'lucide-react';
import { LOST_LIMITI, LOST_STATI, iconaLost, lostTesti, type LostData, type LostStato } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { PaginaOnline, type TestiQrOnline } from '@/components/denqr-page/PageBuilder';
import {
  archiveQrCode,
  changeQrDestination,
  eliminaMessaggioLost,
  getQrCode,
  listQrCodes,
  messaggiLost,
  riepilogoLost,
  rispondiLost,
  segnaLettiLost,
  type MessaggioLost,
  type RiepilogoLost,
} from '@/services/qrCodesService';
import { svgDelQr, type GeneratedQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import { DEFAULT_DESIGN, type QrCodeRecord, type QrDesign } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { CATEGORIE, ConsumoPianoLost, PastigliaStato, STATI, usePianoLost } from './lostPiano';
import { apriAnteprimaOggetto } from './LostEditorPage';

/**
 * DenQr Lost in dashboard: la lista degli oggetti e, per ognuno, il QR da
 * scaricare o stampare, lo stato e i messaggi di chi l'ha trovato, con la
 * risposta protetta. Ogni oggetto è un QR dinamico di tipo `denqrlost`.
 */

const TESTI_QR: TestiQrOnline = {
  online: 'Il QR del tuo oggetto è pronto',
  titolo: 'Il QR dell’oggetto',
  testo: 'Stampalo e attaccalo all’oggetto. Chi lo trova lo inquadra e ti scrive: i messaggi arrivano qui sotto.',
  apri: 'Apri la pagina pubblica',
};

const datiDi = (r: QrCodeRecord): Partial<LostData> => (r.payload ?? {}) as Partial<LostData>;
const nomeDi = (r: QrCodeRecord) => datiDi(r).nome || r.name;
const categoriaDi = (r: QrCodeRecord) => CATEGORIE[datiDi(r).categoria ?? 'altro'] ?? CATEGORIE.altro;

function FotoOggetto({ r, className }: { r: QrCodeRecord; className?: string }) {
  const d = datiDi(r);
  const Icona = categoriaDi(r).icona;
  return d.foto ? (
    // eslint-disable-next-line @next/next/no-img-element -- foto caricata dall'utente
    <img src={d.foto} alt="" className={cn('object-cover', className)} />
  ) : (
    <span className={cn('flex items-center justify-center bg-ink-deep text-yellow-500', className)} aria-hidden>
      <Icona size={30} />
    </span>
  );
}

/* ------------------------------------------------------------- elenco -- */

export function LostListaPage() {
  const tr = useT();
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [conti, setConti] = useState<Map<string, RiepilogoLost>>(new Map());
  const [elimina, setElimina] = useState<QrCodeRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const { piano, ricarica: ricaricaPiano } = usePianoLost();

  const carica = useCallback(() => {
    listQrCodes({ typeId: 'denqrlost' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare gli oggetti.')));
    riepilogoLost()
      .then((l) => setConti(new Map(l.map((x) => [x.qrId, x]))))
      .catch(() => undefined);
  }, []);
  useEffect(() => carica(), [carica]);

  const aggiungi = (
    <ButtonLink to="/dashboard/lost/nuovo" variant="primary" size="md" uppercase={false} iconLeft={<Plus size={16} />}>
      {tr("Aggiungi oggetto")}
    </ButtonLink>
  );

  return (
    <>
      <PageHeader title="DenQr Lost" description="Un QR Code sui tuoi oggetti: chi li trova ti scrive senza vedere i tuoi dati personali, e tu ricevi il messaggio qui." actions={aggiungi} />
      <ConsumoPianoLost piano={piano} />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-72 w-full" /><Skeleton className="h-72 w-full" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none" className="overflow-hidden">
          <div className="grid grid-cols-1 items-center md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- illustrazione statica del sito */}
            <img src="/denqr-lost/vuoto.webp" alt="" className="h-56 w-full object-cover md:h-full" />
            <EmptyState
              icon={KeyRound}
              title="Ancora nessun oggetto"
              description="Aggiungi le tue chiavi, la valigia o lo zaino: stampi il QR, lo attacchi e chi li trova può avvisarti subito."
              action={aggiungi}
              className="py-12"
            />
          </div>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const c = conti.get(r.id);
            const d = datiDi(r);
            const cat = categoriaDi(r);
            return (
              <li key={r.id}>
                <Card padding="none" className="flex h-full flex-col overflow-hidden">
                  <div className="relative">
                    <FotoOggetto r={r} className="aspect-[16/9] w-full" />
                    <PastigliaStato stato={d.stato} className="absolute top-3 left-3 shadow-sm" />
                    {r.status !== 'active' && <Badge tone="neutral" className="absolute top-3 right-3">{tr("Non attivo")}</Badge>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-label font-semibold text-ink-muted">
                          <cat.icona size={14} aria-hidden /> {tr(cat.nome)}
                        </p>
                        <h2 className="mt-1 text-body-lg font-semibold break-words text-ink">{nomeDi(r)}</h2>
                        <p className="mt-1 text-label text-ink-muted">{tr("Aggiunto il")}{' '}{formatDate(r.createdAt)}</p>
                      </div>
                      <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={64} showBrackets={false} />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 rounded-input bg-canvas-soft px-4 py-3">
                      <div>
                        <p className="text-label text-ink-muted">{tr("Messaggi ricevuti")}</p>
                        <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink">{formatNumber(c?.messaggi ?? 0)}</p>
                      </div>
                      {(c?.nonLetti ?? 0) > 0 && (
                        <span className="rounded-pill bg-red-500 px-2.5 py-1 text-label font-bold text-white">
                          {c!.nonLetti === 1 ? tr("1 nuovo") : tr("{v1} nuovi", { v1: c!.nonLetti })}
                        </span>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      <ButtonLink to={`/dashboard/lost/${r.id}`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Eye size={13} />}>
                        {tr("Visualizza")}
                      </ButtonLink>
                      <ButtonLink to={`/dashboard/lost/${r.id}/modifica`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />}>
                        {tr("Modifica")}
                      </ButtonLink>
                      <ButtonLink to={`/dashboard/lost/${r.id}?scheda=messaggi`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<MessageSquareText size={13} />}>
                        {tr("Messaggi")}
                      </ButtonLink>
                      <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Trash2 size={13} />} onClick={() => setElimina(r)}>
                        {tr("Elimina")}
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <EliminaOggetto
        qr={elimina}
        onClose={() => setElimina(null)}
        onEliminato={() => {
          setElimina(null);
          setAvviso('Oggetto spostato nel Cestino.');
          carica();
          ricaricaPiano();
        }}
      />
    </>
  );
}

function EliminaOggetto({ qr, onClose, onEliminato }: { qr: QrCodeRecord | null; onClose: () => void; onEliminato: () => void }) {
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
      setErrore(friendlyError(e, 'Impossibile eliminare l’oggetto.'));
    } finally {
      setOccupato(false);
    }
  };
  return (
    <Modal
      open={Boolean(qr)}
      onClose={onClose}
      title={tr("Eliminare “{v1}”?", { v1: qr ? nomeDi(qr) : '' })}
      description={tr("L’oggetto va nel Cestino: il QR smette di funzionare e chi lo inquadra non può più scriverti. Dal Cestino puoi ripristinarlo entro 30 giorni; dopo viene eliminato per sempre, con i suoi messaggi.")}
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

export function LostDettaglioPage({ id }: { id: string }) {
  const tr = useT();
  const lingua = useLingua();
  const router = useRouter();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [design, setDesign] = useState<QrDesign>(DEFAULT_DESIGN);
  const [elimina, setElimina] = useState(false);
  const [cambioStato, setCambioStato] = useState<LostStato | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setNuovo(q.get('nuovo') === '1');
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrlost') throw new Error('Questo QR non è un oggetto DenQr Lost.');
        setQr(r);
        setDesign(r.design);
        if (q.get('scheda') === 'messaggi') setTimeout(() => document.getElementById('messaggi')?.scrollIntoView({ behavior: 'smooth' }), 400);
      })
      .catch((err) => setErrore(friendlyError(err, 'Oggetto non trovato.')));
  }, [id]);

  const generato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const a = buildQrPreview(qr);
    if (!a) return undefined;
    return { id: qr.id, persisted: true, typeId: 'denqrlost', name: qr.name, content: a.content, matrix: a.matrix, design: qr.design, mode: 'dynamic', shortUrl: qr.shortUrl };
  }, [qr]);

  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/lost" className="font-semibold underline">{tr("Torna agli oggetti")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[480px] w-full" />;
  const d = datiDi(qr);
  const cat = categoriaDi(qr);

  /* Lo stato si cambia con un tocco: salva subito sulla pagina pubblica. */
  const scegliStato = async (stato: LostStato) => {
    if (stato === d.stato) return;
    setCambioStato(stato);
    try {
      const r = await changeQrDestination(qr.id, { ...d, stato });
      setQr((q) => (q ? { ...q, payload: r.payload } : q));
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile cambiare lo stato.'));
    } finally {
      setCambioStato(null);
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 basis-64 items-start gap-4">
          <FotoOggetto r={qr} className="mt-7 size-16 shrink-0 rounded-input" />
          <div className="min-w-0">
            <Link href="/dashboard/lost" className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
              <ArrowLeft size={14} aria-hidden /> {tr("I miei oggetti")}
            </Link>
            <h1 className="mt-2 text-display-app break-words text-ink">{nomeDi(qr)}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-body text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><cat.icona size={15} aria-hidden /> {tr(cat.nome)}</span>
              <PastigliaStato stato={d.stato} />
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" uppercase={false} iconLeft={<ExternalLink size={14} />} onClick={() => apriAnteprimaOggetto({ ...(d as LostData), nome: nomeDi(qr) }, tr)}>
            {tr("Anteprima")}
          </Button>
          {generato && (
            <Button variant="outline" size="sm" uppercase={false} iconLeft={<Printer size={14} />} onClick={() => stampaEtichette({ ...generato, design }, nomeDi(qr), d.categoria, d.lang && d.autoLang === false ? d.lang : lingua, tr("Ritaglia lungo il tratteggio e attacca l’etichetta all’oggetto."))}>
              {tr("Stampa etichette")}
            </Button>
          )}
          <ButtonLink to={`/dashboard/lost/${qr.id}/modifica`} variant="outline" size="sm" uppercase={false} iconLeft={<Pencil size={14} />}>{tr("Modifica")}</ButtonLink>
          <Button variant="outline" size="sm" iconLeft={<Trash2 size={14} />} onClick={() => setElimina(true)}>{tr("Elimina")}</Button>
        </div>
      </div>

      <Card padding="md" className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-body-lg font-bold text-ink">{tr("Stato dell’oggetto")}</h2>
            <p className="mt-0.5 text-label text-ink-muted">{tr(STATI[d.stato ?? 'sicuro'].spiegazione)}</p>
          </div>
          <div role="radiogroup" aria-label={tr("Stato dell’oggetto")} className="flex flex-wrap gap-2">
            {LOST_STATI.map((s) => (
              <Button
                key={s}
                type="button"
                role="radio"
                aria-checked={(d.stato ?? 'sicuro') === s}
                variant={(d.stato ?? 'sicuro') === s ? 'dark' : 'outline'}
                size="sm"
                rounded="input"
                uppercase={false}
                loading={cambioStato === s}
                disabled={cambioStato !== null}
                onClick={() => void scegliStato(s)}
              >
                <span className={cn('mr-1.5 inline-block size-2 rounded-pill', STATI[s].punto)} aria-hidden />
                {tr(STATI[s].nome)}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {generato && <PaginaOnline qr={generato} link={qr.shortUrl} design={design} onDesign={(p) => setDesign((x) => ({ ...x, ...p }))} modifica={!nuovo} testi={TESTI_QR} />}

      <MessaggiOggetto qrId={qr.id} />

      <EliminaOggetto qr={elimina ? qr : null} onClose={() => setElimina(false)} onEliminato={() => router.push('/dashboard/lost')} />
    </>
  );
}

/* ------------------------------------------------------------- messaggi -- */

function MessaggiOggetto({ qrId }: { qrId: string }) {
  const tr = useT();
  const [lista, setLista] = useState<MessaggioLost[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [daEliminare, setDaEliminare] = useState<MessaggioLost | null>(null);

  useEffect(() => {
    messaggiLost(qrId)
      .then((l) => {
        setLista(l);
        /* Aprendo la pagina i messaggi nuovi diventano letti (in questa vista restano evidenziati). */
        if (l.some((m) => !m.letto)) void segnaLettiLost(qrId).catch(() => undefined);
      })
      .catch((e) => setErrore(friendlyError(e, 'Impossibile caricare i messaggi.')));
  }, [qrId]);

  const nonLetti = lista?.filter((m) => !m.letto).length ?? 0;

  return (
    <section id="messaggi" aria-labelledby="messaggi-titolo" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="messaggi-titolo" className="text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-ink">
            {tr("Messaggi")}
            {lista && lista.length > 0 && <span className="ml-2 text-body font-semibold text-ink-muted">{formatNumber(lista.length)}</span>}
          </h2>
          <p className="mt-0.5 text-label text-ink-muted">{tr("Si conservano per 12 mesi, poi si eliminano da soli.")}</p>
        </div>
        {nonLetti > 0 && <Badge tone="green">{nonLetti === 1 ? tr("1 nuovo") : tr("{v1} nuovi", { v1: nonLetti })}</Badge>}
      </div>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {!lista ? (
        <Skeleton className="h-40 w-full" />
      ) : lista.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Inbox}
            title="Ancora nessun messaggio"
            description="Quando qualcuno inquadra il QR e ti scrive, il messaggio compare qui. Se hai attivato le notifiche, ti avvisiamo anche via email."
            className="py-12"
          />
        </Card>
      ) : (
        <ul className="space-y-3">
          {lista.map((m) => (
            <li key={m.id}>
              <SchedaMessaggio
                qrId={qrId}
                m={m}
                onRisposte={(risposte) => setLista((l) => l?.map((x) => (x.id === m.id ? { ...x, risposte, letto: true } : x)) ?? l)}
                onElimina={() => setDaEliminare(m)}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(daEliminare)}
        onClose={() => setDaEliminare(null)}
        title={tr("Eliminare questo messaggio?")}
        description={tr("Il messaggio si elimina per sempre: non si può recuperare.")}
        size="sm"
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setDaEliminare(null)}>{tr("Annulla")}</Button>
          <Button
            variant="dark"
            iconLeft={<Trash2 size={14} />}
            onClick={() => {
              const m = daEliminare;
              setDaEliminare(null);
              if (!m) return;
              eliminaMessaggioLost(qrId, m.id)
                .then(() => setLista((l) => l?.filter((x) => x.id !== m.id) ?? l))
                .catch((e) => setErrore(friendlyError(e, 'Impossibile eliminare il messaggio.')));
            }}
          >
            {tr("Elimina")}
          </Button>
        </div>
      </Modal>
    </section>
  );
}

const NOTIFICA: Record<string, { testo: string; icona: typeof Mail }> = {
  inviata: { testo: 'Ti abbiamo avvisato via email', icona: Mail },
  limite: { testo: 'Email non inviata: limite mensile del piano raggiunto', icona: MailX },
  spenta: { testo: 'Notifiche email spente', icona: MailX },
  errore: { testo: 'Email non inviata', icona: MailX },
};

function SchedaMessaggio({ qrId, m, onRisposte, onElimina }: { qrId: string; m: MessaggioLost; onRisposte: (r: MessaggioLost['risposte']) => void; onElimina: () => void }) {
  const tr = useT();
  const [apri, setApri] = useState(false);
  const [testo, setTesto] = useState('');
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [inviata, setInviata] = useState(false);
  const notifica = NOTIFICA[m.notifica];
  const iniziale = (m.nome?.trim()[0] ?? '?').toUpperCase();

  const rispondi = async () => {
    setInvio(true);
    setErrore(null);
    try {
      onRisposte(await rispondiLost(qrId, m.id, testo.trim()));
      setTesto('');
      setApri(false);
      setInviata(true);
    } catch (e) {
      setErrore(friendlyError(e, 'Invio della risposta non riuscito.'));
    } finally {
      setInvio(false);
    }
  };

  return (
    <Card padding="md" className={cn(!m.letto && 'ring-2 ring-yellow-500')}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-canvas-soft text-body font-bold text-ink" aria-hidden>{iniziale}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-body font-semibold text-ink">{m.nome || tr("Senza nome")}</p>
            {!m.letto && <Badge tone="green">{tr("Nuovo")}</Badge>}
            <p className="text-label text-ink-muted">{new Date(m.quando).toLocaleString()}</p>
          </div>
          <p className="mt-2 text-body whitespace-pre-line break-words text-ink">{m.testo}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-label text-ink-muted">
            {m.haEmail ? (
              <span className="inline-flex items-center gap-1.5"><Mail size={13} aria-hidden /> {m.email ? tr("Email lasciata: {v1}", { v1: m.email }) : tr("Ha lasciato un’email")}</span>
            ) : (
              <span className="inline-flex items-center gap-1.5"><MailX size={13} aria-hidden /> {tr("Nessuna email: non è possibile rispondere")}</span>
            )}
            {notifica && <span className="inline-flex items-center gap-1.5"><notifica.icona size={13} aria-hidden /> {tr(notifica.testo)}</span>}
          </div>

          {m.risposte.length > 0 && (
            <ul className="mt-4 space-y-2">
              {m.risposte.map((r, k) => (
                <li key={k} className="rounded-input border-l-[3px] border-yellow-500 bg-canvas-soft/60 px-3.5 py-2.5">
                  <p className="text-label font-semibold text-ink-muted">{tr("La tua risposta")} · {new Date(r.at).toLocaleString()}</p>
                  <p className="mt-1 text-body whitespace-pre-line break-words text-ink">{r.testo}</p>
                </li>
              ))}
            </ul>
          )}

          {inviata && <Alert tone="success" className="mt-3">{tr("Risposta inviata. Partita da DenQr: chi ha trovato l’oggetto non vede la tua email.")}</Alert>}

          {apri ? (
            <div className="mt-4 space-y-2">
              <Textarea
                label="La tua risposta"
                value={testo}
                onChange={(e) => setTesto(e.target.value)}
                maxLength={LOST_LIMITI.risposta}
                rows={4}
                autoFocus
                placeholder={tr("Es. Grazie mille! Posso passare a prenderle domani mattina?")}
                hint="Parte da DenQr: chi l’ha trovato non vede la tua email. Può risponderti dalla pagina dell’oggetto."
              />
              {errore && <Alert tone="error">{tr(errore)}</Alert>}
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" uppercase={false} onClick={() => setApri(false)}>{tr("Annulla")}</Button>
                <Button variant="primary" size="sm" uppercase={false} loading={invio} disabled={!testo.trim()} iconLeft={<Send size={14} />} onClick={() => void rispondi()}>
                  {tr("Invia risposta protetta")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {m.haEmail && m.email && (
                <Button variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Reply size={13} />} onClick={() => { setApri(true); setInviata(false); }}>
                  {tr("Rispondi")}
                </Button>
              )}
              <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Trash2 size={13} />} onClick={onElimina}>
                {tr("Elimina")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------ etichette -- */

/**
 * "Stampa etichette": un foglio A4 con 12 etichette da ritagliare (QR, icona
 * della categoria e "Mi hai trovato? Inquadra il QR…" nella lingua della
 * pagina). Il QR è lo stesso del download, col design scelto.
 */
function stampaEtichette(qr: GeneratedQr, nome: string, categoria: string | undefined, lingua: string, nota: string) {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const t = lostTesti(lingua);
  const svg = svgDelQr(qr);
  const icona = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconaLost(categoria)}</svg>`;
  const etichetta = `<div class="et"><div class="qr">${svg}</div><div class="tx"><span class="ic">${icona}</span><b>${esc(nome)}</b><span>${esc(t.etichetta)}</span></div></div>`;
  const html = `<!doctype html><html lang="${esc(lingua)}"><head><meta charset="utf-8"><title>${esc(nome)}</title><style>
    @page { size:A4; margin:12mm; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; color:#0E0F0C; }
    .foglio { display:grid; grid-template-columns:repeat(2,1fr); gap:6mm; }
    .et { display:flex; align-items:center; gap:4mm; padding:4mm; border:0.4mm dashed #b8bbb4; border-radius:4mm; break-inside:avoid; }
    .qr { flex:none; width:30mm; height:30mm; } .qr svg { width:100%; height:100%; display:block; }
    .tx { display:flex; flex-direction:column; gap:1.5mm; font-size:9pt; line-height:1.3; }
    .tx b { font-size:11pt; }
    .ic { display:inline-flex; width:7mm; height:7mm; padding:1.2mm; border-radius:2mm; background:#163300; color:#9FE870; } .ic svg { width:100%; height:100%; }
    .nota { margin:0 0 6mm; font-size:9pt; color:#5e615b; }
    @media print { .nota { display:none; } }
  </style></head><body><p class="nota">${esc(nota)}</p><div class="foglio">${Array.from({ length: 12 }, () => etichetta).join('')}</div><script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 120_000);
}
