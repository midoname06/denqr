'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BarChart3, CirclePause, CirclePlay, Copy, Download, ExternalLink, Lock, Maximize2, Minimize2, Pencil, Plus, QrCode, RotateCcw, Square, Trash2, Users, Vote, X } from 'lucide-react';
import { statoVoto, type StatoVoto, type VoteData } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { PaginaOnline, type TestiQrOnline } from '@/components/denqr-page/PageBuilder';
import { archiveQrCode, changeQrDestination, duplicateQrCode, getQrCode, listQrCodes, riepilogoVote, risultatiVote, scaricaVotiCsv, type RiepilogoVote, type RisultatiVote } from '@/services/qrCodesService';
import type { GeneratedQr } from '@/services/qrService';
import { friendlyError, saveBlob } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import { DEFAULT_DESIGN, type QrCodeRecord, type QrDesign } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';
import { linkUpgrade } from './idealabPiano';
import { BarreRisultati, ConsumoPianoVote, PastigliaVoto, usePianoVote } from './votePiano';
import { apriAnteprimaVotazione } from './VoteEditorPage';

/**
 * DenQr Vote in dashboard: la lista delle votazioni e, per ognuna, la
 * gestione (avvia, pausa, chiudi, riapri, duplica), il QR con il link e i
 * risultati dal vivo (ogni 3 secondi), con lo schermo intero per proiettarli.
 * Ogni votazione è un QR dinamico di tipo `denqrvote`.
 */

const TESTI_QR: TestiQrOnline = {
  online: 'La tua votazione è pronta',
  titolo: 'Il QR della votazione',
  testo: 'Chi inquadra questo QR vota dal telefono, senza registrarsi. I risultati arrivano qui sotto in tempo reale.',
  apri: 'Apri la pagina pubblica',
};
/** Ogni quanto si rileggono i risultati (millisecondi). */
const AGGIORNA_MS = 3000;

const datiDi = (r: QrCodeRecord): Partial<VoteData> => (r.payload ?? {}) as Partial<VoteData>;
const titoloDi = (r: QrCodeRecord) => datiDi(r).titolo || r.name;
const statoDi = (r: QrCodeRecord): StatoVoto => statoVoto(datiDi(r));

/** Risultati che si aggiornano da soli (solo con la scheda visibile). */
function useRisultatiDalVivo(id: string) {
  const [r, setR] = useState<RisultatiVote | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const leggi = () => {
      if (document.hidden) return;
      risultatiVote(id)
        .then((x) => vivo && (setR(x), setErrore(null)))
        .catch((e) => vivo && setErrore(friendlyError(e, 'Impossibile aggiornare i risultati.')));
    };
    leggi();
    const t = setInterval(leggi, AGGIORNA_MS);
    document.addEventListener('visibilitychange', leggi);
    return () => {
      vivo = false;
      clearInterval(t);
      document.removeEventListener('visibilitychange', leggi);
    };
  }, [id]);
  return { r, errore };
}

/* ------------------------------------------------------------- elenco -- */

