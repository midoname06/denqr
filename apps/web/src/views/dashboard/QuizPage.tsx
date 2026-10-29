'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CircleHelp, ExternalLink, Eye, Lock, Pencil, Plus, Trash2, Trophy } from 'lucide-react';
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
          <EmptyState icon={CircleHelp} title="Nessun quiz ancora" description="Crea il tuo primo quiz: scrivi le domande, scegli le risposte giuste e ottieni subito il QR Code." action={crea} className="py-14" />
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

      <RisultatiDelQuiz qrId={qr.id} />

      <EliminaQuiz qr={elimina ? qr : null} onClose={() => setElimina(false)} onEliminato={() => router.push('/dashboard/quiz')} />
    </>
  );
}

/* ------------------------------------------------------------ risultati -- */

function Numero({ etichetta, valore, sotto }: { etichetta: string; valore: string; sotto?: string }) {
  const tr = useT();
  return (
    <Card padding="md">
      <p className="text-label text-ink-muted">{tr(etichetta)}</p>
      <p className="mt-1 font-display-wise text-[32px] leading-none tabular-nums text-ink">{valore}</p>
      {sotto && <p className="mt-1 text-label text-ink-muted">{sotto}</p>}
    </Card>
  );
}

function RisultatiDelQuiz({ qrId }: { qrId: string }) {
  const tr = useT();
  const [r, setR] = useState<RisultatiQuiz | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const { piano } = usePianoQuiz();
  useEffect(() => {
    risultatiQuiz(qrId)
      .then(setR)
      .catch((e) => setErrore(friendlyError(e, 'Impossibile caricare i risultati.')));
  }, [qrId]);

  return (
    <section aria-labelledby="risultati-titolo">
      <h2 id="risultati-titolo" className="mb-4 text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{tr("Risultati")}</h2>
      {errore && <Alert tone="error" className="mb-4">{tr(errore)}</Alert>}
      {!r ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Numero etichetta="Partecipanti" valore={formatNumber(r.partecipanti)} sotto={tr("Hanno iniziato il quiz")} />
            <Numero etichetta="Quiz completati" valore={formatNumber(r.completati)} sotto={r.partecipanti ? tr("{v1}% di chi ha iniziato", { v1: Math.round((r.completati / r.partecipanti) * 100) }) : undefined} />
            <Numero
              etichetta="Punteggio medio"
              valore={r.completati ? `${r.mediaPercentuale}%` : '—'}
              sotto={r.completati ? tr("{v1} risposte giuste in media", { v1: String(r.mediaPunti).replace('.', ',') }) : tr("Ancora nessun quiz completato")}
            />
          </div>

          {!r.completi ? (
            <Card padding="md" className="mt-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-input bg-canvas-soft text-ink"><Lock size={16} aria-hidden /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-body font-semibold text-ink">{tr("Classifica e risposte per domanda")}</p>
                  <p className="mt-0.5 text-label text-ink-muted">{tr("Con Starter e Pro vedi la classifica e, per ogni domanda, quante risposte giuste e sbagliate sono arrivate.")}</p>
                  <ButtonLink to={linkUpgrade(piano)} variant="primary" size="sm" uppercase={false} className="mt-3">{tr("Passa a un piano superiore")}</ButtonLink>
                </div>
              </div>
            </Card>
          ) : (
            <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <Card padding="md">
                <h3 className="flex items-center gap-2 text-body-lg font-bold text-ink"><Trophy size={17} aria-hidden /> {tr("Classifica")}</h3>
                {r.classifica && r.classifica.length > 0 ? (
                  <ol className="mt-3">
                    {r.classifica.map((v) => (
                      <li key={v.pos} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
                        <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-pill text-label font-bold tabular-nums', v.pos === 1 ? 'bg-ink text-white' : 'bg-canvas-soft text-ink')}>{v.pos}</span>
                        <span className="min-w-0 flex-1 truncate text-body font-semibold text-ink">{v.nome || tr("Anonimo")}</span>
                        <span className="text-label text-ink-muted tabular-nums"><b className="text-ink">{v.punti}/{v.totale}</b> · {durataQuiz(v.durata * 1000)}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-label text-ink-muted">{tr("Qui compare chi completa il quiz e accetta di comparire in classifica (se la classifica è attiva).")}</p>
                )}
              </Card>
              <Card padding="md">
                <h3 className="text-body-lg font-bold text-ink">{tr("Risposte per domanda")}</h3>
                <ol className="mt-3 space-y-4">
                  {(r.domande ?? []).map((q, i) => {
                    const totale = q.opzioni.reduce((a, o) => a + o.scelte, 0);
                    return (
                      <li key={q.id}>
                        <p className="text-body font-semibold break-words text-ink">{i + 1}. {q.testo}</p>
                        <p className="mt-0.5 text-label text-ink-muted">
                          <span className="font-semibold text-green-600">{q.giuste === 1 ? tr("1 giusta") : tr("{v1} giuste", { v1: q.giuste })}</span> · <span className="font-semibold text-red-600">{q.sbagliate === 1 ? tr("1 sbagliata") : tr("{v1} sbagliate", { v1: q.sbagliate })}</span>
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {q.opzioni.map((o, k) => {
                            const p = totale ? Math.round((o.scelte / totale) * 100) : 0;
                            return (
                              <li key={k}>
                                <div className="flex items-center justify-between gap-3 text-label">
                                  <span className={cn('min-w-0 truncate', o.giusta ? 'font-semibold text-ink' : 'text-ink-muted')}>
                                    {o.giusta && '✓ '}{o.testo}
                                  </span>
                                  <span className="shrink-0 tabular-nums text-ink-muted">{formatNumber(o.scelte)} · {p}%</span>
                                </div>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-pill bg-canvas-soft" aria-hidden>
                                  <div className={cn('h-full rounded-pill', o.giusta ? 'bg-green-500' : 'bg-line-strong')} style={{ width: `${p}%` }} />
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </li>
                    );
                  })}
                </ol>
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
