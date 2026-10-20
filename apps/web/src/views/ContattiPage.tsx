'use client';

import { useEffect, useId, useState } from 'react';
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import Link from '@/components/i18n/Link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  CircleHelp,
  Lock,
  Mail,
  MessageSquareText,
  Receipt,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CtaBand } from '@/components/site/Sections';
import { Alert } from '@/components/ui/Alert';
import { Accordion } from '@/components/ui/Accordion';
import { HOME_FAQ } from '@/mock/pageContent';
import { sendContactMessage } from '@/services/publicService';
import { friendlyError } from '@/lib/api';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/*
  Foto: /public/contatti/support-agent.webp, ritratto Higgsfield dell'operatrice
  del supporto con le cuffie, sfondo già rimosso (PNG con alpha → webp).
*/

/* Il telefono è stato tolto: il numero (+39 0123 456 789) era un segnaposto
   finto. Si rimette qui quando c'è un numero vero. */
const RICHIESTE: { valore: string; icona: LucideIcon }[] = [
  { valore: 'Supporto tecnico', icona: Wrench },
  { valore: 'Informazioni commerciali', icona: Briefcase },
  { valore: 'Progetto su misura', icona: Sparkles },
  { valore: 'Fatturazione', icona: Receipt },
  { valore: 'Altro', icona: MessageSquareText },
];
/* `/contatti?richiesta=progetto` (dal portfolio) apre il modulo con la voce già scelta. */
const DA_LINK: Record<string, string> = { progetto: 'Progetto su misura' };

/** Cosa succede dopo l'invio: tre passi, in ordine, quindi la sequenza è informazione. */
const DOPO = [
  { titolo: 'Ci scrivi', testo: 'Dal modulo o per email.' },
  { titolo: 'Leggiamo in giornata', testo: 'Una persona vera, non un bot.' },
  { titolo: 'Ti rispondiamo', testo: 'Entro 24 ore lavorative.' },
];

const CANALI = [
  { icona: Mail, label: 'Email', valore: 'supporto@denqr.com', href: 'mailto:supporto@denqr.com' },
  { icona: BookOpen, label: 'Centro assistenza', valore: 'Guide, casi d’uso e FAQ', href: '/risorse' },
];

/* ------------------------------------------------------------- campi -- */

/**
 * Campo del modulo con l'etichetta dentro il riquadro, in alto: il riquadro
 * è sabbia a riposo, diventa bianco con il bordo scuro e l'alone lime quando
 * ci scrivi. 56px di altezza, testo a 16px (iPhone non ingrandisce).
 */
function Campo({ label, id, className, ...rest }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const tr = useT();
  const auto = useId();
  const cid = id ?? auto;
  return (
    <div
      className={cn(
        'group relative rounded-[16px] border border-transparent bg-canvas-soft transition-[background-color,border-color,box-shadow] duration-200',
        'hover:border-line-strong focus-within:border-ink focus-within:bg-surface focus-within:shadow-[0_0_0_4px_rgba(159,232,112,0.45)]',
        className,
      )}
    >
      <label htmlFor={cid} className="pointer-events-none absolute top-2.5 left-4 text-label font-semibold text-ink-muted transition-colors group-focus-within:text-ink">
        {tr(label)}
        {rest.required && <span className="ml-0.5 text-red-500" aria-hidden>*</span>}
      </label>
      <input
        id={cid}
        {...rest}
        className="h-[60px] w-full rounded-[16px] bg-transparent px-4 pt-6 pb-2 text-[16px] text-ink outline-none placeholder:text-ink-subtle"
      />
    </div>
  );
}

