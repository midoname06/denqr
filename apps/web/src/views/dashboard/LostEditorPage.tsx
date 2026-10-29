'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell, ExternalLink, MessageSquareText, QrCode, ShieldCheck } from 'lucide-react';
import { FORM_LINGUE, LOST_CATEGORIE, LOST_LIMITI, LOST_STATI, lostDocument, type FormLang, type LostCategoria, type LostData, type LostStato } from '@qrv/core';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { CaricaFoto } from '@/components/qr/EditorTestata';
import { changeQrDestination, getQrCode, renameQrCode } from '@/services/qrCodesService';
import { generateQr } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import { DEFAULT_DESIGN, type QrCodeRecord } from '@/types/qr';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';
import { chiaveContenuto } from '@/utils/chiaveContenuto';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { Passo } from './IdeaLabEditorPage';
import { InvitoUpgrade } from './idealabPiano';
import { CATEGORIE, STATI, usePianoLost } from './lostPiano';

/**
 * DenQr Lost, aggiunta e modifica di un oggetto in una pagina: a sinistra
 * nome, categoria, descrizione, foto, stato, notifiche, lingua e marchio; a
 * destra il telefono con la pagina pubblica vera (`lostDocument`), dove si
 * può provare il modulo (in anteprima non parte nulla).
 */

type Tr = ReturnType<typeof useT>;

const linguaValida = (l: unknown): FormLang => (typeof l === 'string' && l in FORM_LINGUE ? (l as FormLang) : 'it');
const datiDi = (r: QrCodeRecord): Partial<LostData> => (r.payload ?? {}) as Partial<LostData>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function LostNuovoPage() {
  return <EditorOggetto />;
}

export function LostModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'denqrlost') throw new Error('Questo QR non è un oggetto DenQr Lost.');
        setQr(r);
      })
      .catch((err) => setErrore(friendlyError(err, 'Oggetto non trovato.')));
  }, [id]);
  if (errore) {
    return (
      <Alert tone="error">
        {tr(errore)}{' '}
        <Link href="/dashboard/lost" className="font-semibold underline">{tr("Torna agli oggetti")}</Link>
      </Alert>
    );
  }
  if (!qr) return <Skeleton className="h-[640px] w-full" />;
  return <EditorOggetto qr={qr} />;
}

