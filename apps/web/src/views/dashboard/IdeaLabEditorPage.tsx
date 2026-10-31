'use client';

import { useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowUp, CheckCircle2, ExternalLink, Lightbulb, Plus, QrCode, Send, Users, X } from 'lucide-react';
import {
  FORM_LINGUE,
  IDEALAB_LIMITI,
  idealabDocument,
  idealabImpostazioni,
  pulisciCategorie,
  type CommunityAnteprima,
  type FormLang,
  type IdeaLabData,
  type IdeaLabImpostazioni,
  type Testata,
} from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { EditorTestata } from '@/components/qr/EditorTestata';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { changeQrDestination, getQrCode, renameQrCode } from '@/services/qrCodesService';
import { generateQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { DEFAULT_DESIGN, type QrCodeRecord } from '@/types/qr';
import { cn } from '@/utils/cn';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { InvitoUpgrade, usePianoIdeaLab } from './idealabPiano';

/**
 * DenQr IdeaLab, creazione e modifica di un laboratorio in una pagina sola:
 * a sinistra pochi passi, a destra il telefono con la pagina pubblica vera
 * (`idealabDocument` di @qrv/core, la stessa che apre chi inquadra il QR) e
 * la spiegazione di cosa succede dopo: invio, approvazione, voti.
 */

const TITOLO_MAX = 120;
const DESCRIZIONE_MAX = 1000;

const ESEMPI_TITOLO = ["Idee per migliorare l'ufficio", 'Proposte per la mensa', 'Idee per la nostra scuola', 'Suggerimenti per il negozio'];

const linguaValida = (l: unknown): FormLang => (typeof l === 'string' && l in FORM_LINGUE ? (l as FormLang) : 'it');
const datiDi = (r: QrCodeRecord): Partial<IdeaLabData> => (r.payload ?? {}) as Partial<IdeaLabData>;

export function IdeaLabNuovoPage() {
  return <EditorLaboratorio />;
}

export function IdeaLabModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'idealab') throw new Error('Questo QR non è un laboratorio IdeaLab.');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Laboratorio non trovato.')));
  }, [id]);
  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/idealab" className="font-semibold underline">{tr("Torna a IdeaLab")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[640px] w-full" />;
  return <EditorLaboratorio qr={qr} />;
}

