'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, BarChart3, CheckCircle2, ChevronDown, CircleHelp, Clock, ExternalLink, Eye, Lock, Pencil, Plus, Trash2, Trophy } from 'lucide-react';
import { durataQuiz, type QuizData } from '@qrv/core';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { QrPreview } from '@/components/qr/QrPreview';
import { PaginaOnline, type TestiQrOnline } from '@/components/denqr-page/PageBuilder';
import { archiveQrCode, changeQrDestination, getQrCode, listQrCodes, riepilogoQuiz, risultatiQuiz, type RiepilogoQuiz, type RisultatiQuiz } from '@/services/qrCodesService';
import type { GeneratedQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { buildQrPreview } from '@/lib/qrPreview';
import { DEFAULT_DESIGN, type QrCodeRecord, type QrDesign } from '@/types/qr';
import { formatDate, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';
import { InvitoUpgrade, linkUpgrade } from './idealabPiano';
import { ConsumoPianoQuiz, usePianoQuiz } from './quizPiano';
import { apriAnteprimaQuiz } from './QuizEditorPage';

/**
 * DenQr Quiz in dashboard: la lista dei quiz e, per ognuno, il QR con il
 * link pubblico e i risultati (partecipanti, punteggio medio, classifica e
 * risposte per domanda). Ogni quiz è un QR dinamico di tipo `denqrquiz`.
 */

const TESTI_QR: TestiQrOnline = {
  online: 'Il tuo quiz è online',
  titolo: 'Il QR del quiz',
  testo: 'Chi inquadra questo QR apre il quiz e risponde una domanda alla volta. I risultati arrivano qui sotto.',
  apri: 'Apri la pagina pubblica',
};

const datiDi = (r: QrCodeRecord): Partial<QuizData> => (r.payload ?? {}) as Partial<QuizData>;
const titoloDi = (r: QrCodeRecord) => datiDi(r).title || r.name;

/* ------------------------------------------------------------- elenco -- */

export function QuizListaPage() {
  const tr = useT();
  const [rows, setRows] = useState<QrCodeRecord[] | null>(null);
  const [conti, setConti] = useState<Map<string, RiepilogoQuiz>>(new Map());
  const [elimina, setElimina] = useState<QrCodeRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const { piano, ricarica: ricaricaPiano } = usePianoQuiz();

  const carica = useCallback(() => {
    listQrCodes({ typeId: 'denqrquiz' })
      .then(setRows)
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare i quiz.')));
    riepilogoQuiz()
      .then((l) => setConti(new Map(l.map((x) => [x.qrId, x]))))
      .catch(() => undefined);
  }, []);
  useEffect(() => carica(), [carica]);

  const crea = (
    <ButtonLink to="/dashboard/quiz/nuovo" variant="primary" size="md" uppercase={false} iconLeft={<Plus size={16} />}>
      {tr("Crea quiz")}
    </ButtonLink>
  );

  return (
    <>
      <PageHeader title="Quiz" description="Crea un quiz con un QR Code: chi lo inquadra risponde alle domande, vede il punteggio e, se vuoi, la classifica." actions={crea} />
      <ConsumoPianoQuiz piano={piano} />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-56 w-full" /><Skeleton className="h-56 w-full" />
        </div>
      ) : rows.length === 0 ? (
        <Card padding="none">
          <EmptyState icon={CircleHelp} title="Nessun quiz ancora" description="Crea il tuo primo quiz: parti da un modello pronto o da zero, scegli le risposte giuste e ottieni subito il QR Code." action={crea} className="py-14" />
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const c = conti.get(r.id);
            const d = datiDi(r);
            const n = d.domande?.length ?? 0;
            return (
              <li key={r.id}>
                <Card padding="md" className="flex h-full flex-col">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap gap-1.5">
                        {d.pubblicato ? <Badge tone="green">{tr("Pubblicato")}</Badge> : <Badge tone="neutral">{tr("Bozza")}</Badge>}
                        <Badge tone="neutral">{n === 1 ? tr("1 domanda") : tr("{v1} domande", { v1: n })}</Badge>
                      </div>
                      <h2 className="text-body-lg font-semibold break-words text-ink">{titoloDi(r)}</h2>
                      {d.description && <p className="mt-1 line-clamp-2 text-body text-ink-muted">{d.description}</p>}
                      <p className="mt-2 text-label text-ink-muted">{tr("Creato il")}{' '}{formatDate(r.createdAt)}</p>
                    </div>
                    <QrPreview matrix={buildQrPreview(r)?.matrix} payload={r.id} design={r.design} size={64} showBrackets={false} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-input bg-canvas-soft px-4 py-3">
                    <div>
                      <p className="text-label text-ink-muted">{tr("Partecipanti")}</p>
                      <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink">{formatNumber(c?.partecipanti ?? 0)}</p>
                    </div>
                    <div>
                      <p className="text-label text-ink-muted">{tr("Completati")}</p>
                      <p className="font-display-wise text-[28px] leading-none tabular-nums text-ink">{formatNumber(c?.completati ?? 0)}</p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <ButtonLink to={`/dashboard/quiz/${r.id}`} variant="dark" size="sm" rounded="input" uppercase={false} iconLeft={<Eye size={13} />}>
                      {tr("Visualizza")}
                    </ButtonLink>
                    <ButtonLink to={`/dashboard/quiz/${r.id}/modifica`} variant="outline" size="sm" rounded="input" uppercase={false} iconLeft={<Pencil size={13} />}>
                      {tr("Modifica")}
                    </ButtonLink>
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

      <EliminaQuiz
        qr={elimina}
        onClose={() => setElimina(null)}
        onEliminato={() => {
          setElimina(null);
          setAvviso('Quiz spostato nel Cestino.');
          carica();
          ricaricaPiano();
        }}
      />
    </>
  );
}

function EliminaQuiz({ qr, onClose, onEliminato }: { qr: QrCodeRecord | null; onClose: () => void; onEliminato: () => void }) {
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
      setErrore(friendlyError(e, 'Impossibile eliminare il quiz.'));
    } finally {
      setOccupato(false);
    }
  };
  return (
    <Modal
      open={Boolean(qr)}
      onClose={onClose}
      title={tr("Eliminare “{v1}”?", { v1: qr ? titoloDi(qr) : '' })}
      description={tr("Il quiz va nel Cestino: il QR smette di funzionare. Dal Cestino puoi ripristinarlo entro 30 giorni; dopo viene eliminato per sempre, con i suoi risultati.")}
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

export function QuizDettaglioPage({ id }: { id: string }) {
  const tr = useT();
  const router = useRouter();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [design, setDesign] = useState<QrDesign>(DEFAULT_DESIGN);
  const [elimina, setElimina] = useState(false);
  const [pubblico, setPubblico] = useState(false);

  useEffect(() => {
    setNuovo(new URLSearchParams(window.location.search).get('nuovo') === '1');
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrquiz') throw new Error('Questo QR non è un DenQr Quiz.');
        setQr(r);
        setDesign(r.design);
      })
      .catch((err) => setErrore(friendlyError(err, 'Quiz non trovato.')));
  }, [id]);

  const generato: GeneratedQr | undefined = useMemo(() => {
    if (!qr) return undefined;
    const a = buildQrPreview(qr);
    if (!a) return undefined;
    return { id: qr.id, persisted: true, typeId: 'denqrquiz', name: qr.name, content: a.content, matrix: a.matrix, design: qr.design, mode: 'dynamic', shortUrl: qr.shortUrl };
  }, [qr]);

  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/quiz" className="font-semibold underline">{tr("Torna ai quiz")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[480px] w-full" />;
  const d = datiDi(qr);

  const pubblica = async () => {
    setPubblico(true);
    try {
      const r = await changeQrDestination(qr.id, { ...d, pubblicato: true });
      setQr((q) => (q ? { ...q, payload: r.payload } : q));
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile pubblicare il quiz.'));
    } finally {
      setPubblico(false);
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <Link href="/dashboard/quiz" className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
            <ArrowLeft size={14} aria-hidden /> {tr("I miei quiz")}
          </Link>
          <h1 className="mt-2 text-display-app break-words text-ink">{titoloDi(qr)}</h1>
          {d.description && <p className="mt-1 max-w-[70ch] text-body whitespace-pre-line text-ink-muted">{d.description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" uppercase={false} iconLeft={<ExternalLink size={14} />} onClick={() => apriAnteprimaQuiz({ ...(d as QuizData), domande: d.domande ?? [], pubblicato: true }, tr)}>
            {tr("Anteprima")}
          </Button>
          <ButtonLink to={`/dashboard/quiz/${qr.id}/modifica`} variant="outline" size="sm" uppercase={false} iconLeft={<Pencil size={14} />}>{tr("Modifica")}</ButtonLink>
          <Button variant="outline" size="sm" iconLeft={<Trash2 size={14} />} onClick={() => setElimina(true)}>{tr("Elimina")}</Button>
        </div>
      </div>

      {!d.pubblicato && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-input border border-line bg-surface px-4 py-3">
          <p className="min-w-0 flex-1 basis-64 text-body text-ink">
            {tr("Il quiz è una bozza: chi inquadra il QR vede “Quiz non ancora aperto”. Pubblicalo quando le domande sono pronte.")}
          </p>
          <Button variant="primary" size="sm" uppercase={false} loading={pubblico} onClick={() => void pubblica()}>{tr("Pubblica")}</Button>
        </div>
      )}

      {generato && <PaginaOnline qr={generato} link={qr.shortUrl} design={design} onDesign={(p) => setDesign((x) => ({ ...x, ...p }))} modifica={!nuovo} testi={TESTI_QR} />}

      <RisultatiDelQuiz qrId={qr.id} totaleDomande={d.domande?.length ?? 0} />

      <EliminaQuiz qr={elimina ? qr : null} onClose={() => setElimina(false)} onEliminato={() => router.push('/dashboard/quiz')} />
    </>
  );
}

/* ------------------------------------------------------------ risultati -- */

/** Quanto è andata bene una domanda: verde da 75% di risposte giuste, giallo da 40%, rosso sotto. */
function livello(p: number): { testo: string; pastiglia: string; barra: string } {
  if (p >= 75) return { testo: 'Facile', pastiglia: 'bg-green-100 text-green-600', barra: 'bg-green-500' };
  if (p >= 40) return { testo: 'Media', pastiglia: 'bg-[#FFF4DC] text-[#8A5A00]', barra: 'bg-[#F5A524]' };
  return { testo: 'Difficile', pastiglia: 'bg-red-100 text-red-500', barra: 'bg-red-500' };
}

/** Anello del punteggio medio (SVG: nitido e senza librerie). */
function Anello({ percento }: { percento: number }) {
  const r = 52;
  const giro = 2 * Math.PI * r;
  const colore = percento >= 75 ? '#22C55E' : percento >= 40 ? '#F5A524' : '#D03238';
  return (
    <div className="relative size-[148px] shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E8EBE6" strokeWidth="12" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={colore} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(giro * percento) / 100} ${giro}`} className="transition-[stroke-dasharray] duration-700" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display-wise text-[38px] leading-none tabular-nums text-ink">{percento}%</span>
      </div>
    </div>
  );
}

function Indicatore({ etichetta, valore, nota, children }: { etichetta: string; valore: string; nota?: string; children?: ReactNode }) {
  const tr = useT();
  return (
    <div className="min-w-0 rounded-input bg-canvas-soft/60 px-4 py-3">
      <p className="text-label text-ink-subtle">{tr(etichetta)}</p>
      <p className="mt-1 font-display-wise text-[28px] leading-none tabular-nums text-ink">{valore}</p>
      {nota && <p className="mt-1.5 text-label text-ink-subtle">{nota}</p>}
      {children}
    </div>
  );
}

const FASCE = [
  { chiave: 'piena', etichetta: 'Tutto giusto', colore: '#163300' },
  { chiave: 'alta', etichetta: '80% o più', colore: '#22C55E' },
  { chiave: 'media', etichetta: 'Almeno la metà', colore: '#F5A524' },
  { chiave: 'bassa', etichetta: 'Meno della metà', colore: '#D03238' },
] as const;

/** Come è andata: una barra sola divisa per fasce di punteggio, con la legenda sotto. */
function Distribuzione({ fasce }: { fasce: NonNullable<RisultatiQuiz['fasce']> }) {
  const tr = useT();
  const totale = FASCE.reduce((a, f) => a + fasce[f.chiave], 0);
  if (!totale) return null;
  return (
    <div>
      <p className="text-body font-semibold text-ink">{tr("Come è andata")}</p>
      <div className="mt-2 flex h-3 overflow-hidden rounded-pill bg-canvas-soft" role="img" aria-label={FASCE.map((f) => `${tr(f.etichetta)}: ${fasce[f.chiave]}`).join(', ')}>
        {FASCE.map((f) => (fasce[f.chiave] ? <span key={f.chiave} style={{ width: `${(fasce[f.chiave] / totale) * 100}%`, background: f.colore }} /> : null))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
        {FASCE.map((f) => (
          <li key={f.chiave} className="flex items-center gap-2 text-label text-ink-subtle">
            <span className="size-2.5 shrink-0 rounded-pill" style={{ background: f.colore }} aria-hidden />
            <span className="min-w-0 flex-1 truncate">{tr(f.etichetta)}</span>
            <b className="tabular-nums text-ink">{formatNumber(fasce[f.chiave])}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

type DomandaRisultato = NonNullable<RisultatiQuiz['domande']>[number];
const percentoGiuste = (q: DomandaRisultato) => (q.giuste + q.sbagliate ? Math.round((q.giuste / (q.giuste + q.sbagliate)) * 100) : null);

/** Una domanda: in chiaro la quota di risposte giuste; aprendola, quante volte è stata scelta ogni risposta. */
function RigaDomanda({ q, n }: { q: DomandaRisultato; n: number }) {
  const tr = useT();
  const p = percentoGiuste(q);
  const l = p === null ? null : livello(p);
  const scelte = q.opzioni.reduce((a, o) => a + o.scelte, 0);
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 py-3.5 [&::-webkit-details-marker]:hidden">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-canvas-soft text-label font-bold tabular-nums text-ink">{n}</span>
          <div className="min-w-0 flex-1">
            <p className="text-body font-semibold break-words text-ink">{q.testo}</p>
            {p !== null && l && (
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-pill bg-canvas-soft" aria-hidden>
                  <div className={cn('h-full rounded-pill', l.barra)} style={{ width: `${p}%` }} />
                </div>
                <span className="w-24 shrink-0 text-right text-label tabular-nums text-ink-subtle">{tr("{v1}% giuste", { v1: p })}</span>
              </div>
            )}
          </div>
          {l ? <span className={cn('hidden shrink-0 rounded-pill px-2.5 py-1 text-label font-semibold sm:inline-block', l.pastiglia)}>{tr(l.testo)}</span> : <span className="shrink-0 text-label text-ink-subtle">{tr("Nessuna risposta")}</span>}
          <ChevronDown size={16} className="shrink-0 text-ink-subtle transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <ul className="mb-4 ml-11 space-y-2.5 rounded-input bg-canvas-soft/60 p-3">
          {q.opzioni.map((o, k) => {
            const quota = scelte ? Math.round((o.scelte / scelte) * 100) : 0;
            return (
              <li key={k}>
                <div className="flex items-center justify-between gap-3 text-label">
                  <span className={cn('flex min-w-0 items-center gap-1.5', o.giusta ? 'font-semibold text-ink' : 'text-ink-subtle')}>
                    {o.giusta ? <CheckCircle2 size={14} className="shrink-0 text-green-600" aria-label={tr("Risposta giusta")} /> : <span className="size-3.5 shrink-0" aria-hidden />}
                    <span className="truncate">{o.testo}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-ink-subtle">{o.scelte === 1 ? tr("1 volta") : tr("{v1} volte", { v1: formatNumber(o.scelte) })} · {quota}%</span>
                </div>
                <div className="mt-1 ml-5 h-1.5 overflow-hidden rounded-pill bg-surface" aria-hidden>
                  <div className={cn('h-full rounded-pill', o.giusta ? 'bg-green-500' : 'bg-line-strong')} style={{ width: `${quota}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </details>
    </li>
  );
}

const MEDAGLIE = ['bg-[#F5C542] text-ink', 'bg-[#D5D9DE] text-ink', 'bg-[#E3A672] text-ink'];

function Classifica({ voci }: { voci: NonNullable<RisultatiQuiz['classifica']> }) {
  const tr = useT();
  if (!voci.length) {
    return (
      <p className="mt-2 text-label text-ink-subtle">
        {tr("Qui compare chi completa il quiz e accetta di comparire in classifica (se la classifica è attiva).")}
      </p>
    );
  }
  return (
    <ol className="mt-3 space-y-1">
      {voci.map((v) => (
        <li key={v.pos} className={cn('flex items-center gap-3 rounded-input px-2.5 py-2', v.pos <= 3 && 'bg-canvas-soft/60')}>
          <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-pill text-label font-bold tabular-nums', MEDAGLIE[v.pos - 1] ?? 'bg-surface text-ink-subtle ring-1 ring-line')}>{v.pos}</span>
          <span className={cn('min-w-0 flex-1 truncate text-body', v.nome ? 'font-semibold text-ink' : 'text-ink-subtle')}>{v.nome || tr("Anonimo")}</span>
          <span className="shrink-0 text-right text-label tabular-nums text-ink-subtle">
            <b className="text-body text-ink">{v.punti}/{v.totale}</b>
            <span className="ml-2 inline-flex items-center gap-1"><Clock size={12} aria-hidden />{durataQuiz(v.durata * 1000)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function RisultatiDelQuiz({ qrId, totaleDomande }: { qrId: string; totaleDomande: number }) {
  const tr = useT();
  const [r, setR] = useState<RisultatiQuiz | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const { piano } = usePianoQuiz();
  useEffect(() => {
    risultatiQuiz(qrId)
      .then(setR)
      .catch((e) => setErrore(friendlyError(e, 'Impossibile caricare i risultati.')));
  }, [qrId]);

  const domande = r?.domande ?? [];
  /* La domanda da rivedere: la più sbagliata tra quelle con almeno una risposta, se sotto il 75%. */
  const daRivedere = domande
    .map((q, i) => ({ q, i, p: percentoGiuste(q) }))
    .filter((x): x is { q: DomandaRisultato; i: number; p: number } => x.p !== null && x.p < 75)
    .sort((a, b) => a.p - b.p)[0];
  const giudizio = !r?.completati ? null : r.mediaPercentuale >= 75 ? 'Il quiz è andato bene: la maggior parte risponde giusto.' : r.mediaPercentuale >= 40 ? 'Difficoltà nella media: qualche domanda mette in difficoltà.' : 'Il quiz risulta difficile: guarda le domande più sbagliate.';

  return (
    <section aria-labelledby="risultati-titolo" className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="risultati-titolo" className="text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{tr("Risultati")}</h2>
          <p className="mt-0.5 text-label text-ink-subtle">{tr("Si aggiornano ogni volta che apri questa pagina.")}</p>
        </div>
      </div>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {!r ? (
        <Skeleton className="h-64 w-full" />
      ) : r.completati === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={BarChart3}
            title="Ancora nessun risultato"
            description={
              r.partecipanti
                ? tr("{v1} persone hanno iniziato il quiz ma nessuna l’ha ancora finito. Appena qualcuno lo completa, qui vedi punteggi, classifica e risposte.", { v1: formatNumber(r.partecipanti) })
                : tr("Fai inquadrare il QR o condividi il link: appena qualcuno completa il quiz, qui vedi punteggi, classifica e risposte.")
            }
            className="py-12"
          />
        </Card>
      ) : (
        <>
          <Card padding="md">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex items-center gap-5">
                <Anello percento={r.mediaPercentuale} />
                <div className="min-w-0 lg:max-w-[220px]">
                  <p className="text-label font-semibold tracking-[0.04em] text-ink-subtle uppercase">{tr("Punteggio medio")}</p>
                  <p className="mt-1 text-body-lg font-bold text-ink">
                    {r.mediaPunti === 1
                      ? tr("1 risposta giusta su {v1}", { v1: totaleDomande })
                      : tr("{v1} risposte giuste su {v2}", { v1: String(r.mediaPunti).replace('.', ','), v2: totaleDomande })}
                  </p>
                  {giudizio && <p className="mt-1 text-label text-ink-subtle">{tr(giudizio)}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Indicatore etichetta="Partecipanti" valore={formatNumber(r.partecipanti)} nota={tr("Hanno iniziato")} />
                <Indicatore etichetta="Completati" valore={formatNumber(r.completati)} nota={r.partecipanti ? tr("{v1}% arriva alla fine", { v1: Math.round((r.completati / r.partecipanti) * 100) }) : undefined} />
                {r.tempoMedio !== undefined && <Indicatore etichetta="Tempo medio" valore={durataQuiz(r.tempoMedio * 1000)} nota={tr("minuti:secondi")} />}
                <Indicatore etichetta="Domande" valore={formatNumber(totaleDomande)} nota={tr("Ognuna vale 1 punto")} />
              </div>
              {r.fasce ? <Distribuzione fasce={r.fasce} /> : <span className="hidden lg:block" />}
            </div>
          </Card>

          {!r.completi ? (
            <Card padding="md" className="mt-4">
              <div className="flex flex-wrap items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-canvas-soft text-ink"><Lock size={17} aria-hidden /></span>
                <div className="min-w-0 flex-1 basis-64">
                  <p className="text-body-lg font-bold text-ink">{tr("Classifica e risposte per domanda")}</p>
                  <p className="mt-0.5 text-body text-ink-subtle">{tr("Con Starter e Pro vedi la classifica e, per ogni domanda, quante persone hanno scelto ogni risposta: capisci subito quali domande sono troppo difficili.")}</p>
                </div>
                <ButtonLink to={linkUpgrade(piano)} variant="primary" size="sm" uppercase={false}>{tr("Passa a un piano superiore")}</ButtonLink>
              </div>
            </Card>
          ) : (
            <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <Card padding="md">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-body-lg font-bold text-ink">{tr("Domanda per domanda")}</h3>
                  <p className="text-label text-ink-subtle">{tr("Tocca una domanda per vedere le risposte scelte.")}</p>
                </div>
                {daRivedere && (
                  <div className="mt-3 flex items-start gap-3 rounded-input bg-red-100 px-4 py-3">
                    <AlertTriangle size={17} className="mt-0.5 shrink-0 text-red-500" aria-hidden />
                    <p className="min-w-0 text-body text-ink">
                      <b>{tr("Da rivedere: domanda {v1}", { v1: daRivedere.i + 1 })}</b>
                      {' · '}
                      {daRivedere.p === 0
                        ? tr("nessuno risponde giusto. Forse è poco chiara o la risposta giusta è ambigua.")
                        : tr("solo il {v1}% risponde giusto. Forse è poco chiara o la risposta giusta è ambigua.", { v1: daRivedere.p })}
                    </p>
                  </div>
                )}
                <ol className="mt-2">
                  {domande.map((q, i) => (
                    <RigaDomanda key={q.id} q={q} n={i + 1} />
                  ))}
                </ol>
              </Card>
              <Card padding="md">
                <h3 className="flex items-center gap-2 text-body-lg font-bold text-ink"><Trophy size={17} aria-hidden /> {tr("Classifica")}</h3>
                <p className="mt-0.5 text-label text-ink-subtle">{tr("Prima chi ha più punti, a parità chi è stato più veloce.")}</p>
                <Classifica voci={r.classifica ?? []} />
              </Card>
            </div>
          )}
          {piano && piano.partecipazioni.limite !== null && piano.partecipazioni.usati >= piano.partecipazioni.limite && (
            <InvitoUpgrade
              piano={piano}
              className="mt-4"
              testo={tr("Questo mese i tuoi quiz hanno raggiunto le partecipazioni previste dal piano {v1}: ripartono il mese prossimo.", { v1: piano.piano.nome })}
            />
          )}
        </>
      )}
    </section>
  );
}