function EditorOggetto({ qr }: { qr?: QrCodeRecord }) {
  const tr = useT();
  const linguaDashboard = useLingua();
  const router = useRouter();
  const iniziali = qr ? datiDi(qr) : {};
  const [nome, setNome] = useState(qr ? (iniziali.nome ?? qr.name) : '');
  const [categoria, setCategoria] = useState<LostCategoria>(iniziali.categoria ?? 'chiavi');
  const [descrizione, setDescrizione] = useState(iniziali.descrizione ?? '');
  const [foto, setFoto] = useState<string | undefined>(iniziali.foto || undefined);
  const [stato, setStato] = useState<LostStato>(iniziali.stato ?? 'sicuro');
  const [notify, setNotify] = useState(iniziali.notify !== false);
  const [notifyTo, setNotifyTo] = useState(iniziali.notifyTo ?? '');
  const [hideBranding, setHideBranding] = useState(Boolean(iniziali.hideBranding));
  const [autoLang, setAutoLang] = useState(iniziali.autoLang !== false);
  const [lingua, setLingua] = useState<FormLang>(() => linguaValida(qr ? iniziali.lang : linguaDashboard));
  const [linguaAnteprima, setLinguaAnteprima] = useState<FormLang>(() => linguaValida(qr && iniziali.autoLang === false ? iniziali.lang : linguaDashboard));
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const { piano } = usePianoLost();

  /* Quello che il piano non include si spegne (dopo un cambio di piano poteva essere acceso). */
  useEffect(() => {
    if (piano && !piano.senzaMarchio) setHideBranding(false);
  }, [piano]);

  const pieni = Boolean(!qr && piano && piano.oggetti.limite !== null && piano.oggetti.usati >= piano.oggetti.limite);
  const emailSbagliata = notifyTo.trim() !== '' && !EMAIL.test(notifyTo.trim());

  const dati = (): LostData => ({
    nome: nome.trim(),
    categoria,
    descrizione: descrizione.trim(),
    foto: foto ?? '',
    stato,
    notify,
    notifyTo: notifyTo.trim().toLowerCase(),
    lang: lingua,
    autoLang,
    hideBranding,
  });

  const salva = async () => {
    if (!nome.trim()) return setErrore('Dai un nome all’oggetto.');
    if (emailSbagliata) return setErrore('Scrivi un indirizzo email valido per le notifiche, oppure lascialo vuoto.');
    setOccupato(true);
    setErrore(null);
    try {
      if (qr) {
        await changeQrDestination(qr.id, { ...datiDi(qr), ...dati() });
        await renameQrCode(qr.id, nome.trim());
        router.push(`/dashboard/lost/${qr.id}`);
      } else {
        const nuovo = await generateQr({ typeId: 'denqrlost', data: { ...dati(), mode: 'dynamic' }, design: DEFAULT_DESIGN, mode: 'dynamic', name: nome.trim() });
        router.push(`/dashboard/lost/${nuovo.id}?nuovo=1`);
      }
    } catch (e) {
      setErrore(friendlyError(e, qr ? 'Impossibile salvare l’oggetto.' : 'Impossibile aggiungere l’oggetto.'));
      setOccupato(false);
    }
  };

  const anteprima: LostData = { ...dati(), nome: nome.trim() || tr(CATEGORIE[categoria].nome), lang: linguaAnteprima };

  return (
    <>
      <div className="mb-6">
        <Link href={qr ? `/dashboard/lost/${qr.id}` : '/dashboard/lost'} className="inline-flex items-center gap-1.5 text-body font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> {qr ? tr("Torna all’oggetto") : tr("I miei oggetti")}
        </Link>
        <h1 className="mt-2 text-display-app text-ink">{qr ? tr("Modifica oggetto") : tr("Aggiungi oggetto")}</h1>
        <p className="mt-1 max-w-[62ch] text-body text-ink-muted">
          {tr("Attacca il QR Code all’oggetto: chi lo trova lo inquadra e ti scrive, senza vedere la tua email, il tuo telefono o il tuo indirizzo. A destra vedi la pagina che vedrà.")}
        </p>
      </div>

      {pieni && piano && (
        <InvitoUpgrade
          piano={piano}
          className="mb-5"
          testo={tr("Hai già {v1} oggetti su {v2} del piano {v3}. Per aggiungerne un altro passa a un piano superiore, oppure sposta nel Cestino un oggetto che non usi più.", { v1: piano.oggetti.usati, v2: piano.oggetti.limite ?? 0, v3: piano.piano.nome })}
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
          <Passo n={1} titolo="Che oggetto è?" descrizione="Nome, categoria, descrizione e foto compaiono sulla pagina che si apre dal QR.">
            <Input label="Nome dell’oggetto" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={LOST_LIMITI.nome} placeholder={tr("Es. Chiavi di casa")} autoFocus={!qr} required />
            <div>
              <p className="mb-2 text-label font-semibold text-ink">{tr("Categoria")}</p>
              <div role="radiogroup" aria-label={tr("Categoria")} className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2">
                {LOST_CATEGORIE.map((c) => {
                  const Icona = CATEGORIE[c].icona;
                  const scelta = categoria === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={scelta}
                      onClick={() => setCategoria(c)}
                      className={cn(
                        'flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-input border-2 px-2 py-2.5 text-label font-semibold transition-colors',
                        scelta ? 'border-ink bg-yellow-100 text-ink' : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink',
                      )}
                    >
                      <Icona size={22} aria-hidden />
                      {tr(CATEGORIE[c].nome)}
                    </button>
                  );
                })}
              </div>
            </div>
            <Textarea
              label="Descrizione pubblica"
              hint="Facoltativa. Aiuta a riconoscere l’oggetto. Non scrivere indirizzo, telefono o altri dati personali: la vede chiunque inquadri il QR."
              value={descrizione}
              onChange={(e) => setDescrizione(e.target.value)}
              maxLength={LOST_LIMITI.descrizione}
              rows={3}
              placeholder={tr("Es. Mazzo con portachiavi rosso e tre chiavi. Grazie se mi aiuti a ritrovarlo!")}
            />
            <div>
              <p className="mb-1.5 text-label font-semibold text-ink">{tr("Foto (facoltativa)")}</p>
              <CaricaFoto foto={foto} onFoto={setFoto} />
            </div>
          </Passo>

          <Passo n={2} titolo="Stato" descrizione="Puoi cambiarlo quando vuoi, anche dalla pagina dell’oggetto.">
            <div role="radiogroup" aria-label={tr("Stato")} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {LOST_STATI.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={stato === s}
                  onClick={() => setStato(s)}
                  className={cn('rounded-input border-2 p-3 text-left transition-colors', stato === s ? 'border-ink bg-surface' : 'border-line bg-surface hover:border-line-strong')}
                >
                  <span className="flex items-center gap-2 text-body font-semibold text-ink">
                    <span className={cn('size-2.5 rounded-pill', STATI[s].punto)} aria-hidden />
                    {tr(STATI[s].nome)}
                  </span>
                  <span className="mt-1 block text-label text-ink-muted">{tr(STATI[s].spiegazione)}</span>
                </button>
              ))}
            </div>
          </Passo>

          <Passo n={3} titolo="Notifiche" descrizione="Ogni messaggio arriva qui in dashboard. Se vuoi, ti avvisiamo anche via email.">
            <Toggle label="Avvisami via email a ogni messaggio" checked={notify} onChange={setNotify} />
            {notify && (
              <>
                <Input
                  label="Email privata per le notifiche"
                  type="email"
                  value={notifyTo}
                  onChange={(e) => setNotifyTo(e.target.value)}
                  maxLength={LOST_LIMITI.email}
                  placeholder={tr("Vuota = l’email del tuo account")}
                  hint="Non compare mai sulla pagina pubblica né nel QR."
                  error={emailSbagliata ? tr("Scrivi un indirizzo email valido.") : undefined}
                />
                {piano && (
                  <p className="text-label text-ink-muted">
                    {piano.email.limite === null
                      ? tr("Il tuo piano include email di notifica illimitate.")
                      : tr("Il piano {v1} include {v2} email di notifica al mese ({v3} usate). Oltre, i messaggi arrivano comunque qui.", { v1: piano.piano.nome, v2: formatNumber(piano.email.limite), v3: formatNumber(piano.email.usati) })}
                  </p>
                )}
              </>
            )}
          </Passo>

          <Passo n={4} titolo="Lingua della pagina" descrizione="Cambiano pulsanti e messaggi. Nome e descrizione restano come li scrivi tu.">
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
                ? tr("Automatica: chi trova l’oggetto legge la pagina nella lingua del suo paese (dalla Francia in francese, dalla Germania in tedesco…), utile in viaggio.")
                : tr("Tutti la leggono in questa lingua, da qualunque paese.")}
            </p>
          </Passo>

          <Passo n={5} titolo="Marchio DenQr" descrizione="In fondo alla pagina c’è la scritta “Creato con DenQr”.">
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
            <ButtonLink to={qr ? `/dashboard/lost/${qr.id}` : '/dashboard/lost'} variant="outline" size="md" uppercase={false}>
              {tr("Annulla")}
            </ButtonLink>
            <Button variant="primary" type="submit" loading={occupato} disabled={pieni || occupato} iconLeft={qr ? undefined : <QrCode size={16} />}>
              {qr ? tr("Salva modifiche") : tr("Crea il QR Code dell’oggetto")}
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card padding="md">
            <h2 className="text-body-lg font-bold text-ink">{tr("Cosa vede chi trova l’oggetto")}</h2>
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
              <AnteprimaOggetto dati={anteprima} />
            </div>
            <p className="mt-3 text-center text-label text-ink-muted">{tr("Provalo: scrivi un messaggio e premi il pulsante. Qui non parte nulla.")}</p>
            <Button type="button" variant="outline" size="md" uppercase={false} className="mt-3 w-full" iconLeft={<ExternalLink size={15} />} onClick={() => apriAnteprimaOggetto(anteprima, tr)}>
              {tr("Apri anteprima")}
            </Button>
          </Card>
          <ComeFunzionaLost />
        </aside>
      </div>
    </>
  );
}