export function VoteListaPage() {
  const tr = useT();
  const router = useRouter();
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [conti, setConti] = useState<Map<string, RiepilogoVote>>(new Map());
  const [elimina, setElimina] = useState<QrCodeRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [duplico, setDuplico] = useState<string | null>(null);
  const { piano, ricarica: ricaricaPiano } = usePianoVote();

  const carica = useCallback(() => {
    listQrCodes({ typeId: 'denqrvote' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare le votazioni.')));
    riepilogoVote()
      .then((l) => setConti(new Map(l.map((x) => [x.qrId, x]))))
      .catch(() => undefined);
  }, []);
  useEffect(() => carica(), [carica]);

  const duplica = async (r: QrCodeRecord) => {
    setDuplico(r.id);
    try {
      const copia = await duplicateQrCode(r.id);
      router.push(`/dashboard/vote/${copia.id}/modifica`);
    } catch (e) {
      setError(friendlyError(e, 'Impossibile duplicare la votazione.'));
      setDuplico(null);
    }
  };

  const nuova = (
    <ButtonLink to="/dashboard/vote/nuovo" variant="primary" size="md" uppercase={false} iconLeft={<Plus size={16} />}>
      {tr("Nuova votazione")}
    </ButtonLink>
  );

  return (
    <>
      <PageHeader title="DenQr Vote" description="Votazioni live con un QR Code: chi lo inquadra vota dal telefono e tu vedi i risultati in tempo reale, anche a schermo intero." actions={nuova} />
      <ConsumoPianoVote piano={piano} />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-60 w-full" /><Skeleton className="h-60 w-full" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState icon={Vote} title="Nessuna votazione ancora" description="Crea la tua prima votazione: scrivi la domanda e le risposte, avviala e mostra il QR al pubblico. I voti arrivano in tempo reale." action={nuova} className="py-14" />
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const d = datiDi(r);
            const voti = conti.get(r.id)?.voti ?? 0;
            return (
              <li key={r.id}>
                <Card padding="md" className="flex h-full flex-col">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <PastigliaVoto stato={statoDi(r)} />
                      <h2 className="mt-2 text-body-lg font-semibold break-words text-ink">{titoloDi(r)}</h2>
                      {d.domanda && <p className="mt-1 line-clamp-2 text-body text-ink-muted">{d.domanda}</p>}
                      <p className="mt-2 text-label text-ink-muted">{tr("Creata il")}{' '}{formatDate(r.createdAt)}</p>
                    </div>
                    <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={64} showBrackets={false} />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-input bg-canvas-soft px-4 py-3">
                    <div>
                      <p className="text-label text-ink-muted">{tr("Voti ricevuti")}</p>
                      <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink">{formatNumber(voti)}</p>
                    </div>
                    <p className="text-label text-ink-muted">{voti > 0 ? tr("{v1} risposte", { v1: d.opzioni?.length ?? 0 }) : tr("Ancora nessun voto")}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <ButtonLink to={`/dashboard/vote/${r.id}#risultati`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<BarChart3 size={13} />}>
                      {tr("Risultati")}
                    </ButtonLink>
                    <ButtonLink to={`/dashboard/vote/${r.id}/modifica`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />}>
                      {tr("Modifica")}
                    </ButtonLink>
                    <ButtonLink to={`/dashboard/vote/${r.id}#pagina-online`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<QrCode size={13} />}>
                      {tr("QR Code")}
                    </ButtonLink>
                    <Button variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Copy size={13} />} loading={duplico === r.id} onClick={() => void duplica(r)}>
                      {tr("Duplica")}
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
      )}

      <EliminaVotazione
        qr={elimina}
        onClose={() => setElimina(null)}
        onEliminato={() => {
          setElimina(null);
          setAvviso('Votazione spostata nel Cestino.');
          carica();
          ricaricaPiano();
        }}
      />
    </>
  );
}

