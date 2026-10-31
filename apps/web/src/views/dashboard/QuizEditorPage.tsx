'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, CheckCircle2, CircleHelp, ExternalLink, LayoutTemplate, ListChecks, Plus, QrCode, Send, ToggleLeft, Trash2, Trophy, X } from 'lucide-react';
import { FORM_LINGUE, QUIZ_LIMITI, QUIZ_TEMI, coloriTemaQuiz, quizDocument, type DomandaQuiz, type FormLang, type QuizData, type TemaQuiz, type Testata } from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { EditorTestata } from '@/components/qr/EditorTestata';
import { Skeleton } from '@/components/ui/EmptyState';
import { changeQrDestination, getQrCode, renameQrCode } from '@/services/qrCodesService';
import { generateQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { DEFAULT_DESIGN, type QrCodeRecord } from '@/types/qr';
import { cn } from '@/utils/cn';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { quizTradotto } from '@/lib/esempiTradotti';
import { MODELLI_QUIZ, NOMI_TEMI, modelloQuiz, type ModelloQuiz } from '@/lib/modelliQuiz';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { Passo } from './IdeaLabEditorPage';
import { InvitoUpgrade } from './idealabPiano';
import { usePianoQuiz } from './quizPiano';

/**
 * DenQr Quiz, creazione e modifica in una pagina: a sinistra titolo,
 * domande (scelta multipla da 2 a 4 risposte o vero/falso, con la risposta
 * giusta), classifica, lingua e marchio; a destra il telefono con la pagina
 * pubblica vera (`quizDocument`), che si può provare fino al risultato.
 */

const TITOLO_MAX = 120;
const DESCRIZIONE_MAX = 1000;

type Tr = ReturnType<typeof useT>;

const linguaValida = (l: unknown): FormLang => (typeof l === 'string' && l in FORM_LINGUE ? (l as FormLang) : 'it');
const datiDi = (r: QrCodeRecord): Partial<QuizData> => (r.payload ?? {}) as Partial<QuizData>;
const nuovoId = () => `q${Math.random().toString(36).slice(2, 9)}`;

const nuovaDomanda = (tipo: DomandaQuiz['tipo']): DomandaQuiz => ({ id: nuovoId(), tipo, testo: '', opzioni: tipo === 'multipla' ? ['', ''] : [], corretta: 0 });

/** Cosa manca a una domanda per poterla pubblicare (le stesse regole dello schema sul server). */
function problemaDomanda(d: DomandaQuiz, tr: Tr): string | null {
  if (!d.testo.trim()) return tr("Scrivi il testo della domanda.");
  if (d.tipo === 'multipla') {
    if (d.opzioni.length < QUIZ_LIMITI.opzioniMin || d.opzioni.some((o) => !o.trim())) return tr("Scrivi tutte le risposte (da 2 a 4).");
    if (d.corretta >= d.opzioni.length) return tr("Scegli la risposta giusta.");
  }
  return null;
}

/**
 * Nuovo quiz. Senza `?modello=` mostra prima i modelli pronti (stile e
 * domande già scritte) e "Parti da zero"; con `?modello=<id>` o
 * `?modello=vuoto` apre l'editor. Indietro torna alla scelta.
 */
export function QuizNuovoPage() {
  const tr = useT();
  const lingua = useLingua();
  // undefined = non ancora letto; 'scelta' = modelli; null = quiz vuoto.
  const [modello, setModello] = useState<ModelloQuiz | null | 'scelta' | undefined>(undefined);
  useEffect(() => {
    const leggi = () => {
      const id = new URLSearchParams(window.location.search).get('modello');
      setModello(id ? modelloQuiz(id) : 'scelta');
    };
    leggi();
    window.addEventListener('popstate', leggi);
    return () => window.removeEventListener('popstate', leggi);
  }, []);
  const vai = (id: string | null) => {
    window.history.pushState(null, '', id ? `?modello=${encodeURIComponent(id)}` : window.location.pathname);
    setModello(id ? modelloQuiz(id) : 'scelta');
    window.scrollTo({ top: 0 });
  };
  if (modello === undefined) return <Skeleton className="h-[640px] w-full" />;
  if (modello === 'scelta') return <SceltaModelloQuiz onScegli={vai} />;
  return (
    <EditorQuiz
      key={`${modello?.id ?? 'vuoto'}-${lingua}`}
      modello={modello ? { ...quizTradotto(modello.dati, tr), lang: linguaValida(lingua) } : undefined}
      onModelli={() => vai(null)}
    />
  );
}

/** La pagina pubblica di un modello, rimpicciolita: si vede lo stile vero, non un disegno. */
function MiniaturaQuiz({ dati }: { dati: QuizData }) {
  const tr = useT();
  const srcDoc = useMemo(() => quizDocument(dati, { inizioUrl: '#', fineUrl: '#', anteprima: true }), [dati]);
  return (
    <div className="relative h-[230px] overflow-hidden rounded-[18px]" style={{ background: coloriTemaQuiz(dati.tema).sfondo }}>
      <iframe
        title={tr("Anteprima del modello {v1}", { v1: dati.title })}
        srcDoc={srcDoc}
        sandbox=""
        tabIndex={-1}
        aria-hidden
        loading="lazy"
        className="pointer-events-none absolute top-0 left-1/2 block h-[560px] w-[760px] origin-top -translate-x-1/2 scale-[0.42] border-0"
      />
    </div>
  );
}

/** I modelli pronti, con in testa "Parti da zero". */
function SceltaModelloQuiz({ onScegli }: { onScegli: (id: string) => void }) {
  const tr = useT();
  const lingua = useLingua();
  const categorie = ['Tutti', ...new Set(MODELLI_QUIZ.map((x) => x.categoria))];
  const [cat, setCat] = useState('Tutti');
  const lista = MODELLI_QUIZ.filter((x) => cat === 'Tutti' || x.categoria === cat);
  const datiDelModello = (x: ModelloQuiz): QuizData => ({ ...quizTradotto(x.dati, tr), lang: linguaValida(lingua), pubblicato: true });
  return (
    <>
      <div className="mb-6">
        <Link href="/dashboard/quiz" className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> {tr("I miei quiz")}
        </Link>
        <h1 className="mt-2 text-display-app text-ink">{tr("Crea un quiz")}</h1>
        <p className="mt-1 max-w-[62ch] text-body text-ink-muted">
          {tr("Parti da un modello pronto, con lo stile grafico e cinque domande già scritte, oppure da zero. Dopo puoi cambiare tutto: domande, risposte e stile.")}
        </p>
      </div>
      <div role="tablist" aria-label={tr("Categorie")} className="mb-5 flex flex-wrap gap-2">
        {categorie.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cn('min-h-10 rounded-pill px-4 text-body font-semibold transition-colors', cat === c ? 'bg-ink text-white' : 'bg-surface text-ink ring-1 ring-line hover:bg-canvas-soft')}
          >
            {tr(c)}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <li>
          <div className="flex h-full flex-col rounded-card border-2 border-dashed border-line-strong bg-surface p-5">
            <div className="mb-4 flex h-[230px] items-center justify-center rounded-[18px] bg-canvas-soft">
              <span className="flex size-14 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                <Plus size={26} strokeWidth={2.5} />
              </span>
            </div>
            <Badge tone="neutral" className="self-start">{tr("Da zero")}</Badge>
            <h2 className="mt-3 text-body-lg font-semibold text-ink">{tr("Parti da zero")}</h2>
            <p className="mt-1 text-body text-ink-muted">{tr("Un quiz vuoto con lo stile classico DenQr: scrivi tu domande e risposte.")}</p>
            <div className="mt-auto flex justify-end pt-5">
              <Button variant="outline" size="sm" uppercase={false} iconRight={<ArrowRight size={14} />} onClick={() => onScegli('vuoto')}>
                {tr("Crea quiz vuoto")}
              </Button>
            </div>
          </div>
        </li>
        {lista.map((x) => {
          const dati = datiDelModello(x);
          return (
            <li key={x.id}>
              <Card padding="md" className="flex h-full flex-col">
                <MiniaturaQuiz dati={dati} />
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{tr(x.categoria)}</Badge>
                  <Badge tone="neutral">{tr("Stile {v1}", { v1: tr(NOMI_TEMI[x.dati.tema ?? 'denqr']) })}</Badge>
                </div>
                <h2 className="mt-3 text-body-lg font-semibold text-ink">{dati.title}</h2>
                <p className="mt-1 text-body text-ink-muted">{tr(x.descrizione)}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                  <span className="text-label text-ink-muted">{tr("{v1} domande", { v1: dati.domande.length })}</span>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" uppercase={false} iconLeft={<ExternalLink size={13} />} onClick={() => apriAnteprimaQuiz(dati, tr)}>
                      {tr("Prova")}
                    </Button>
                    <Button variant="primary" size="sm" uppercase={false} iconRight={<ArrowRight size={14} />} onClick={() => onScegli(x.id)}>
                      {tr("Usa questo modello")}
                    </Button>
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Campioni degli stili: si sceglie con un tocco e l'anteprima a destra cambia subito. */
function SceltaTema({ valore, onCambia }: { valore: TemaQuiz; onCambia: (t: TemaQuiz) => void }) {
  const tr = useT();
  return (
    <div role="radiogroup" aria-label={tr("Stile della pagina")} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {QUIZ_TEMI.map((t) => {
        const c = coloriTemaQuiz(t);
        const scelto = valore === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={scelto}
            onClick={() => onCambia(t)}
            className={cn('group rounded-input border-2 p-1.5 text-left transition-colors', scelto ? 'border-ink' : 'border-transparent hover:border-line-strong')}
          >
            <span className="relative block h-20 overflow-hidden rounded-[10px]" style={{ background: c.sfondo }} aria-hidden>
              <span className="absolute inset-x-3 top-2.5 bottom-0 overflow-hidden rounded-t-[8px] bg-white shadow-sm">
                <span className="flex h-7 items-center justify-center" style={{ background: c.testa }}>
                  <span className="h-1.5 w-10 rounded-pill opacity-90" style={{ background: c.testaTesto }} />
                </span>
                <span className="mx-2 mt-2 block h-1.5 w-3/4 rounded-pill bg-[#E4E6E1]" />
                <span className="mx-2 mt-2 block h-3.5 rounded-pill" style={{ background: c.bottone }} />
              </span>
              {scelto && (
                <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-pill bg-ink text-white">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="mt-1.5 block px-0.5 text-label font-semibold text-ink">{tr(NOMI_TEMI[t])}</span>
          </button>
        );
      })}
    </div>
  );
}

export function QuizModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrquiz') throw new Error('Questo QR non è un DenQr Quiz.');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Quiz non trovato.')));
  }, [id]);
  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/quiz" className="font-semibold underline">{tr("Torna ai quiz")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[640px] w-full" />;
  return <EditorQuiz qr={qr} />;
}

function EditorQuiz({ qr, modello, onModelli }: { qr?: QrCodeRecord; modello?: Partial<QuizData>; onModelli?: () => void }) {
  const tr = useT();
  const linguaDashboard = useLingua();
  const router = useRouter();
  const iniziali = qr ? datiDi(qr) : (modello ?? {});
  const [titolo, setTitolo] = useState(qr ? (iniziali.title ?? qr.name) : (iniziali.title ?? ''));
  const [descrizione, setDescrizione] = useState(iniziali.description ?? '');
  const [domande, setDomande] = useState<DomandaQuiz[]>(() => (iniziali.domande?.length ? iniziali.domande : [nuovaDomanda('multipla')]));
  const [classifica, setClassifica] = useState(Boolean(iniziali.classifica));
  const [tema, setTema] = useState<TemaQuiz>(iniziali.tema ?? 'denqr');
  const [testata, setTestata] = useState<Testata | undefined>(iniziali.testata);
  const [hideBranding, setHideBranding] = useState(Boolean(iniziali.hideBranding));
  const [autoLang, setAutoLang] = useState(iniziali.autoLang !== false);
  const [lingua, setLingua] = useState<FormLang>(() => linguaValida(qr ? iniziali.lang : linguaDashboard));
  const [linguaAnteprima, setLinguaAnteprima] = useState<FormLang>(() => linguaValida(qr && iniziali.autoLang === false ? iniziali.lang : linguaDashboard));
  const pubblicatoPrima = Boolean(iniziali.pubblicato);
  const [mostraProblemi, setMostraProblemi] = useState(false);
  const [occupato, setOccupato] = useState<'bozza' | 'pubblica' | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const { piano } = usePianoQuiz();

  /* Quello che il piano non include si spegne (dopo un cambio di piano poteva essere acceso). */
  useEffect(() => {
    if (!piano) return;
    if (!piano.statisticheComplete) setClassifica(false);
    if (!piano.senzaMarchio) setHideBranding(false);
  }, [piano]);

  const limiteDomande = piano?.domande ?? null;
  const troppeDomande = limiteDomande !== null && domande.length > limiteDomande;
  const piene = (limiteDomande !== null && domande.length >= limiteDomande) || domande.length >= QUIZ_LIMITI.domande;
  const quizFiniti = Boolean(!qr && piano && piano.quiz.limite !== null && piano.quiz.usati >= piano.quiz.limite);
  const problemi = domande.map((d) => problemaDomanda(d, tr));
  const valido = titolo.trim() && domande.length > 0 && problemi.every((p) => !p) && !troppeDomande;

  const cambia = (i: number, p: Partial<DomandaQuiz>) => setDomande((l) => l.map((d, k) => (k === i ? { ...d, ...p } : d)));
  const sposta = (i: number, verso: -1 | 1) =>
    setDomande((l) => {
      const j = i + verso;
      if (j < 0 || j >= l.length) return l;
      const c = [...l];
      [c[i], c[j]] = [c[j]!, c[i]!];
      return c;
    });

  const dati = (pubblicato: boolean): QuizData => ({
    title: titolo.trim(),
    description: descrizione.trim(),
    lang: lingua,
    autoLang,
    domande: domande.map((d) => ({ ...d, testo: d.testo.trim(), opzioni: d.tipo === 'multipla' ? d.opzioni.map((o) => o.trim()) : [] })),
    classifica,
    hideBranding,
    pubblicato,
    tema,
    testata,
  });

  const salva = async (pubblicato: boolean) => {
    setMostraProblemi(true);
    if (!valido) {
      setErrore(!titolo.trim() ? 'Dai un titolo al quiz.' : domande.length === 0 ? 'Aggiungi almeno una domanda.' : troppeDomande ? 'Ci sono più domande di quante ne consente il piano.' : 'Alcune domande sono incomplete: le trovi segnate in rosso.');
      return;
    }
    setOccupato(pubblicato ? 'pubblica' : 'bozza');
    setErrore(null);
    try {
      if (qr) {
        await changeQrDestination(qr.id, { ...datiDi(qr), ...dati(pubblicato) });
        await renameQrCode(qr.id, titolo.trim());
        router.push(`/dashboard/quiz/${qr.id}`);
      } else {
        const nuovo = await generateQr({ typeId: 'denqrquiz', data: { ...dati(pubblicato), mode: 'dynamic' }, design: DEFAULT_DESIGN, mode: 'dynamic', name: titolo.trim() });
        router.push(`/dashboard/quiz/${nuovo.id}?nuovo=1`);
      }
    } catch (e) {
      setErrore(friendlyError(e, qr ? 'Impossibile salvare il quiz.' : 'Impossibile creare il quiz.'));
      setOccupato(null);
    }
  };

  const anteprima: QuizData = { ...dati(true), title: titolo.trim() || tr("Il titolo del tuo quiz"), lang: linguaAnteprima };

  return (
    <>
      <div className="mb-6">
        <Link href={qr ? `/dashboard/quiz/${qr.id}` : '/dashboard/quiz'} className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> {qr ? tr("Torna al quiz") : tr("I miei quiz")}
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-display-app text-ink">{qr ? tr("Modifica quiz") : tr("Crea un quiz")}</h1>
          {onModelli && (
            <Button type="button" variant="outline" size="sm" uppercase={false} iconLeft={<LayoutTemplate size={14} />} onClick={onModelli}>
              {tr("Cambia modello")}
            </Button>
          )}
        </div>
        <p className="mt-1 max-w-[62ch] text-body text-ink-muted">
          {tr("Scrivi le domande e scegli le risposte giuste: chi inquadra il QR risponde una domanda alla volta e alla fine vede il suo punteggio. A destra vedi esattamente cosa vedrà.")}
        </p>
      </div>

      {quizFiniti && piano && (
        <InvitoUpgrade
          piano={piano}
          className="mb-5"
          testo={tr("Hai già {v1} quiz attivi su {v2} del piano {v3}. Per crearne un altro passa a un piano superiore, oppure sposta nel Cestino un quiz che non usi più.", { v1: piano.quiz.usati, v2: piano.quiz.limite ?? 0, v3: piano.piano.nome })}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
        <form
          className="min-w-0 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void salva(true);
          }}
        >
          <Passo n={1} titolo="Di cosa parla il quiz?" descrizione="Titolo e descrizione sono la prima cosa che legge chi inquadra il QR.">
            <Input label="Titolo" value={titolo} onChange={(e) => setTitolo(e.target.value)} maxLength={TITOLO_MAX} placeholder={tr("Es. Quanto conosci la nostra azienda?")} autoFocus={!qr && !modello} required />
            <Textarea label="Descrizione" value={descrizione} onChange={(e) => setDescrizione(e.target.value)} maxLength={DESCRIZIONE_MAX} rows={3} placeholder={tr("Due righe per invitare a partecipare.")} />
          </Passo>

          <Passo n={2} titolo="Stile della pagina" descrizione="Colori, forme e caratteri della pagina che si apre dal QR. Le domande restano le stesse.">
            <SceltaTema valore={tema} onCambia={setTema} />
          </Passo>

          <Passo n={3} titolo="Intestazione" descrizione="Come su un editor grafico: scegli uno sfondo o carica una foto, poi trascina il testo dove vuoi.">
            <EditorTestata
              valore={testata}
              onCambia={setTestata}
              titolo={titolo.trim() || tr("Il titolo del tuo quiz")}
              descrizione={descrizione.trim()}
              stile={{ sfondo: coloriTemaQuiz(tema).testa, testo: coloriTemaQuiz(tema).testaTesto, titoli: coloriTemaQuiz(tema).titoli, icona: <CircleHelp size={26} style={{ color: coloriTemaQuiz(tema).accento }} /> }}
              sotto={domande.length > 0 && <span className="mt-3.5 inline-block rounded-pill bg-white/20 px-3 py-1 text-[13px] font-bold">{domande.length === 1 ? tr("1 domanda") : tr("{v1} domande", { v1: domande.length })}</span>}
            />
          </Passo>

          <Passo n={4} titolo="Domande" descrizione="Scelta multipla (da 2 a 4 risposte) o vero/falso. Per ognuna scegli la risposta giusta: chi partecipa la scopre solo alla fine.">
            {domande.length === 0 && <p className="text-label text-ink-muted">{tr("Ancora nessuna domanda: aggiungine una qui sotto.")}</p>}
            <ol className="space-y-3">
              {domande.map((d, i) => (
                <EditorDomanda
                  key={d.id}
                  n={i + 1}
                  domanda={d}
                  problema={mostraProblemi ? problemi[i] ?? null : null}
                  primo={i === 0}
                  ultimo={i === domande.length - 1}
                  oltreIlPiano={limiteDomande !== null && i >= limiteDomande}
                  onCambia={(p) => cambia(i, p)}
                  onSu={() => sposta(i, -1)}
                  onGiu={() => sposta(i, 1)}
                  onElimina={() => setDomande((l) => l.filter((_, k) => k !== i))}
                />
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" iconLeft={<ListChecks size={15} />} disabled={piene} onClick={() => setDomande((l) => [...l, nuovaDomanda('multipla')])}>
                {tr("Scelta multipla")}
              </Button>
              <Button type="button" variant="outline" iconLeft={<ToggleLeft size={15} />} disabled={piene} onClick={() => setDomande((l) => [...l, nuovaDomanda('vf')])}>
                {tr("Vero o falso")}
              </Button>
              {limiteDomande !== null && piano && (
                <span className={cn('text-label', troppeDomande ? 'font-semibold text-red-600' : 'text-ink-muted')}>
                  {tr("{v1} di {v2} domande del piano {v3}", { v1: domande.length, v2: limiteDomande, v3: piano.piano.nome })}
                </span>
              )}
            </div>
            {troppeDomande && piano && (
              <InvitoUpgrade
                piano={piano}
                testo={tr("Il piano {v1} consente {v2} domande per quiz: togline qualcuna, oppure passa a un piano superiore.", { v1: piano.piano.nome, v2: limiteDomande ?? 0 })}
              />
            )}
          </Passo>

          <Passo n={5} titolo="Classifica" descrizione="Alla fine del quiz, chi accetta di comparire vede la sua posizione: prima chi ha più punti, a parità chi è stato più veloce.">
            <Toggle
              label="Mostrare la classifica"
              description={piano && !piano.statisticheComplete ? tr("La classifica è inclusa da Starter in su.") : tr("Si vede solo il nome scelto dal partecipante, o “Anonimo”. Mai l’email.")}
              checked={classifica}
              disabled={Boolean(piano && !piano.statisticheComplete)}
              onChange={setClassifica}
            />
          </Passo>

          <Passo n={6} titolo="Lingua della pagina" descrizione="Cambiano pulsanti, messaggi e “Vero/Falso”. Titolo, descrizione e domande restano come li scrivi tu.">
            <select
              aria-label={tr("Lingua della pagina")}
              value={autoLang ? 'auto' : lingua}
              onChange={(e) => {
                if (e.target.value === 'auto') return setAutoLang(true);
                setAutoLang(false);
                setLingua(linguaValida(e.target.value));
                setLinguaAnteprima(linguaValida(e.target.value));
              }}
              className="h-11 w-full rounded-input border border-line-strong bg-surface px-3 text-body font-semibold text-ink focus:border-ink focus:outline-none sm:w-auto"
            >
              <option value="auto">{tr("Automatica")}</option>
              {(Object.keys(FORM_LINGUE) as FormLang[]).map((l) => (
                <option key={l} value={l}>{FORM_LINGUE[l]}</option>
              ))}
            </select>
            <p className="text-label text-ink-muted">
              {autoLang
                ? tr("Automatica: ognuno la legge nella lingua del suo paese (dalla Francia in francese, dalla Germania in tedesco…). Dagli altri paesi, nella lingua del telefono se è una delle 6, altrimenti in inglese.")
                : tr("Tutti la leggono in questa lingua, da qualunque paese.")}
            </p>
          </Passo>

          <Passo n={7} titolo="Marchio DenQr" descrizione="In fondo alla pagina c’è la scritta “Creato con DenQr”.">
            <Toggle
              label="Nascondere “Creato con DenQr”"
              description={piano && !piano.senzaMarchio ? tr("Incluso nel piano Pro.") : tr("La pagina pubblica non mostra il marchio DenQr.")}
              checked={hideBranding}
              disabled={Boolean(piano && !piano.senzaMarchio)}
              onChange={setHideBranding}
            />
          </Passo>

          <div className="sticky bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom))] z-10 -mx-1 flex lg:bottom-0 flex-wrap items-center justify-end gap-2 rounded-t-input border-t border-line bg-canvas/95 px-1 py-3 backdrop-blur">
            {errore && <Alert tone="error" className="w-full">{tr(errore)}</Alert>}
            <ButtonLink to={qr ? `/dashboard/quiz/${qr.id}` : '/dashboard/quiz'} variant="outline" size="md" uppercase={false}>
              {tr("Annulla")}
            </ButtonLink>
            {(!qr || !pubblicatoPrima) && (
              <Button type="button" variant="outline" loading={occupato === 'bozza'} disabled={quizFiniti || occupato !== null} onClick={() => void salva(false)}>
                {tr("Salva bozza")}
              </Button>
            )}
            <Button variant="primary" type="submit" loading={occupato === 'pubblica'} disabled={quizFiniti || occupato !== null} iconLeft={qr ? undefined : <QrCode size={16} />}>
              {qr && pubblicatoPrima ? tr("Salva modifiche") : tr("Pubblica e ottieni il QR Code")}
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card padding="md">
            <h2 className="text-body-lg font-bold text-ink">{tr("Cosa vede chi inquadra il QR")}</h2>
            {autoLang && (
              <label className="mt-3 flex items-center justify-between gap-3 text-label text-ink-muted">
                {tr("Anteprima in")}
                <select
                  value={linguaAnteprima}
                  onChange={(e) => setLinguaAnteprima(linguaValida(e.target.value))}
                  className="h-9 rounded-input border border-line-strong bg-surface px-2 text-label font-semibold text-ink focus:border-ink focus:outline-none"
                >
                  {(Object.keys(FORM_LINGUE) as FormLang[]).map((l) => (
                    <option key={l} value={l}>{FORM_LINGUE[l]}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="mt-4">
              <AnteprimaQuiz dati={anteprima} />
            </div>
            <p className="mt-3 text-center text-label text-ink-muted">{tr("Provalo: rispondi fino alla fine e vedi il risultato. Qui non parte nulla.")}</p>
            <Button type="button" variant="outline" size="md" uppercase={false} className="mt-3 w-full" iconLeft={<ExternalLink size={15} />} onClick={() => apriAnteprimaQuiz(anteprima, tr)}>
              {tr("Apri anteprima")}
            </Button>
          </Card>
          <ComeFunzionaQuiz classifica={classifica} />
        </aside>
      </div>
    </>
  );
}

function EditorDomanda({
  n,
  domanda: d,
  problema,
  primo,
  ultimo,
  oltreIlPiano,
  onCambia,
  onSu,
  onGiu,
  onElimina,
}: {
  n: number;
  domanda: DomandaQuiz;
  problema: string | null;
  primo: boolean;
  ultimo: boolean;
  oltreIlPiano: boolean;
  onCambia: (p: Partial<DomandaQuiz>) => void;
  onSu: () => void;
  onGiu: () => void;
  onElimina: () => void;
}) {
  const tr = useT();
  const icona = 'inline-flex size-8 items-center justify-center rounded-input text-ink-muted transition-colors hover:bg-canvas-soft hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent';
  const scelta = (k: number, testo: string, modificabile: boolean) => (
    <div key={k} className="flex items-center gap-2">
      <button
        type="button"
        role="radio"
        aria-checked={d.corretta === k}
        aria-label={tr("Risposta giusta: {v1}", { v1: testo || String.fromCharCode(65 + k) })}
        onClick={() => onCambia({ corretta: k })}
        className={cn(
          'inline-flex size-9 shrink-0 items-center justify-center rounded-pill border-2 transition-colors',
          d.corretta === k ? 'border-green-500 bg-green-500 text-white' : 'border-line-strong text-transparent hover:border-ink',
        )}
      >
        <CheckCircle2 size={18} aria-hidden />
      </button>
      {modificabile ? (
        <Input
          aria-label={tr("Risposta {v1}", { v1: String.fromCharCode(65 + k) })}
          containerClassName="flex-1"
          value={testo}
          maxLength={QUIZ_LIMITI.opzione}
          placeholder={tr("Risposta {v1}", { v1: String.fromCharCode(65 + k) })}
          onChange={(e) => onCambia({ opzioni: d.opzioni.map((o, j) => (j === k ? e.target.value : o)) })}
        />
      ) : (
        <span className="flex-1 text-body font-semibold text-ink">{testo}</span>
      )}
      {modificabile && d.opzioni.length > QUIZ_LIMITI.opzioniMin && (
        <button
          type="button"
          className={icona}
          aria-label={tr("Togli la risposta {v1}", { v1: String.fromCharCode(65 + k) })}
          onClick={() => onCambia({ opzioni: d.opzioni.filter((_, j) => j !== k), corretta: d.corretta === k ? 0 : d.corretta > k ? d.corretta - 1 : d.corretta })}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );

  return (
    <li className={cn('rounded-input border bg-surface p-4', problema ? 'border-red-500' : oltreIlPiano ? 'border-yellow-500' : 'border-line')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-label font-bold tracking-[0.04em] text-ink-muted uppercase">{tr("Domanda {v1}", { v1: n })}</span>
          <select
            aria-label={tr("Tipo di domanda")}
            value={d.tipo}
            onChange={(e) => {
              const tipo = e.target.value as DomandaQuiz['tipo'];
              onCambia(tipo === 'vf' ? { tipo, opzioni: [], corretta: Math.min(d.corretta, 1) } : { tipo, opzioni: d.opzioni.length >= 2 ? d.opzioni : ['', ''], corretta: 0 });
            }}
            className="h-8 rounded-input border border-line-strong bg-surface px-2 text-label font-semibold text-ink focus:border-ink focus:outline-none"
          >
            <option value="multipla">{tr("Scelta multipla")}</option>
            <option value="vf">{tr("Vero o falso")}</option>
          </select>
        </div>
        <div className="flex items-center">
          <button type="button" className={icona} disabled={primo} aria-label={tr("Sposta su")} onClick={onSu}><ArrowUp size={15} /></button>
          <button type="button" className={icona} disabled={ultimo} aria-label={tr("Sposta giù")} onClick={onGiu}><ArrowDown size={15} /></button>
          <button type="button" className={icona} aria-label={tr("Elimina la domanda {v1}", { v1: n })} onClick={onElimina}><Trash2 size={15} /></button>
        </div>
      </div>
      <Textarea
        aria-label={tr("Testo della domanda {v1}", { v1: n })}
        containerClassName="mt-3"
        value={d.testo}
        rows={2}
        maxLength={QUIZ_LIMITI.testoDomanda}
        placeholder={d.tipo === 'vf' ? tr("Es. La sede è a Milano.") : tr("Es. In che anno è nata l’azienda?")}
        onChange={(e) => onCambia({ testo: e.target.value })}
      />
      <p className="mt-3 mb-2 text-label text-ink-muted">{tr("Tocca il cerchio della risposta giusta.")}</p>
      <div className="space-y-2" role="radiogroup" aria-label={tr("Risposta giusta")}>
        {d.tipo === 'vf' ? [tr("Vero"), tr("Falso")].map((t, k) => scelta(k, t, false)) : d.opzioni.map((o, k) => scelta(k, o, true))}
      </div>
      {d.tipo === 'multipla' && d.opzioni.length < QUIZ_LIMITI.opzioniMax && (
        <button type="button" className="mt-2 inline-flex items-center gap-1.5 text-label font-semibold text-ink hover:underline" onClick={() => onCambia({ opzioni: [...d.opzioni, ''] })}>
          <Plus size={14} /> {tr("Aggiungi una risposta")}
        </button>
      )}
      {problema && <p className="mt-2 text-label font-semibold text-red-600">{problema}</p>}
      {oltreIlPiano && !problema && <p className="mt-2 text-label font-semibold text-ink-muted">{tr("Oltre le domande del tuo piano.")}</p>}
    </li>
  );
}

/** La pagina pubblica in anteprima: niente rete; solo qui la pagina riceve le soluzioni, per mostrare il risultato. */
function documentoAnteprimaQuiz(d: QuizData, opts: { stile?: string; banner?: string }): string {
  const html = quizDocument(d, { inizioUrl: '#', fineUrl: '#', firmaHref: 'https://denqr.com', anteprima: true });
  const blocca = `<script>document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()})</script>`;
  return html.replace('</head>', `${opts.stile ?? ''}</head>`).replace('<body>', `<body>${opts.banner ?? ''}`).replace('</body>', `${blocca}</body>`);
}

function AnteprimaQuiz({ dati }: { dati: QuizData }) {
  const tr = useT();
  const differiti = useDeferredValue(dati);
  const srcDoc = useMemo(
    () => documentoAnteprimaQuiz(differiti, { stile: `<style>html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}html,body{scrollbar-width:none}.qz{padding-top:44px}</style>` }),
    [differiti],
  );
  return (
    <div className="mx-auto w-full max-w-[320px]">
      <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_24px_60px_-20px_rgba(14,15,12,0.45)]">
        <div className="relative overflow-hidden rounded-[32px] bg-white" style={{ height: 600 }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          <iframe key={chiaveContenuto(srcDoc)} title={tr("Anteprima del quiz sul telefono")} srcDoc={srcDoc} sandbox="allow-scripts" className="block h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}

/** "Apri anteprima": il quiz a tutto schermo in una scheda nuova, con una striscia che ricorda che è un'anteprima. */
export function apriAnteprimaQuiz(d: QuizData, tr: Tr) {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const banner = `<div style="position:sticky;top:0;z-index:50;padding:10px 16px;background:#0E0F0C;color:#fff;font:600 14px/1.4 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:center">${esc(tr("Anteprima: è la pagina che vede chi inquadra il QR. Qui non parte nulla e i risultati non si salvano."))}</div>`;
  const url = URL.createObjectURL(new Blob([documentoAnteprimaQuiz(d, { banner })], { type: 'text/html' }));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function ComeFunzionaQuiz({ classifica }: { classifica: boolean }) {
  const tr = useT();
  const passi = [
    { icona: QrCode, titolo: tr("Inquadra il QR Code"), testo: tr("Si apre il quiz. Nome ed email sono facoltativi; si può anche partecipare in forma anonima.") },
    { icona: CircleHelp, titolo: tr("Risponde una domanda alla volta"), testo: tr("Una barra mostra quanto manca. Le risposte giuste restano sul server.") },
    { icona: Send, titolo: tr("Vede il suo risultato"), testo: tr("Punteggio, percentuale e, per ogni domanda, la sua risposta e quella giusta.") },
    classifica
      ? { icona: Trophy, titolo: tr("Entra in classifica"), testo: tr("Se accetta: prima chi ha più punti, a parità chi è stato più veloce. Una volta sola, con il risultato migliore.") }
      : { icona: CheckCircle2, titolo: tr("Tu vedi i risultati"), testo: tr("In dashboard: partecipanti, punteggio medio e risposte per ogni domanda.") },
  ];
  return (
    <Card padding="md">
      <h2 className="text-body-lg font-bold text-ink">{tr("Come funziona")}</h2>
      <ol className="mt-4 space-y-4">
        {passi.map((p, k) => (
          <li key={p.titolo} className="flex gap-3">
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-input bg-canvas-soft text-ink">
              <p.icona size={17} aria-hidden />
              <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-pill bg-ink text-[11px] font-bold text-white tabular-nums">{k + 1}</span>
            </span>
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{p.titolo}</p>
              <p className="mt-0.5 text-label text-ink-muted">{p.testo}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