/** La pagina pubblica in anteprima: niente rete, l'invio mostra solo la conferma. */
function documentoAnteprima(d: LostData, opts: { stile?: string; banner?: string }): string {
  const html = lostDocument(d, { inviaUrl: '#', firmaHref: 'https://denqr.com', privacyHref: 'https://denqr.com/privacy', anteprima: true });
  const blocca = `<script>document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()})</script>`;
  return html.replace('</head>', `${opts.stile ?? ''}</head>`).replace('<body>', `<body>${opts.banner ?? ''}`).replace('</body>', `${blocca}</body>`);
}

function AnteprimaOggetto({ dati }: { dati: LostData }) {
  const tr = useT();
  const differiti = useDeferredValue(dati);
  const srcDoc = useMemo(
    () => documentoAnteprima(differiti, { stile: `<style>html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}html,body{scrollbar-width:none}.lo{padding-top:44px}</style>` }),
    [differiti],
  );
  return (
    <div className="mx-auto w-full max-w-[320px]">
      <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_24px_60px_-20px_rgba(14,15,12,0.45)]">
        <div className="relative overflow-hidden rounded-[32px] bg-white" style={{ height: 600 }}>
          <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          <iframe key={chiaveContenuto(srcDoc)} title={tr("Anteprima della pagina dell’oggetto sul telefono")} srcDoc={srcDoc} sandbox="allow-scripts" className="block h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}

/** "Apri anteprima": la pagina a tutto schermo in una scheda nuova, con una striscia che ricorda che è un'anteprima. */
export function apriAnteprimaOggetto(d: LostData, tr: Tr) {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const banner = `<div style="position:sticky;top:0;z-index:50;padding:10px 16px;background:#0E0F0C;color:#fff;font:600 14px/1.4 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:center">${esc(tr("Anteprima: è la pagina che vede chi inquadra il QR. Qui non parte nessun messaggio."))}</div>`;
  const url = URL.createObjectURL(new Blob([documentoAnteprima(d, { banner })], { type: 'text/html' }));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function ComeFunzionaLost() {
  const tr = useT();
  const passi = [
    { icona: QrCode, titolo: tr("Attacca il QR all’oggetto"), testo: tr("Stampa l’etichetta o scarica il QR: chiavi, valigia, zaino, collare, bicicletta.") },
    { icona: MessageSquareText, titolo: tr("Chi lo trova ti scrive"), testo: tr("Inquadra il QR e scrive un messaggio. Nome ed email sono facoltativi per lui.") },
    { icona: Bell, titolo: tr("Ricevi il messaggio"), testo: tr("Lo trovi qui in dashboard e, se attivi le notifiche, anche via email.") },
    { icona: ShieldCheck, titolo: tr("Rispondi senza esporti"), testo: tr("Se ha lasciato l’email, rispondi dalla dashboard: la risposta parte da DenQr e il tuo indirizzo resta privato.") },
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