function EliminaVotazione({ qr, onClose, onEliminato }: { qr: QrCodeRecord | null; onClose: () => void; onEliminato: () => void }) {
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
      setErrore(friendlyError(e, 'Impossibile eliminare la votazione.'));
    } finally {
      setOccupato(false);
    }
  };
  return (
    <Modal
      open={Boolean(qr)}
      onClose={onClose}
      title={tr("Eliminare “{v1}”?", { v1: qr ? titoloDi(qr) : '' })}
      description={tr("La votazione va nel Cestino: il QR smette di funzionare. Dal Cestino puoi ripristinarla entro 30 giorni; dopo viene eliminata per sempre, con i suoi voti.")}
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

export function VoteDettaglioPage({ id }: { id: string }) {
  const tr = useT();
  const router = useRouter();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [design, setDesign] = useState<QrDesign>(DEFAULT_DESIGN);
  const [elimina, setElimina] = useState(false);
  const [occupato, setOccupato] = useState<string | null>(null);
  const { piano, ricarica: ricaricaPiano } = usePianoVote();

  useEffect(() => {
    setNuovo(new URLSearchParams(window.location.search).get('nuovo') === '1');
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrvote') throw new Error('Questo QR non è una votazione DenQr Vote.');
        setQr(r);
        setDesign(r.design);
        if (window.location.hash) setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 400);
      })
      .catch((err) => setErrore(friendlyError(err, 'Votazione non trovata.')));
  }, [id]);

  const generato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const a = buildQrPreview(qr);
    if (!a) return undefined;
    return { id: qr.id, persisted: true, typeId: 'denqrvote', name: qr.name, content: a.content, matrix: a.matrix, design: qr.design, mode: 'dynamic', shortUrl: qr.shortUrl };
  }, [qr]);

  if (errore && !qr) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/vote" className="font-semibold underline">{tr("Torna alle votazioni")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[480px] w-full" />;
  const d = datiDi(qr);
  const stato = statoDi(qr);

  /* Avvia, pausa, riprendi, chiudi, riapri: un tocco, la pagina pubblica cambia subito. Riaprendo, una chiusura già passata si toglie. */
  const imposta = async (nuovoStato: StatoVoto, chiave: string) => {
    setOccupato(chiave);
    setErrore(null);
    try {
      const chiusuraPassata = d.chiusura && Date.parse(d.chiusura) <= Date.now();
      const r = await changeQrDestination(qr.id, { ...d, stato: nuovoStato, ...(nuovoStato === 'attiva' && chiusuraPassata ? { chiusura: '' } : {}) });
      setQr((q) => (q ? { ...q, payload: r.payload } : q));
      ricaricaPiano();
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile cambiare lo stato della votazione.'));
    } finally {
      setOccupato(null);
    }
  };
  const duplica = async () => {
    setOccupato('duplica');
    try {
      const copia = await duplicateQrCode(qr.id);
      router.push(`/dashboard/vote/${copia.id}/modifica`);
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile duplicare la votazione.'));
      setOccupato(null);
    }
  };

  const azione = (chiave: string, etichetta: string, icona: ReactNode, onClick: () => void, variante: 'primary' | 'outline' | 'dark' = 'outline') => (
    <Button key={chiave} variant={variante} size="sm" rounded="input" uppercase={false} iconLeft={icona} loading={occupato === chiave} disabled={occupato !== null} onClick={onClick}>
      {tr(etichetta)}
    </Button>
  );

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <Link href="/dashboard/vote" className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
            <ArrowLeft size={14} aria-hidden /> {tr("Le mie votazioni")}
          </Link>
          <h1 className="mt-2 text-display-app break-words text-ink">{titoloDi(qr)}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-body text-ink-muted">
            <PastigliaVoto stato={stato} />
            <span className="break-words">{d.domanda}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" uppercase={false} iconLeft={<ExternalLink size={14} />} onClick={() => apriAnteprimaVotazione({ ...(d as VoteData), stato: 'attiva' }, tr)}>
            {tr("Anteprima")}
          </Button>
          <ButtonLink to={`/dashboard/vote/${qr.id}/modifica`} variant="outline" size="sm" uppercase={false} iconLeft={<Pencil size={14} />}>{tr("Modifica")}</ButtonLink>
          <Button variant="outline" size="sm" uppercase={false} iconLeft={<Copy size={14} />} loading={occupato === 'duplica'} disabled={occupato !== null} onClick={() => void duplica()}>{tr("Duplica")}</Button>
          <Button variant="outline" size="sm" iconLeft={<Trash2 size={14} />} onClick={() => setElimina(true)}>{tr("Elimina")}</Button>
        </div>
      </div>

      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}

      <Card padding="md" className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-body-lg font-bold text-ink">{tr("Gestione")}</h2>
            <p className="mt-0.5 text-label text-ink-muted">
              {stato === 'bozza' && tr("È una bozza: chi inquadra il QR vede “Votazione non ancora aperta”. Avviala quando sei pronto.")}
              {stato === 'attiva' && tr("È aperta: chi inquadra il QR può votare.")}
              {stato === 'pausa' && tr("È in pausa: chi inquadra il QR non può votare finché non la riprendi.")}
              {stato === 'chiusa' && tr("È chiusa: non accetta più voti. Puoi riaprirla, oppure duplicarla per una nuova sessione.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {stato === 'bozza' && azione('avvia', 'Avvia', <CirclePlay size={14} />, () => void imposta('attiva', 'avvia'), 'primary')}
            {stato === 'attiva' && azione('pausa', 'Metti in pausa', <CirclePause size={14} />, () => void imposta('pausa', 'pausa'))}
            {stato === 'pausa' && azione('riprendi', 'Riprendi', <CirclePlay size={14} />, () => void imposta('attiva', 'riprendi'), 'primary')}
            {(stato === 'attiva' || stato === 'pausa') && azione('chiudi', 'Chiudi', <Square size={14} />, () => void imposta('chiusa', 'chiudi'), 'dark')}
            {stato === 'chiusa' && azione('riapri', 'Riapri', <RotateCcw size={14} />, () => void imposta('attiva', 'riapri'))}
          </div>
        </div>
      </Card>

      {generato && <PaginaOnline qr={generato} link={qr.shortUrl} design={design} onDesign={(p) => setDesign((x) => ({ ...x, ...p }))} modifica={!nuovo} testi={TESTI_QR} />}

      <RisultatiDalVivo qr={qr} schermoIntero={Boolean(piano?.schermoIntero)} csv={Boolean(piano?.csv)} piano={piano} />

      <EliminaVotazione qr={elimina ? qr : null} onClose={() => setElimina(false)} onEliminato={() => router.push('/dashboard/vote')} />
    </>
  );
}

