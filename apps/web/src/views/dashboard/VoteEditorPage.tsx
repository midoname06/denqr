'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowUp, Copy, ExternalLink, Lock, Plus, QrCode, ShieldCheck, X } from 'lucide-react';
import { FORM_LINGUE, VOTE_LIMITI, voteDocument, type FormLang, type OpzioneVoto, type RisultatiVoto, type VoteData } from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { changeQrDestination, duplicateQrCode, getQrCode, renameQrCode, risultatiVote } from '@/services/qrCodesService';
import { generateQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { DEFAULT_DESIGN, type QrCodeRecord } from '@/types/qr';
import { cn } from '@/utils/cn';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { Passo } from './IdeaLabEditorPage';
import { InvitoUpgrade } from './idealabPiano';
import { usePianoVote } from './votePiano';

/**
 * DenQr Vote, creazione e modifica in una pagina: titolo, domanda, risposte
 * (da 2 al limite del piano), chiusura, impostazioni, lingua e marchio; a
 * destra il telefono con la pagina pubblica vera (`voteDocument`), dove si
 * può provare il voto. Dopo il primo voto le risposte restano bloccate.
 */

type Tr = ReturnType<typeof useT>;

const linguaValida = (l: unknown): FormLang => (typeof l === 'string' && l in FORM_LINGUE ? (l as FormLang) : 'it');
const datiDi = (r: QrCodeRecord): Partial<VoteData> => (r.payload ?? {}) as Partial<VoteData>;
const nuovoId = () => `o${Math.random().toString(36).slice(2, 9)}`;
/** ISO → valore di <input type="datetime-local"> nell'ora di chi usa la dashboard. */
const perInput = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const RISULTATI: { valore: RisultatiVoto; titolo: string; testo: string }[] = [
  { valore: 'dopo_voto', titolo: 'Mostrare i risultati dopo il voto', testo: 'Chi vota vede subito percentuali e grafico, aggiornati dal vivo.' },
  { valore: 'alla_chiusura', titolo: 'Nascondere i risultati fino alla chiusura', testo: 'Chi vota li vede solo quando chiudi la votazione.' },
  { valore: 'mai', titolo: 'Solo io vedo i risultati', testo: 'Chi vota non li vede mai; tu li vedi in dashboard e a schermo intero.' },
];

export function VoteNuovoPage() {
  return <EditorVotazione />;
}

export function VoteModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [voti, setVoti] = useState<number | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrvote') throw new Error('Questo QR non è una votazione DenQr Vote.');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Votazione non trovata.')));
    risultatiVote(id)
      .then((r) => setVoti(r.totale))
      .catch(() => setVoti(0));
  }, [id]);
  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/vote" className="font-semibold underline">{tr("Torna alle votazioni")}</Link>
      </Alert>
    );
  }
  if (!qr || voti === null) return <Skeleton className="h-[640px] w-full" />;
  return <EditorVotazione qr={qr} voti={voti} />;
}