function EditorLaboratorio({ qr }: { qr?: QrCodeRecord }) {
  const tr = useT();
  const linguaDashboard = useLingua();
  const router = useRouter();
  const iniziali = qr ? datiDi(qr) : {};
  const [titolo, setTitolo] = useState(qr ? (iniziali.title ?? qr.name) : '');
  const [descrizione, setDescrizione] = useState(iniziali.description ?? '');
  const [impostazioni, setImpostazioni] = useState<IdeaLabImpostazioni>(() => idealabImpostazioni(iniziali));
  /* Assente = intestazione verde di sempre; `undefined` si salva come chiave tolta (vedi `salva`). */
  const [testata, setTestata] = useState<Testata | undefined>(iniziali.testata);
  /* Lingua del laboratorio: quella scelta, o (nuovo) quella della dashboard di chi lo crea. */
  const [lingua, setLingua] = useState<FormLang>(() => linguaValida(qr ? iniziali.lang : linguaDashboard));
  const [linguaAnteprima, setLinguaAnteprima] = useState<FormLang>(() => linguaValida(qr && !idealabImpostazioni(iniziali).autoLang ? iniziali.lang : linguaDashboard));
  const [vista, setVista] = useState<'invio' | 'community'>('invio');
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const { piano } = usePianoIdeaLab();

  const set = (p: Partial<IdeaLabImpostazioni>) => setImpostazioni((x) => ({ ...x, ...p }));
  /* Quello che il piano non include si spegne (dopo un cambio di piano le impostazioni salvate lo avevano acceso). */
  useEffect(() => {
    if (!piano) return;
    setImpostazioni((x) => ({ ...x, voting: x.voting && piano.voti, hideBranding: x.hideBranding && piano.senzaMarchio }));
  }, [piano]);
  const spaziFiniti = Boolean(!qr && piano && piano.spazi.limite !== null && piano.spazi.usati >= piano.spazi.limite);
  const limiteCategorie = piano?.categorie ?? null;
  const troppeCategorie = limiteCategorie !== null && impostazioni.categoriesEnabled && impostazioni.categories.length > limiteCategorie;
  const senzaEmail = piano?.email.limite === 0;
  /* Con una lingua fissa l'anteprima la segue; con "Automatica" si sceglie qui sotto il telefono. */
  const scegliLingua = (v: string) => {
    if (v === 'auto') return set({ autoLang: true });
    set({ autoLang: false });
    setLingua(linguaValida(v));
    setLinguaAnteprima(linguaValida(v));
  };

  const salva = async () => {
    if (!titolo.trim()) return;
    setOccupato(true);
    setErrore(null);
    const dati = { ...impostazioni, title: titolo.trim(), description: descrizione.trim(), lang: lingua, testata };
    try {
      if (qr) {
        /* Si tiene il resto del payload: cambia solo ciò che si vede qui. */
        await changeQrDestination(qr.id, { ...datiDi(qr), ...dati });
        await renameQrCode(qr.id, titolo.trim());
        router.push(`/dashboard/idealab/${qr.id}`);
      } else {
        const nuovo = await generateQr({ typeId: 'idealab', data: { ...dati, mode: 'dynamic' }, design: DEFAULT_DESIGN, mode: 'dynamic', name: titolo.trim() });
        router.push(`/dashboard/idealab/${nuovo.id}?nuovo=1`);
      }
    } catch (e) {
      setErrore(friendlyError(e, qr ? 'Impossibile salvare il laboratorio.' : 'Impossibile creare il laboratorio.'));
      setOccupato(false);
    }
  };

  const anteprima: IdeaLabData = {
    ...impostazioni,
    title: titolo.trim() || tr("Il titolo del tuo laboratorio"),
    description: descrizione.trim(),
    lang: linguaAnteprima,
    testata,
  };

  return (
    <>
      <div className="mb-6">
        <Link href={qr ? `/dashboard/idealab/${qr.id}` : '/dashboard/idealab'} className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> {qr ? tr("Torna al laboratorio") : tr("I miei laboratori")}
        </Link>
        <h1 className="mt-2 text-display-app text-ink">{qr ? tr("Modifica laboratorio") : tr("Raccogli idee")}</h1>
        <p className="mt-1 max-w-[62ch] text-body text-ink-muted">
          {tr("Prepari la pagina che si apre con il QR Code: chi la inquadra ti manda la sua idea. A destra vedi esattamente cosa vedrà.")}
        </p>
      </div>

      {spaziFiniti && piano && (
        <InvitoUpgrade
          piano={piano}
          className="mb-5"
          testo={tr("Hai già {v1} spazi IdeaLab attivi su {v2} del piano {v3}. Per crearne un altro passa a un piano superiore, oppure sposta nel Cestino uno spazio che non usi più.", { v1: piano.spazi.usati, v2: piano.spazi.limite ?? 0, v3: piano.piano.nome })}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
        <form
          className="min-w-0 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void salva();
          }}
        >
          <Passo n={1} titolo="Su cosa vuoi raccogliere idee?" descrizione="Il titolo e la descrizione sono la prima cosa che legge chi inquadra il QR.">
            <Input label="Titolo" value={titolo} onChange={(e) => setTitolo(e.target.value)} maxLength={TITOLO_MAX} placeholder={tr("Es. Idee per migliorare l'ufficio")} autoFocus={!qr} required />
            {!qr && !titolo.trim() && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-label text-ink-muted">{tr("Per iniziare:")}</span>
                {ESEMPI_TITOLO.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTitolo(tr(t))}
                    className="rounded-pill border border-line bg-surface px-3 py-1 text-label font-semibold text-ink transition-colors hover:border-ink"
                  >
                    {tr(t)}
                  </button>
                ))}
              </div>
            )}
            <Textarea label="Descrizione" value={descrizione} onChange={(e) => setDescrizione(e.target.value)} maxLength={DESCRIZIONE_MAX} rows={3} placeholder={tr("Spiega su cosa vuoi ricevere idee.")} />
          </Passo>

          <Passo n={2} titolo="Intestazione" descrizione="Come su un editor grafico: scegli uno sfondo o carica una foto, poi trascina il testo dove vuoi.">
            <EditorTestata
              valore={testata}
              onCambia={setTestata}
              titolo={titolo.trim() || tr("Il titolo del tuo laboratorio")}
              descrizione={descrizione.trim()}
              stile={{ sfondo: '#163300', testo: '#FFFFFF', icona: <Lightbulb size={26} className="text-yellow-500" /> }}
            />
          </Passo>

          <Passo n={3} titolo="Cosa chiedi a chi partecipa" descrizione="Titolo e descrizione dell'idea ci sono sempre. Il resto lo decidi tu.">
            <Toggle label="Consentire idee anonime" description="Chi invia può nascondere nome, email e telefono: non vengono salvati." checked={impostazioni.allowAnonymous} onChange={(v) => set({ allowAnonymous: v })} />
            <Toggle label="Mostrare campo email" checked={impostazioni.showEmail} onChange={(v) => set({ showEmail: v, requireEmail: v && impostazioni.requireEmail })} />
            <Toggle label="Rendere obbligatoria l'email" description="Solo per gli invii non anonimi." checked={impostazioni.requireEmail} disabled={!impostazioni.showEmail} onChange={(v) => set({ requireEmail: v })} />
            <Toggle label="Mostrare campo telefono" checked={impostazioni.showPhone} onChange={(v) => set({ showPhone: v })} />
            <Toggle label="Attivare categorie personalizzate" description="Chi invia sceglie una categoria da un menu." checked={impostazioni.categoriesEnabled} onChange={(v) => set({ categoriesEnabled: v })} />
            {impostazioni.categoriesEnabled && (
              <Categorie valore={impostazioni.categories} limite={limiteCategorie} nomePiano={piano?.piano.nome} onChange={(categories) => set({ categories })} />
            )}
          </Passo>

          <Passo n={4} titolo="Community e voti" descrizione="Le idee che approvi possono comparire sotto il modulo, in “Idee della community”.">
            <Toggle label="Pubblicare automaticamente le idee" description="Le idee approvate compaiono subito in “Idee della community”. Se è spento, le pubblichi tu una per una." checked={impostazioni.autoPublish} onChange={(v) => set({ autoPublish: v })} />
            <Toggle
              label="Attivare votazioni pubbliche"
              description={piano && !piano.voti ? tr("Le votazioni sono incluse da Starter in su.") : tr("I visitatori possono votare le idee della community, una volta per idea.")}
              checked={impostazioni.voting}
              disabled={Boolean(piano && !piano.voti)}
              onChange={(v) => set({ voting: v })}
            />
          </Passo>

          <Passo n={5} titolo="Email ai partecipanti" descrizione="Partono solo a chi lascia l’email e chiede di ricevere aggiornamenti.">
            {senzaEmail ? (
              <p className="rounded-input bg-canvas-soft px-3 py-2 text-label text-ink-muted">{tr("Le email automatiche ai partecipanti sono incluse da Starter in su. Con il tuo piano le idee arrivano lo stesso, senza email.")}</p>
            ) : (
              piano &&
              piano.email.limite !== null && (
                <p className="text-label text-ink-muted">{tr("Questo mese: {v1} di {v2} email inviate.", { v1: piano.email.usati, v2: piano.email.limite })}</p>
              )
            )}
            <Toggle label="Inviare email di conferma" checked={impostazioni.confirmEmail} disabled={!impostazioni.showEmail || senzaEmail} onChange={(v) => set({ confirmEmail: v })} />
            <Toggle label="Inviare notifiche di approvazione" checked={impostazioni.approvalEmail} disabled={!impostazioni.showEmail || senzaEmail} onChange={(v) => set({ approvalEmail: v })} />
            <Toggle label="Inviare notifica di rifiuto" description="Un messaggio gentile quando un’idea non viene accolta." checked={impostazioni.rejectionEmail} disabled={!impostazioni.showEmail || senzaEmail} onChange={(v) => set({ rejectionEmail: v })} />
          </Passo>

          <Passo n={6} titolo="Lingua della pagina" descrizione="Cambiano etichette, pulsanti, messaggi ed email ai partecipanti. Titolo, descrizione e categorie restano come li scrivi tu.">
            <select
              aria-label={tr("Lingua della pagina")}
              value={impostazioni.autoLang ? 'auto' : lingua}
              onChange={(e) => scegliLingua(e.target.value)}
              className="h-11 w-full rounded-input border border-line-strong bg-surface px-3 text-body font-semibold text-ink focus:border-ink focus:outline-none sm:w-auto"
            >
              <option value="auto">{tr("Automatica")}</option>
              {(Object.keys(FORM_LINGUE) as FormLang[]).map((l) => (
                <option key={l} value={l}>{FORM_LINGUE[l]}</option>
              ))}
            </select>
            <p className="text-label text-ink-muted">
              {impostazioni.autoLang
                ? tr("Automatica: ognuno la legge nella lingua del suo paese (dalla Francia in francese, dalla Germania in tedesco…). Dagli altri paesi, nella lingua del telefono se è una delle 6, altrimenti in inglese.")
                : tr("Tutti la leggono in questa lingua, da qualunque paese.")}
            </p>
          </Passo>

          <Passo n={7} titolo="Marchio DenQr" descrizione="In fondo alla pagina pubblica c’è la scritta “Creato con DenQr”.">
            <Toggle
              label="Nascondere “Creato con DenQr”"
              description={piano && !piano.senzaMarchio ? tr("Incluso nel piano Pro.") : tr("La pagina pubblica non mostra il marchio DenQr.")}
              checked={impostazioni.hideBranding}
              disabled={Boolean(piano && !piano.senzaMarchio)}
              onChange={(v) => set({ hideBranding: v })}
            />
          </Passo>

          <div className="sticky bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom))] z-10 -mx-1 flex lg:bottom-0 flex-wrap items-center justify-end gap-2 rounded-t-input border-t border-line bg-canvas/95 px-1 py-3 backdrop-blur">
            {errore && <Alert tone="error" className="w-full">{tr(errore)}</Alert>}
            <ButtonLink to={qr ? `/dashboard/idealab/${qr.id}` : '/dashboard/idealab'} variant="outline" size="md" uppercase={false}>
              {tr("Annulla")}
            </ButtonLink>
            {troppeCategorie && (
              <p className="w-full text-right text-label font-semibold text-red-600">
                {tr("Il piano {v1} consente {v2} categorie: togline qualcuna per salvare.", { v1: piano?.piano.nome ?? '', v2: limiteCategorie ?? 0 })}
              </p>
            )}
            <Button variant="primary" type="submit" loading={occupato} disabled={!titolo.trim() || spaziFiniti || troppeCategorie} iconLeft={qr ? undefined : <QrCode size={16} />}>
              {qr ? tr("Salva modifiche") : tr("Crea e ottieni il QR Code")}
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card padding="md">
            <h2 className="text-body-lg font-bold text-ink">{tr("Cosa vede chi inquadra il QR")}</h2>
            <div role="tablist" aria-label={tr("Anteprima")} className="mt-3 flex gap-1 rounded-pill border border-line bg-surface p-1">
              {(
                [
                  ['invio', "Invia un'idea"],
                  ['community', 'Idee della community'],
                ] as const
              ).map(([id, etichetta]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={vista === id}
                  onClick={() => setVista(id)}
                  className={cn('min-h-9 flex-1 rounded-pill px-3 text-label font-semibold transition-colors', vista === id ? 'bg-ink text-white' : 'text-ink hover:bg-canvas-soft')}
                >
                  {tr(etichetta)}
                </button>
              ))}
            </div>
            {impostazioni.autoLang && (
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
              <AnteprimaLaboratorio dati={anteprima} vista={vista} />
            </div>
            <p className="mt-3 text-center text-label text-ink-muted">
              {vista === 'invio'
                ? tr("Provala: compila e premi il pulsante, qui non parte nulla.")
                : impostazioni.voting
                  ? tr("Idee di esempio: qui compariranno quelle che approvi. Premi Vota per provare.")
                  : tr("Idee di esempio: qui compariranno quelle che approvi. I voti sono spenti (passo 3).")}
            </p>
            <Button type="button" variant="outline" size="md" uppercase={false} className="mt-3 w-full" iconLeft={<ExternalLink size={15} />} onClick={() => apriAnteprima(anteprima, tr)}>
              {tr("Apri anteprima")}
            </Button>
          </Card>

          <ComeFunziona impostazioni={impostazioni} lingua={lingua} />
        </aside>
      </div>
    </>
  );
}