/* ------------------------------------------------------------ risultati -- */

function RisultatiDalVivo({ qr, schermoIntero, csv, piano }: { qr: QrCodeRecord; schermoIntero: boolean; csv: boolean; piano: { piano: { codice: string } } | null }) {
  const tr = useT();
  const { r, errore } = useRisultatiDalVivo(qr.id);
  const [scarico, setScarico] = useState(false);
  const [erroreCsv, setErroreCsv] = useState<string | null>(null);
  const testa = r && r.totale > 0 ? r.opzioni.filter((o) => r.inTesta.includes(o.id)) : [];

  const esporta = async () => {
    setScarico(true);
    setErroreCsv(null);
    try {
      const { blob, fileName } = await scaricaVotiCsv(qr.id);
      saveBlob(blob, fileName ?? `voti-${qr.id}.csv`);
    } catch (e) {
      setErroreCsv(friendlyError(e, 'Esportazione non riuscita.'));
    } finally {
      setScarico(false);
    }
  };

  return (
    <section id="risultati" aria-labelledby="risultati-titolo" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="risultati-titolo" className="text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{tr("Risultati")}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-label text-ink-muted">
            <span className="size-2 animate-pulse rounded-pill bg-green-500" aria-hidden /> {tr("Dal vivo: si aggiornano ogni 3 secondi.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {schermoIntero ? (
            <ButtonLink to={`/dashboard/vote/${qr.id}/schermo`} variant="primary" size="sm" uppercase={false} iconLeft={<Maximize2 size={14} />}>
              {tr("Mostra a schermo intero")}
            </ButtonLink>
          ) : (
            <ButtonLink to={linkUpgrade(piano)} variant="outline" size="sm" uppercase={false} iconLeft={<Lock size={14} />}>
              {tr("Schermo intero da Starter")}
            </ButtonLink>
          )}
          {csv ? (
            <Button variant="outline" size="sm" uppercase={false} iconLeft={<Download size={14} />} loading={scarico} onClick={() => void esporta()}>
              {tr("Esporta CSV")}
            </Button>
          ) : (
            <ButtonLink to={linkUpgrade(piano)} variant="outline" size="sm" uppercase={false} iconLeft={<Lock size={14} />}>
              {tr("CSV con Pro")}
            </ButtonLink>
          )}
        </div>
      </div>
      {(errore || erroreCsv) && <Alert tone="error" className="mb-4">{tr(erroreCsv ?? errore ?? '')}</Alert>}
      {!r ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Card padding="md" className="space-y-4">
            <div>
              <p className="text-label font-semibold tracking-[0.04em] text-ink-muted uppercase">{tr("Voti totali")}</p>
              <p className="mt-1 font-display-wise text-[56px] leading-none tabular-nums text-ink">{formatNumber(r.totale)}</p>
            </div>
            <div className="rounded-input bg-canvas-soft px-4 py-3">
              <p className="text-label text-ink-muted">{tr("Risposta più votata")}</p>
              <p className="mt-1 text-body-lg font-bold break-words text-ink">{testa.length ? testa.map((o) => o.testo).join(' · ') : r.totale > 0 ? tr("Tutte alla pari") : '—'}</p>
              {testa.length > 1 && <p className="text-label text-ink-muted">{tr("Pari merito")}</p>}
            </div>
            <ul className="space-y-1.5 text-label text-ink-muted">
              <li className="flex items-center gap-2"><Users size={14} aria-hidden /> {tr("{v1} voti negli ultimi 5 minuti", { v1: formatNumber(r.ultimiCinqueMinuti) })}</li>
              {r.ultimoVoto && <li>{tr("Ultimo voto: {v1}", { v1: new Date(r.ultimoVoto).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) })}</li>}
              {r.verificati > 0 && <li>{tr("{v1} voti verificati via email", { v1: formatNumber(r.verificati) })}</li>}
            </ul>
          </Card>
          <Card padding="md">
            {r.totale === 0 ? (
              <EmptyState icon={BarChart3} title="Ancora nessun voto" description="Avvia la votazione e mostra il QR: appena qualcuno vota, le barre si muovono qui da sole." className="py-10" />
            ) : (
              <BarreRisultati r={r} />
            )}
          </Card>
        </div>
      )}
    </section>
  );
}

/* --------------------------------------------------------- schermo intero -- */