function EditorVotazione({ qr, voti = 0 }: { qr?: QrCodeRecord; voti?: number }) {
  const tr = useT();
  const linguaDashboard = useLingua();
  const router = useRouter();
  const iniziali = qr ? datiDi(qr) : {};
  const [titolo, setTitolo] = useState(qr ? (iniziali.titolo ?? qr.name) : '');
  const [domanda, setDomanda] = useState(iniziali.domanda ?? '');
  const [descrizione, setDescrizione] = useState(iniziali.descrizione ?? '');
  const [opzioni, setOpzioni] = useState<OpzioneVoto[]>(() => (iniziali.opzioni?.length ? iniziali.opzioni : [{ id: nuovoId(), testo: '' }, { id: nuovoId(), testo: '' }]));
  const [chiusura, setChiusura] = useState(perInput(iniziali.chiusura));
  const [anonimo, setAnonimo] = useState(iniziali.anonimo !== false);
  const [votoUnico, setVotoUnico] = useState(iniziali.votoUnico !== false);
  const [verificato, setVerificato] = useState(Boolean(iniziali.verificato));
  const [risultati, setRisultati] = useState<RisultatiVoto>(iniziali.risultati ?? 'dopo_voto');
  const [hideBranding, setHideBranding] = useState(Boolean(iniziali.hideBranding));
  const [autoLang, setAutoLang] = useState(iniziali.autoLang !== false);
  const [lingua, setLingua] = useState<FormLang>(() => linguaValida(qr ? iniziali.lang : linguaDashboard));
  const [linguaAnteprima, setLinguaAnteprima] = useState<FormLang>(() => linguaValida(qr && iniziali.autoLang === false ? iniziali.lang : linguaDashboard));
  const [mostraProblemi, setMostraProblemi] = useState(false);
  const [occupato, setOccupato] = useState<'bozza' | 'avvia' | 'salva' | 'duplica' | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const { piano } = usePianoVote();

  useEffect(() => {
    if (piano && !piano.senzaMarchio) setHideBranding(false);
  }, [piano]);

  const bloccate = voti > 0;
  const limite = piano?.opzioni ?? VOTE_LIMITI.opzioniMax;
  const troppe = opzioni.length > limite;
  const vuote = opzioni.some((o) => !o.testo.trim());
  const statoAttuale = iniziali.stato ?? 'bozza';
  const posti = piano && piano.votazioni.limite !== null ? piano.votazioni.limite - piano.votazioni.usati : null;
  const nessunPosto = posti !== null && posti <= 0 && statoAttuale !== 'attiva';
  const chiusuraPassata = chiusura !== '' && new Date(chiusura).getTime() <= Date.now();

  const dati = (stato: VoteData['stato']): VoteData => ({
    titolo: titolo.trim(),
    domanda: domanda.trim(),
    descrizione: descrizione.trim(),
    opzioni: opzioni.map((o) => ({ id: o.id, testo: o.testo.trim() })),
    stato,
    chiusura: chiusura ? new Date(chiusura).toISOString() : '',
    anonimo,
    votoUnico: verificato ? true : votoUnico,
    verificato,
    risultati,
    lang: lingua,
    autoLang,
    hideBranding,
  });

  const salva = async (azione: 'bozza' | 'avvia' | 'salva') => {
    setMostraProblemi(true);
    const problema = !titolo.trim() ? 'Dai un titolo alla votazione.' : !domanda.trim() ? 'Scrivi la domanda.' : vuote ? 'Scrivi tutte le risposte, oppure togli quelle vuote.' : troppe ? 'Ci sono più risposte di quante ne consente il piano.' : chiusuraPassata && azione === 'avvia' ? 'La data di chiusura è già passata.' : null;
    if (problema) return setErrore(problema);
    setOccupato(azione);
    setErrore(null);
    const stato = azione === 'avvia' ? 'attiva' : azione === 'bozza' ? 'bozza' : statoAttuale;
    try {
      if (qr) {
        await changeQrDestination(qr.id, { ...datiDi(qr), ...dati(stato) });
        await renameQrCode(qr.id, titolo.trim());
        router.push(`/dashboard/vote/${qr.id}`);
      } else {
        const nuovo = await generateQr({ typeId: 'denqrvote', data: { ...dati(stato), mode: 'dynamic' }, design: DEFAULT_DESIGN, mode: 'dynamic', name: titolo.trim() });
        router.push(`/dashboard/vote/${nuovo.id}?nuovo=1`);
      }
    } catch (e) {
      setErrore(friendlyError(e, qr ? 'Impossibile salvare la votazione.' : 'Impossibile creare la votazione.'));
      setOccupato(null);
    }
  };

  const duplica = async () => {
    if (!qr) return;
    setOccupato('duplica');
    try {
      const copia = await duplicateQrCode(qr.id);
      router.push(`/dashboard/vote/${copia.id}/modifica`);
    } catch (e) {
      setErrore(friendlyError(e, 'Impossibile duplicare la votazione.'));
      setOccupato(null);
    }
  };

  const sposta = (i: number, verso: -1 | 1) =>
    setOpzioni((l) => {
      const j = i + verso;
      if (j < 0 || j >= l.length) return l;
      const c = [...l];
      [c[i], c[j]] = [c[j]!, c[i]!];
      return c;
    });

  const anteprima: VoteData = {
    ...dati('attiva'),
    titolo: titolo.trim() || tr("Il titolo della tua votazione"),
    domanda: domanda.trim() || tr("La tua domanda"),
    opzioni: opzioni.map((o, i) => ({ id: o.id, testo: o.testo.trim() || tr("Risposta {v1}", { v1: i + 1 }) })),
    lang: linguaAnteprima,
  };
  const icona = 'inline-flex size-8 items-center justify-center rounded-input text-ink-muted transition-colors hover:bg-canvas-soft hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <>
      <div className="mb-6">
        <Link href={qr ? `/dashboard/vote/${qr.id}` : '/dashboard/vote'} className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> {qr ? tr("Torna alla votazione") : tr("Le mie votazioni")}
        </Link>
        <h1 className="mt-2 text-display-app text-ink">{qr ? tr("Modifica votazione") : tr("Nuova votazione")}</h1>
        <p className="mt-1 max-w-[62ch] text-body text-ink-muted">
          {tr("Scrivi la domanda e le risposte: chi inquadra il QR sceglie, conferma e vede i risultati se lo decidi tu. A destra vedi esattamente cosa vedrà.")}
        </p>
      </div>

      {nessunPosto && piano && (
        <InvitoUpgrade
          piano={piano}
          className="mb-5"
          testo={tr("Hai già {v1} votazioni attive su {v2} del piano {v3}: puoi salvare questa come bozza e avviarla quando ne chiudi una, oppure passare a un piano superiore.", { v1: piano.votazioni.usati, v2: piano.votazioni.limite ?? 0, v3: piano.piano.nome })}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
        <form
          className="min-w-0 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void salva(qr ? 'salva' : 'bozza');
          }}
        >
          <Passo n={1} titolo="La votazione" descrizione="Titolo, domanda e descrizione compaiono in alto nella pagina che si apre dal QR.">
            <Input label="Titolo" value={titolo} onChange={(e) => setTitolo(e.target.value)} maxLength={VOTE_LIMITI.titolo} placeholder={tr("Es. Assemblea di condominio")} autoFocus={!qr} required error={mostraProblemi && !titolo.trim() ? tr("Dai un titolo alla votazione.") : undefined} />
            <Input label="Domanda" value={domanda} onChange={(e) => setDomanda(e.target.value)} maxLength={VOTE_LIMITI.domanda} placeholder={tr("Es. Quale progetto finanziamo quest’anno?")} required error={mostraProblemi && !domanda.trim() ? tr("Scrivi la domanda.") : undefined} />
            <Textarea label="Descrizione (facoltativa)" value={descrizione} onChange={(e) => setDescrizione(e.target.value)} maxLength={VOTE_LIMITI.descrizione} rows={2} placeholder={tr("Due righe di contesto per chi vota.")} />
          </Passo>

          <Passo n={2} titolo="Risposte" descrizione="Da 2 al massimo del tuo piano. Chi vota ne sceglie una.">
            {bloccate && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-input border border-line bg-canvas-soft px-4 py-3">
                <p className="flex min-w-0 flex-1 basis-64 items-start gap-2 text-body text-ink">
                  <Lock size={16} className="mt-0.5 shrink-0" aria-hidden />
                  {tr("Sono già arrivati dei voti: le risposte non si possono più cambiare, altrimenti i risultati non avrebbero senso. Per una nuova sessione duplica la votazione.")}
                </p>
                <Button type="button" variant="outline" size="sm" uppercase={false} iconLeft={<Copy size={14} />} loading={occupato === 'duplica'} onClick={() => void duplica()}>
                  {tr("Duplica")}
                </Button>
              </div>
            )}
            <ol className="space-y-2">
              {opzioni.map((o, i) => (
                <li key={o.id} className="flex items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-canvas-soft text-label font-bold tabular-nums text-ink" aria-hidden>{i + 1}</span>
                  <Input
                    aria-label={tr("Risposta {v1}", { v1: i + 1 })}
                    containerClassName="flex-1"
                    value={o.testo}
                    disabled={bloccate}
                    maxLength={VOTE_LIMITI.opzione}
                    placeholder={tr("Risposta {v1}", { v1: i + 1 })}
                    error={mostraProblemi && !o.testo.trim() ? ' ' : undefined}
                    onChange={(e) => setOpzioni((l) => l.map((x, k) => (k === i ? { ...x, testo: e.target.value } : x)))}
                  />
                  {!bloccate && (
                    <span className="flex shrink-0 items-center">
                      <button type="button" className={icona} disabled={i === 0} aria-label={tr("Sposta su")} onClick={() => sposta(i, -1)}><ArrowUp size={15} /></button>
                      <button type="button" className={icona} disabled={i === opzioni.length - 1} aria-label={tr("Sposta giù")} onClick={() => sposta(i, 1)}><ArrowDown size={15} /></button>
                      <button type="button" className={icona} disabled={opzioni.length <= VOTE_LIMITI.opzioniMin} aria-label={tr("Togli la risposta {v1}", { v1: i + 1 })} onClick={() => setOpzioni((l) => l.filter((_, k) => k !== i))}><X size={15} /></button>
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {!bloccate && (
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" iconLeft={<Plus size={15} />} disabled={opzioni.length >= limite} onClick={() => setOpzioni((l) => [...l, { id: nuovoId(), testo: '' }])}>
                  {tr("Aggiungi una risposta")}
                </Button>
                <span className={cn('text-label', troppe ? 'font-semibold text-red-600' : 'text-ink-muted')}>
                  {piano ? tr("{v1} di {v2} risposte del piano {v3}", { v1: opzioni.length, v2: limite, v3: piano.piano.nome }) : tr("{v1} risposte", { v1: opzioni.length })}
                </span>
              </div>
            )}
            {troppe && piano && <InvitoUpgrade piano={piano} testo={tr("Il piano {v1} consente {v2} risposte per votazione: togline qualcuna, oppure passa a un piano superiore.", { v1: piano.piano.nome, v2: limite })} />}
          </Passo>

          <Passo n={3} titolo="Chiusura" descrizione="Facoltativa: alla data scelta la votazione si chiude da sola. Puoi sempre chiuderla prima a mano.">
            <div className="flex flex-wrap items-end gap-2">
              <Input label="Si chiude il" type="datetime-local" value={chiusura} onChange={(e) => setChiusura(e.target.value)} containerClassName="w-full sm:w-auto" error={chiusuraPassata ? tr("Questa data è già passata.") : undefined} />
              {chiusura && <Button type="button" variant="outline" size="md" uppercase={false} onClick={() => setChiusura('')}>{tr("Nessuna chiusura")}</Button>}
            </div>
          </Passo>

          <Passo n={4} titolo="Impostazioni" descrizione="Come si vota e chi vede i risultati.">
            <Toggle label="Voto anonimo" description={anonimo ? tr("Nessun nome: chi vota non si registra.") : tr("Chi vota scrive il suo nome; lo vedi solo tu, nei risultati esportati.")} checked={anonimo} onChange={setAnonimo} />
            <Toggle
              label="Una sola risposta per partecipante"
              description={tr("Un voto per dispositivo (cookie e gettone di partecipazione) e un limite per rete. Riduce i voti doppi, non li rende impossibili.")}
              checked={verificato || votoUnico}
              disabled={verificato}
              onChange={setVotoUnico}
            />
            <Toggle
              label="Partecipante verificato"
              description={tr("Prima di votare si riceve un codice via email: un voto per indirizzo. Più affidabile, ma non è un sistema certificato per elezioni ufficiali.")}
              checked={verificato}
              onChange={setVerificato}
            />
            <div role="radiogroup" aria-label={tr("Risultati")} className="space-y-2 pt-1">
              {RISULTATI.map((r) => (
                <button
                  key={r.valore}
                  type="button"
                  role="radio"
                  aria-checked={risultati === r.valore}
                  onClick={() => setRisultati(r.valore)}
                  className={cn('flex w-full items-start gap-3 rounded-input border-2 p-3 text-left transition-colors', risultati === r.valore ? 'border-ink bg-surface' : 'border-line bg-surface hover:border-line-strong')}
                >
                  <span className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill border-2', risultati === r.valore ? 'border-ink' : 'border-line-strong')} aria-hidden>
                    {risultati === r.valore && <span className="size-2.5 rounded-pill bg-ink" />}
                  </span>
                  <span>
                    <span className="block text-body font-semibold text-ink">{tr(r.titolo)}</span>
                    <span className="block text-label text-ink-muted">{tr(r.testo)}</span>
                  </span>
                </button>
              ))}
            </div>
          </Passo>

          <Passo n={5} titolo="Lingua della pagina" descrizione="Cambiano pulsanti e messaggi. Titolo, domanda e risposte restano come li scrivi tu.">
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
          </Passo>

          <Passo n={6} titolo="Marchio DenQr" descrizione="In fondo alla pagina c’è la scritta “Creato con DenQr”.">
            <Toggle
              label="Nascondere “Creato con DenQr”"
              description={piano && !piano.senzaMarchio ? tr("Incluso nel piano Pro.") : tr("La pagina pubblica non mostra il marchio DenQr.")}
              checked={hideBranding}
              disabled={Boolean(piano && !piano.senzaMarchio)}
              onChange={setHideBranding}
            />
          </Passo>

          <div className="sticky bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom))] z-10 -mx-1 flex flex-wrap items-center justify-end gap-2 rounded-t-input border-t border-line bg-canvas/95 px-1 py-3 backdrop-blur lg:bottom-0">
            {errore && <Alert tone="error" className="w-full">{tr(errore)}</Alert>}
            <ButtonLink to={qr ? `/dashboard/vote/${qr.id}` : '/dashboard/vote'} variant="outline" size="md" uppercase={false}>
              {tr("Annulla")}
            </ButtonLink>
            {qr ? (
              <Button variant="primary" type="submit" loading={occupato === 'salva'} disabled={occupato !== null}>
                {tr("Salva modifiche")}
              </Button>
            ) : (
              <>
                <Button type="submit" variant="outline" loading={occupato === 'bozza'} disabled={occupato !== null}>
                  {tr("Salva bozza")}
                </Button>
                <Button variant="primary" type="button" loading={occupato === 'avvia'} disabled={occupato !== null || nessunPosto} iconLeft={<QrCode size={16} />} onClick={() => void salva('avvia')}>
                  {tr("Avvia e ottieni il QR Code")}
                </Button>
              </>
            )}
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
              <AnteprimaVotazione dati={anteprima} />
            </div>
            <p className="mt-3 text-center text-label text-ink-muted">{tr("Provala: scegli una risposta e conferma. I risultati qui sono d’esempio e non parte nulla.")}</p>
            <Button type="button" variant="outline" size="md" uppercase={false} className="mt-3 w-full" iconLeft={<ExternalLink size={15} />} onClick={() => apriAnteprimaVotazione(anteprima, tr)}>
              {tr("Apri anteprima")}
            </Button>
          </Card>
          <Card padding="md">
            <h2 className="flex items-center gap-2 text-body-lg font-bold text-ink"><ShieldCheck size={18} aria-hidden /> {tr("Quanto è affidabile")}</h2>
            <ul className="mt-3 space-y-2 text-label text-ink-muted">
              <li>{tr("Ogni voto è controllato e contato dal server: dal telefono non si può cambiare il conteggio.")}</li>
              <li>{tr("Nelle votazioni anonime un gettone di partecipazione, un cookie e un limite per rete fermano gran parte dei voti doppi, ma una persona decisa può votare da più dispositivi.")}</li>
              <li>{tr("Con il partecipante verificato vale un voto per email. DenQr Vote non è uno strumento certificato per elezioni ufficiali.")}</li>
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}

/** La pagina pubblica in anteprima: niente rete; il voto mostra la conferma e risultati d'esempio. */
function documentoAnteprima(d: VoteData, opts: { stile?: string; banner?: string }): string {
  const html = voteDocument(d, { votaUrl: '#', risultatiUrl: '#', codiceUrl: '#', gettone: 'anteprima', firmaHref: 'https://denqr.com', anteprima: true });
  const blocca = `<script>document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()})</script>`;
  return html.replace('</head>', `${opts.stile ?? ''}</head>`).replace('<body>', `<body>${opts.banner ?? ''}`).replace('</body>', `${blocca}</body>`);
}

function AnteprimaVotazione({ dati }: { dati: VoteData }) {
  const tr = useT();
  const differiti = useDeferredValue(dati);
  const srcDoc = useMemo(
    () => documentoAnteprima(differiti, { stile: `<style>html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}html,body{scrollbar-width:none}.vt{padding-top:44px}</style>` }),
    [differiti],
  );
  return (
    <div className="mx-auto w-full max-w-[320px]">
      <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_24px_60px_-20px_rgba(14,15,12,0.45)]">
        <div className="relative overflow-hidden rounded-[32px] bg-white" style={{ height: 600 }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          <iframe key={chiaveContenuto(srcDoc)} title={tr("Anteprima della votazione sul telefono")} srcDoc={srcDoc} sandbox="allow-scripts" className="block h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}

/** "Apri anteprima": la votazione a tutto schermo in una scheda nuova, con una striscia che ricorda che è un'anteprima. */
export function apriAnteprimaVotazione(d: VoteData, tr: Tr) {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const banner = `<div style="position:sticky;top:0;z-index:50;padding:10px 16px;background:#0E0F0C;color:#fff;font:600 14px/1.4 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:center">${esc(tr("Anteprima: è la pagina che vede chi inquadra il QR. Qui nessun voto viene registrato."))}</div>`;
  const url = URL.createObjectURL(new Blob([documentoAnteprima(d, { banner })], { type: 'text/html' }));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