export function Passo({ n, titolo, descrizione, children }: { n: number; titolo: string; descrizione?: string; children: ReactNode }) {
  const tr = useT();
  return (
    <Card padding="md">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-ink text-label font-bold text-white tabular-nums">{n}</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-body-lg font-bold text-ink">{tr(titolo)}</h2>
          {descrizione && <p className="mt-0.5 text-label text-ink-muted">{tr(descrizione)}</p>}
          <div className="mt-4 space-y-4">{children}</div>
        </div>
      </div>
    </Card>
  );
}

function Categorie({ valore, limite, nomePiano, onChange }: { valore: string[]; limite: number | null; nomePiano?: string; onChange: (v: string[]) => void }) {
  const tr = useT();
  const [nuova, setNuova] = useState('');
  const massimo = limite === null ? IDEALAB_LIMITI.categorie : Math.min(limite, IDEALAB_LIMITI.categorie);
  const piene = valore.length >= massimo;
  const aggiungi = () => {
    if (!nuova.trim()) return;
    onChange(pulisciCategorie([...valore, nuova]));
    setNuova('');
  };
  return (
    <div className="rounded-input bg-canvas-soft p-3">
      {valore.length > 0 ? (
        <ul className="mb-3 flex flex-wrap gap-2">
          {valore.map((c) => (
            <li key={c} className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface py-1 pr-1 pl-3 text-body text-ink">
              {c}
              <button
                type="button"
                aria-label={tr("Rimuovi {v1}", { v1: c })}
                onClick={() => onChange(valore.filter((x) => x !== c))}
                className="inline-flex size-6 items-center justify-center rounded-pill text-ink-muted hover:bg-canvas-soft hover:text-ink"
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
              aggiungi();
            }
          }}
        />
        <Button type="button" variant="outline" iconLeft={<Plus size={14} />} disabled={!nuova.trim() || piene} onClick={aggiungi}>
          {tr("Aggiungi")}
        </Button>
      </div>
      {limite !== null && (
        <p className={cn('mt-2 text-label', valore.length > limite ? 'font-semibold text-red-600' : 'text-ink-muted')}>
          {tr("{v1} di {v2} categorie del piano {v3}", { v1: valore.length, v2: limite, v3: nomePiano ?? '' })}
        </p>
      )}
    </div>
  );
}

/**
 * Il telefono con la pagina pubblica. "Invia un'idea": il modulo, che si può
 * provare (in anteprima l'invio mostra il grazie senza mandare nulla).
 * "Idee della community": tre idee d'esempio, con il voto che si accende e
 * si spegne come quello vero.
 */
function AnteprimaLaboratorio({ dati, vista }: { dati: IdeaLabData; vista: 'invio' | 'community' }) {
  const tr = useT();
  const [origine, setOrigine] = useState('');
  useEffect(() => setOrigine(window.location.origin), []);
  const differiti = useDeferredValue(dati);

  const srcDoc = useMemo(() => {
    /* Vista community: solo la sezione, senza il modulo sopra. */
    const stile = `<style>html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}html,body{scrollbar-width:none}.df{padding-top:44px}${vista === 'community' ? '.df-scheda{display:none}.il-community{margin-top:0}' : ''}</style>`;
    return documentoAnteprima(differiti, tr, origine, { community: vista === 'community', stile });
  }, [differiti, vista, origine, tr]);

  return (
    <div className="mx-auto w-full max-w-[320px]">
      <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_24px_60px_-20px_rgba(14,15,12,0.45)]">
        <div className="relative overflow-hidden rounded-[32px] bg-white" style={{ height: 600 }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          <iframe key={`${origine}:${vista}:${chiaveContenuto(srcDoc)}`} title={tr("Anteprima della pagina sul telefono")} srcDoc={srcDoc} sandbox="allow-scripts allow-forms" className="block h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}

type Traduttore = ReturnType<typeof useT>;

/** Idee d'esempio per l'anteprima della community, con le categorie scelte se ci sono. */
function esempioCommunity(d: IdeaLabData, tr: Traduttore): CommunityAnteprima {
  const categorie = d.categoriesEnabled ? (d.categories ?? []) : [];
  return {
    voting: Boolean(d.voting),
    idee: [
      { id: 'a', titolo: tr("Più piante negli spazi comuni"), estratto: tr("Un po’ di verde rende l’ambiente più piacevole e l’aria più pulita."), categoria: categorie[0] ?? null, voti: 12, votata: false },
      { id: 'b', titolo: tr("Una bacheca per le proposte del mese"), estratto: tr("Così tutti vedono cosa è stato scelto e perché."), categoria: categorie[1] ?? categorie[0] ?? null, voti: 7, votata: false },
      { id: 'c', titolo: tr("Orari più flessibili il venerdì"), estratto: tr("Uscire un po’ prima il venerdì aiuterebbe chi viaggia."), categoria: categorie[2] ?? categorie[0] ?? null, voti: 3, votata: false },
    ],
  };
}

/**
 * La pagina pubblica in anteprima: invio finto (mostra il grazie), idee
 * d'esempio nella community, link che non portano fuori. `stile` e
 * `banner` sono aggiunte di chi la mostra (telefono o scheda a tutto schermo).
 */
function documentoAnteprima(d: IdeaLabData, tr: Traduttore, origine: string, opts: { community: boolean; stile?: string; banner?: string }): string {
  const html = idealabDocument(d, {
    actionUrl: '#',
    anteprima: true,
    firmaHref: 'https://denqr.com',
    flagBase: origine ? `${origine}/flags` : undefined,
    communityAnteprima: opts.community ? esempioCommunity(d, tr) : undefined,
  });
  const blocca = `<script>document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()})</script>`;
  return html.replace('</head>', `${opts.stile ?? ''}</head>`).replace('<body>', `<body>${opts.banner ?? ''}`).replace('</body>', `${blocca}</body>`);
}

/**
 * "Apri anteprima": la pagina intera (modulo e, sotto, la community
 * d'esempio) in una scheda nuova, grande come la vedrà chi inquadra il QR.
 * Una striscia in alto ricorda che è un'anteprima e che non parte nulla.
 */
function apriAnteprima(d: IdeaLabData, tr: Traduttore) {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const banner = `<div style="position:sticky;top:0;z-index:50;display:flex;justify-content:center;gap:8px;padding:10px 16px;background:#0E0F0C;color:#fff;font:600 14px/1.4 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:center">${esc(tr("Anteprima: è la pagina che vede chi inquadra il QR. Qui non parte nulla e le idee della community sono d’esempio."))}</div>`;
  const html = documentoAnteprima(d, tr, window.location.origin, { community: true, banner });
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  window.open(url, '_blank', 'noopener');
  /* La scheda ha già caricato il documento: l'indirizzo temporaneo si può liberare dopo un po'. */
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** I quattro passi di chi partecipa, scritti in base alle impostazioni scelte. */
function ComeFunziona({ impostazioni: i, lingua }: { impostazioni: IdeaLabImpostazioni; lingua: FormLang }) {
  const tr = useT();
  const email = i.showEmail && (i.confirmEmail || i.approvalEmail || i.rejectionEmail);
  const passi: { icona: typeof QrCode; titolo: string; testo: string }[] = [
    {
      icona: QrCode,
      titolo: tr("Inquadra il QR Code"),
      testo: i.autoLang
        ? tr("Si apre la pagina qui sopra, nella lingua del suo paese.")
        : tr("Si apre la pagina qui sopra, in {v1}.", { v1: FORM_LINGUE[lingua] }),
    },
    {
      icona: Send,
      titolo: tr("Scrive e invia la sua idea"),
      testo:
        (i.allowAnonymous ? tr("Titolo e descrizione; nome e contatti solo se vuole, oppure in forma anonima.") : tr("Titolo e descrizione, più i dati che chiedi tu.")) +
        (email ? ` ${tr("Se lascia l’email, riceve gli aggiornamenti sulla sua idea.")}` : ''),
    },
    {
      icona: CheckCircle2,
      titolo: tr("Tu decidi"),
      testo: tr("L’idea arriva qui in IdeaLab come “Nuova”: la leggi, la approvi, la rifiuti o la elimini."),
    },
    i.voting
      ? {
          icona: ArrowUp,
          titolo: tr("La community vota"),
          testo: i.autoPublish
            ? tr("Le idee approvate compaiono subito in “Idee della community”: chi apre la pagina preme Vota, un voto per idea, e può toglierlo.")
            : tr("Le idee che approvi e pubblichi compaiono in “Idee della community”: chi apre la pagina preme Vota, un voto per idea, e può toglierlo."),
        }
      : {
          icona: Users,
          titolo: tr("La community le vede"),
          testo: i.autoPublish
            ? tr("Le idee approvate compaiono subito in “Idee della community”, senza voti: puoi attivarli al passo 3.")
            : tr("Le idee che approvi e pubblichi compaiono in “Idee della community”, senza voti: puoi attivarli al passo 3."),
        },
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