/**
 * Risultati da proiettare durante un evento: fondo scuro, barre grandi,
 * il QR e il link per votare, aggiornamento ogni 3 secondi. Il pulsante
 * mette la pagina a schermo intero (Esc per uscire).
 */
export function VoteSchermoPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [pieno, setPieno] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const { piano } = usePianoVote();
  const { r } = useRisultatiDalVivo(id);

  useEffect(() => {
    getQrCode(id)
      .then((x) => {
        if (x.backendType !== 'denqrvote') throw new Error('Questo QR non è una votazione DenQr Vote.');
        setQr(x);
      })
      .catch((err) => setErrore(friendlyError(err, 'Votazione non trovata.')));
    const cambia = () => setPieno(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', cambia);
    return () => document.removeEventListener('fullscreenchange', cambia);
  }, [id]);

  if (errore) return <Alert tone="error">{tr(errore)}</Alert>;
  if (!qr || !piano) return <Skeleton className="h-[480px] w-full" />;
  if (!piano.schermoIntero) {
    return (
      <Card padding="md">
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-canvas-soft text-ink"><Lock size={17} aria-hidden /></span>
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-body-lg font-bold text-ink">{tr("Risultati a schermo intero")}</p>
            <p className="mt-0.5 text-body text-ink-muted">{tr("Con Starter e Pro proietti i risultati durante eventi e presentazioni: barre grandi, QR per votare e aggiornamento in tempo reale.")}</p>
          </div>
          <ButtonLink to={linkUpgrade(piano)} variant="primary" size="sm" uppercase={false}>{tr("Passa a un piano superiore")}</ButtonLink>
        </div>
      </Card>
    );
  }
  const d = datiDi(qr);
  const a = buildQrPreview(qr);
  const commuta = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void area.current?.requestFullscreen?.().catch(() => undefined);
  };

  return (
    <div ref={area} className="fixed inset-0 z-[200] flex flex-col overflow-auto bg-[#0B1A05] p-[clamp(16px,3vw,48px)] text-white">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[clamp(14px,1.3vw,20px)] font-semibold text-yellow-500">
            <span className="size-2.5 animate-pulse rounded-pill bg-yellow-500" aria-hidden /> {tr("Risultati dal vivo")} · {titoloDi(qr)}
          </p>
          <h1 className="mt-2 text-[clamp(26px,3.6vw,60px)] leading-[1.1] font-extrabold tracking-[-0.02em] break-words">{d.domanda}</h1>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="onDark" size="sm" uppercase={false} iconLeft={pieno ? <Minimize2 size={14} /> : <Maximize2 size={14} />} onClick={commuta}>
            {pieno ? tr("Esci dallo schermo intero") : tr("Schermo intero")}
          </Button>
          <ButtonLink to={`/dashboard/vote/${qr.id}`} variant="onDark" size="sm" uppercase={false} iconLeft={<X size={14} />}>
            {tr("Chiudi")}
          </ButtonLink>
        </div>
      </div>
      <div className="mt-[clamp(20px,4vw,56px)] grid flex-1 grid-cols-1 items-start gap-[clamp(20px,4vw,64px)] lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>{r ? <BarreRisultati r={r} grande /> : null}</div>
        <div className="flex flex-col items-center gap-4 rounded-[28px] bg-white/5 p-6 text-center">
          <div className="rounded-[20px] bg-white p-4">
            <QrPreview matrix={a?.matrix} payload={qr.id} design={qr.design} size={220} showBrackets={false} />
          </div>
          <p className="text-[clamp(16px,1.4vw,22px)] font-semibold">{tr("Inquadra e vota")}</p>
          <p className="text-[clamp(14px,1.2vw,18px)] text-white/70">{qr.shortUrl.replace(/^https?:\/\//, '')}</p>
          <p className="font-display-wise text-[clamp(44px,5vw,84px)] leading-none tabular-nums text-yellow-500">{formatNumber(r?.totale ?? 0)}</p>
          <p className="-mt-2 text-[clamp(14px,1.2vw,18px)] text-white/70">{r?.totale === 1 ? tr("voto") : tr("voti")}</p>
          {(r?.stato ?? statoDi(qr)) !== 'attiva' && <p className="rounded-pill bg-white/10 px-3 py-1 text-label font-semibold">{tr((r?.stato ?? statoDi(qr)) === 'chiusa' ? 'Votazione chiusa' : (r?.stato ?? statoDi(qr)) === 'pausa' ? 'Votazione in pausa' : 'Votazione non ancora aperta')}</p>}
        </div>
      </div>
    </div>
  );
}