function Area({ label, id, ...rest }: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const tr = useT();
  const auto = useId();
  const cid = id ?? auto;
  const [n, setN] = useState(0);
  return (
    <div
      className={cn(
        'group relative rounded-[16px] border border-transparent bg-canvas-soft transition-[background-color,border-color,box-shadow] duration-200',
        'hover:border-line-strong focus-within:border-ink focus-within:bg-surface focus-within:shadow-[0_0_0_4px_rgba(159,232,112,0.45)]',
      )}
    >
      <label htmlFor={cid} className="pointer-events-none absolute top-2.5 left-4 text-label font-semibold text-ink-muted transition-colors group-focus-within:text-ink">
        {tr(label)}
        {rest.required && <span className="ml-0.5 text-red-500" aria-hidden>*</span>}
      </label>
      <textarea
        id={cid}
        {...rest}
        onChange={(e) => {
          setN(e.target.value.length);
          rest.onChange?.(e);
        }}
        className="block min-h-[168px] w-full resize-y rounded-[16px] bg-transparent px-4 pt-8 pb-8 text-[16px] leading-relaxed text-ink outline-none placeholder:text-ink-subtle"
      />
      <span className="pointer-events-none absolute right-4 bottom-2.5 text-caption text-ink-subtle tabular-nums" aria-hidden>
        {n > 0 ? tr('{n} caratteri', { n }) : ''}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------- pagina -- */

/** Pagina Contatti. */
export function ContattiPage() {
  const tr = useT();
  const [sent, setSent] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [scelta, setScelta] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('richiesta');
    if (r && DA_LINK[r]) setScelta(DA_LINK[r]);
  }, []);

  async function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dati = new FormData(form);
    setInvio(true);
    setErrore(null);
    try {
      await sendContactMessage({
        nome: String(dati.get('nome') ?? ''),
        cognome: '',
        email: String(dati.get('email') ?? ''),
        oggetto: String(dati.get('oggetto') ?? ''),
        messaggio: String(dati.get('messaggio') ?? ''),
        website: String(dati.get('website') ?? ''),
      });
      setSent(true);
      form.reset();
    } catch (err) {
      setErrore(friendlyError(err, 'Non siamo riusciti a inviare il messaggio. Riprova tra poco.'));
    } finally {
      setInvio(false);
    }
  }

  return (
    <>
      {/* Un solo blocco sopra la piega: a sinistra chi risponde e come, a
          destra il modulo. Su telefono il titolo resta in alto, poi il
          modulo, poi i canali. */}
      <section id="modulo" className="scroll-mt-24 bg-canvas-soft pt-6 pb-12 lg:pt-10 lg:pb-16">
        <div className="container-site grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-5">
          {/* --------------------------- pannello scuro --------------------------- */}
          <div className="relative flex flex-col overflow-hidden rounded-[32px] bg-ink-deep p-7 text-white sm:p-9 lg:min-h-[640px] lg:p-11">
            <span aria-hidden className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-pill bg-yellow-500/25 blur-3xl" />

            <h1 className="relative text-display-page text-white">
              {tr("Siamo qui per")}{' '}<span className="text-yellow-500">{tr("aiutarti")}</span>
            </h1>
            <p className="relative mt-4 max-w-[34ch] text-body-lg leading-relaxed text-white/75">
              {tr("Hai domande, suggerimenti o bisogno di supporto? Scrivici: ti risponde una persona del team.")}
            </p>

            {/* Cosa succede dopo l'invio. */}
            <ol className="relative mt-8 space-y-4">
              {DOPO.map((d, i) => (
                <li key={d.titolo} className="flex items-start gap-3.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-white/10 text-label font-bold text-yellow-500 ring-1 ring-white/15">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-body font-semibold">{tr(d.titolo)}</span>
                    <span className="block text-label text-white/60">{tr(d.testo)}</span>
                  </span>
                </li>
              ))}
            </ol>

            {/* Canali: su telefono vanno dopo il modulo (vedi sotto). */}
            <ul className="relative mt-auto hidden space-y-2 pt-10 lg:block lg:max-w-[66%]">
              {CANALI.map((c) => (
                <Canale key={c.label} {...c} />
              ))}
            </ul>

            {/* eslint-disable-next-line @next/next/no-img-element -- ritaglio statico, dimensioni note */}
            <img
              src="/contatti/support-agent.webp"
              width={900}
              height={1243}
              alt={tr("Un’operatrice del supporto DenQr con le cuffie")}
              fetchPriority="high"
              decoding="async"
              className="pointer-events-none absolute -right-8 bottom-0 hidden w-[40%] max-w-[270px] drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)] lg:block"
            />
          </div>

          {/* ------------------------------- modulo ------------------------------- */}
          <div className="rounded-[32px] bg-surface p-6 shadow-[0_24px_60px_-36px_rgba(14,15,12,0.35)] ring-1 ring-line sm:p-9 lg:p-11">
            {sent ? (
              <div className="flex h-full min-h-[480px] flex-col items-center justify-center text-center">
                <span className="flex size-16 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep">
                  <Check size={30} strokeWidth={2.6} aria-hidden />
                </span>
                <h2 className="mt-6 text-display-card text-ink">{tr("Messaggio inviato")}</h2>
                <p className="mt-2 max-w-[36ch] text-body-lg leading-relaxed text-ink-muted">
                  {tr("Grazie! Ti rispondiamo entro 24 ore lavorative all’indirizzo che ci hai lasciato.")}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setFormKey((k) => k + 1);
                  }}
                  className="mt-8 rounded-pill px-5 py-2.5 text-body font-semibold text-ink ring-1 ring-line transition-colors hover:bg-canvas"
                >
                  {tr("Scrivi un altro messaggio")}
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{tr("Scrivici un messaggio")}</h2>
                <p className="mt-1.5 text-body text-ink-muted">{tr("Bastano un minuto e tre campi.")}</p>

                <form key={formKey} className="mt-7 grid gap-4" onSubmit={invia}>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Campo name="nome" label={tr("Nome e cognome")} required placeholder={tr("Mario Rossi")} autoComplete="name" />
                    <Campo name="email" label={tr("Email")} type="email" required placeholder={tr("nome@esempio.it")} autoComplete="email" inputMode="email" />
                  </div>

                  <fieldset className="mt-2">
                    <legend className="mb-2.5 text-body font-semibold text-ink">
                      {tr("Di cosa si tratta?")}<span className="ml-0.5 text-red-500" aria-hidden>*</span>
                    </legend>
                    {/* `key`: la voce scelta dal link arriva dopo il montaggio, così i radio ripartono con quella. */}
                    <div key={scelta ?? ''} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {RICHIESTE.map(({ valore, icona: Icona }, i) => (
                        <label
                          key={valore}
                          className={cn(
                            'group flex min-h-[52px] min-w-0 cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-[14px] leading-tight font-semibold break-words text-ink sm:text-body ring-1 ring-line transition-[background-color,box-shadow,color] duration-150',
                            'hover:ring-ink/40 has-checked:bg-ink has-checked:text-white has-checked:ring-ink',
                            'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-yellow-500',
                          )}
                        >
                          <input type="radio" name="oggetto" value={valore} required={i === 0} defaultChecked={valore === scelta} className="sr-only" />
                          <span className="hidden size-8 shrink-0 items-center justify-center rounded-[10px] bg-canvas text-ink transition-colors group-has-checked:bg-yellow-500 group-has-checked:text-ink-deep min-[400px]:flex">
                            <Icona size={16} strokeWidth={2.1} aria-hidden />
                          </span>
                          {tr(valore)}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="mt-2">
                    <Area name="messaggio" label={tr("Messaggio")} required rows={6} placeholder={tr("Raccontaci come possiamo aiutarti…")} />
                  </div>

                  {/* Trappola per i bot: invisibile e fuori dal giro dei Tab, una
                      persona non la compila mai. Se arriva piena, scartiamo. */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

                  {errore && (
                    <Alert tone="error" title={tr("Invio non riuscito")}>
                      {tr(errore)}
                    </Alert>
                  )}

                  <button
                    type="submit"
                    disabled={invio}
                    className="group mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-pill bg-yellow-500 text-body-lg font-bold text-ink-deep transition-[filter,transform] duration-150 hover:brightness-105 active:scale-[0.99] disabled:cursor-progress disabled:opacity-70"
                  >
                    {invio ? tr("Invio in corso…") : tr("Invia messaggio")}
                    {!invio && <ArrowRight size={18} strokeWidth={2.5} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-label text-ink-muted">
                    <Lock size={13} aria-hidden />{' '}{tr("Usiamo i tuoi dati solo per risponderti.")}
                  </p>
                </form>
              </>
            )}
          </div>

          {/* Canali su telefono e tablet: dopo il modulo. */}
          <ul className="space-y-2 rounded-[28px] bg-ink-deep p-4 lg:hidden">
            {CANALI.map((c) => (
              <Canale key={c.label} {...c} />
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------ FAQ ------------------------------------ */}
      <section className="py-14 lg:py-20">
        <div className="container-site grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="flex size-12 items-center justify-center rounded-[14px] bg-yellow-100 text-ink-deep" aria-hidden>
              <CircleHelp size={22} strokeWidth={2} />
            </span>
            <h2 className="mt-5 text-display-section text-ink">{tr("Domande frequenti")}</h2>
            <p className="mt-3 max-w-[36ch] text-body-lg leading-relaxed text-ink-muted">
              {tr("Forse la risposta c’è già. Se non la trovi, il modulo qui sopra arriva a una persona del team.")}
            </p>
            <Link href="/risorse#faq" className="mt-6 inline-flex items-center gap-1.5 text-body font-bold text-ink underline decoration-yellow-500 decoration-2 underline-offset-4 hover:decoration-ink">
              {tr("Vedi tutte le FAQ")}
              <ArrowRight size={15} strokeWidth={2.5} aria-hidden />
            </Link>
          </div>
          <Accordion items={HOME_FAQ.slice(0, 5)} defaultOpen={0} />
        </div>
      </section>

      <CtaBand
        title={tr("Pronto a iniziare?")}
        description={tr("Crea, personalizza e traccia i tuoi QR Code in pochi secondi.")}
        cta={{ label: 'Crea il tuo QR Code', to: '/genera' }}
      />
    </>
  );
}

/** Riga di un canale di contatto, sul fondo verde scuro. */
function Canale({ icona: Icona, label, valore, href }: (typeof CANALI)[number]) {
  const tr = useT();
  const contenuto = (
    <span className="group flex items-center gap-3.5 rounded-[18px] bg-white/[0.06] p-3 ring-1 ring-white/10 transition-colors hover:bg-white/[0.1]">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
        <Icona size={19} strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-label text-white/60">{tr(label)}</span>
        <span className="block text-body font-semibold break-words text-white">{tr(valore)}</span>
      </span>
      <ArrowUpRight size={18} className="shrink-0 text-white/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" aria-hidden />
    </span>
  );
  return <li>{href.startsWith('/') ? <Link href={href}>{tr(contenuto)}</Link> : <a href={href}>{tr(contenuto)}</a>}</li>;
}
