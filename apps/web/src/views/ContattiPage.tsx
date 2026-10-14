'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Headphones,
  Lightbulb,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CtaBand } from '@/components/site/Sections';
import { Input, Textarea } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Accordion } from '@/components/ui/Accordion';
import { QrPreview } from '@/components/qr/QrPreview';
import { DEFAULT_DESIGN } from '@/types/qr';
import { HOME_FAQ } from '@/mock/pageContent';
import { sendContactMessage } from '@/services/publicService';
import { friendlyError } from '@/lib/api';

/*
  HIGGSFIELD_IMAGE: support-agent  →  /public/contatti/support-agent.webp
  prompt:
    Premium commercial SaaS advertising photography. A friendly, confident
    professional female customer support agent, late twenties, wearing a
    modern lightweight wireless headset with a slim boom microphone near her
    mouth, warm genuine smile, looking slightly off to the side as if
    mid-conversation, one hand gently touching the headset ear cup. Wearing a
    simple cream knit sweater. Clean bright white studio background. Natural
    soft studio lighting, shallow depth of field, sharp focus on her face,
    realistic skin texture, waist-up crop, three-quarter turn.
    Photorealistic, extremely detailed, premium corporate photography, crisp
    edges. No text, no letters, no words, no logos, no watermark, no props,
    no phone, no laptop, no QR code, no distorted hands.  [4:5]
  post-produzione: sfondo rimosso (PNG con alpha), ritagliato al soggetto, webp.
*/

const TRUST_BULLETS = [
  { icon: Zap, label: 'Risposta rapida', hint: 'Entro 24 ore lavorative' },
  { icon: ShieldCheck, label: 'Sicurezza garantita', hint: 'I tuoi dati sono protetti' },
  { icon: Headphones, label: 'Supporto dedicato', hint: 'Un team pronto ad aiutarti' },
];

/**
 * Modi reali per raggiungerci: gli stessi contatti già mostrati prima
 * (telefono, email, orari — vedi il commento sulla posta in fondo al file),
 * più un link al Centro Assistenza (`/risorse`, guide/casi d'uso/FAQ) al
 * posto dell'indirizzo postale: qui serve un'azione, non una via.
 */
/* Un solo colore per le icone: il verde scuro del design system. Prima ogni
   canale aveva il suo (blu, verde, giallo, viola): quattro accenti in una card. */
const TILE = '#163300';

/* Il telefono è stato tolto: il numero (+39 0123 456 789) era un segnaposto
   finto. Si rimette qui quando c'è un numero vero. */
const RICHIESTE = ['Supporto tecnico', 'Informazioni commerciali', 'Progetto su misura', 'Fatturazione', 'Altro'];
/* `/contatti?richiesta=progetto` (dal portfolio) apre il modulo con la voce già scelta. */
const DA_LINK: Record<string, string> = { progetto: 'Progetto su misura' };

const CANALI = [
  {
    icon: Mail,
    color: TILE,
    label: 'Email',
    value: 'supporto@denqr.com',
    note: 'Ti rispondiamo entro 24 ore',
    href: 'mailto:supporto@denqr.com',
  },
  {
    icon: BookOpen,
    color: TILE,
    label: 'Centro assistenza',
    value: 'Guide, casi d’uso e FAQ',
    note: 'Trova subito una risposta',
    href: '/risorse',
  },
  {
    icon: Clock,
    color: TILE,
    label: 'Orari del supporto',
    value: 'Lun - Ven: 10:00 - 18:00',
    note: 'Sab - Dom: chiuso',
  },
];

/** Pagina Contatti. */
export function ContattiPage() {
  const [sent, setSent] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [scelta, setScelta] = useState<string | null>(null);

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
      {/* --------------------------------- hero --------------------------------- */}
      <section className="relative overflow-hidden bg-canvas-soft">

        <div className="container-site relative grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-16">
          <div>
            <Badge tone="yellow" uppercase>
              Contattaci
            </Badge>

            <h1 className="mt-5 text-display-page text-ink">
              Siamo qui per <span className="text-yellow-600">aiutarti</span>
            </h1>

            <p className="mt-4 max-w-lg text-body-lg leading-relaxed text-ink-muted">
              Hai domande, suggerimenti o bisogno di supporto? Il nostro team è pronto ad
              aiutarti.
            </p>

            <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-4">
              {TRUST_BULLETS.map((b) => (
                <li key={b.label} className="flex items-start gap-2.5">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-yellow-100 text-yellow-600"
                    aria-hidden
                  >
                    <b.icon size={16} strokeWidth={2} />
                  </span>
                  <span>
                    <span className="block text-body font-bold text-ink">{b.label}</span>
                    <span className="block text-label text-ink-muted">{b.hint}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[320px] lg:mx-0 lg:ml-auto">
            <span
              aria-hidden
              className="pointer-events-none absolute -top-5 -left-4 z-10 hidden max-w-[170px] items-start gap-2 rounded-card border border-line bg-surface/95 px-3 py-2.5 shadow-raised backdrop-blur-sm sm:flex"
            >
              <MessageCircle size={15} className="mt-0.5 shrink-0 text-indigo-500" strokeWidth={2.2} />
              <span className="text-label leading-snug font-semibold text-ink">
                Parliamo della tua idea?
              </span>
            </span>

            <span
              aria-hidden
              className="pointer-events-none absolute -right-3 bottom-[18%] z-10 hidden -rotate-3 flex-col items-end gap-1 sm:flex"
            >
              <span className="font-caveat text-[22px] leading-none text-indigo-500">
                Qui, per ascoltarti
              </span>
              <Send size={16} className="mt-1 text-indigo-500" strokeWidth={2.2} />
            </span>

            {/* eslint-disable-next-line @next/next/no-img-element -- ritratto statico */}
            <img
              src="/contatti/support-agent.webp"
              width={900}
              height={1243}
              alt="Un'operatrice del supporto DenQr con cuffie, pronta ad aiutarti"
              fetchPriority="high"
              decoding="async"
              className="relative block w-full"
            />
          </div>
        </div>
      </section>

      {/* ----------------------------- form + canali ----------------------------- */}
      {/* Un pannello solo, diviso in due: a sinistra chi risponde e come
          raggiungerci (fascia verde scuro con la foto), a destra il modulo.
          Prima erano due schede bianche affiancate, senza un punto focale. */}
      <section id="modulo" className="scroll-mt-24 py-6 lg:py-10">
        <div className="container-site">
          <div className="grid overflow-hidden rounded-panel border border-line bg-surface shadow-card lg:grid-cols-[0.85fr_1.15fr]">
            <div className="flex flex-col bg-ink-deep text-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- foto statica, dimensioni note */}
              <img
                src="/contatti/supporto-scrivania.webp"
                width={1200}
                height={900}
                alt="Una persona del supporto DenQr alla scrivania con le cuffie"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <h2 className="text-[17px] font-bold">Altri modi per raggiungerci</h2>
                <p className="mt-1 text-body text-white/75">Rispondiamo entro 24 ore lavorative.</p>
                <ul className="mt-5 space-y-1">
                  {CANALI.map((c) => {
                    const riga = (
                      <span className="flex items-center gap-3.5 rounded-[16px] p-2.5 transition-colors hover:bg-white/[0.06]">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink" aria-hidden>
                          <c.icon size={19} strokeWidth={2.2} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-label font-semibold text-white/70">{c.label}</span>
                          <span className="block truncate text-body-lg font-semibold">{c.value}</span>
                          <span className="block text-label text-white/60">{c.note}</span>
                        </span>
                      </span>
                    );
                    return (
                      <li key={c.label}>
                        {c.href ? (
                          c.href.startsWith('/') ? <Link href={c.href}>{riga}</Link> : <a href={c.href}>{riga}</a>
                        ) : (
                          riga
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Su telefono il modulo viene prima: è l'azione principale. */}
            <div className="order-first p-6 md:p-10 lg:order-last">
              <h2 className="text-[17px] font-bold text-ink">Inviaci un messaggio</h2>
              <p className="mt-1 text-body text-ink-muted">Compila il modulo e ti ricontatteremo al più presto.</p>

              <form className="mt-6 grid gap-5" onSubmit={invia}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input name="nome" label="Nome e cognome" required placeholder="Il tuo nome" autoComplete="name" />
                  <Input name="email" label="Email" type="email" required placeholder="nome@esempio.it" autoComplete="email" />
                </div>

                <fieldset>
                  <legend className="mb-2 text-body font-semibold text-ink">
                    Di cosa si tratta?<span className="ml-0.5 text-red-500" aria-hidden>*</span>
                  </legend>
                  {/* `key`: la voce scelta dal link arriva dopo il montaggio, così i radio ripartono con quella. */}
                  <div key={scelta ?? ''} className="flex flex-wrap gap-2">
                    {RICHIESTE.map((r, i) => (
                      <label
                        key={r}
                        className="flex min-h-11 cursor-pointer items-center rounded-pill border border-ink/20 bg-surface px-4 text-body font-semibold text-ink transition-colors hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-yellow-500 has-[:focus-visible]:ring-offset-2"
                      >
                        <input type="radio" name="oggetto" value={r} required={i === 0} defaultChecked={r === scelta} className="sr-only" />
                        {r}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <Textarea name="messaggio" label="Messaggio" required rows={6} placeholder="Raccontaci come possiamo aiutarti…" />

                {/* Trappola per i bot: invisibile e fuori dal giro dei Tab, una
                    persona non la compila mai. Se arriva piena, scartiamo. */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

                {sent && (
                  <Alert tone="success" title="Messaggio inviato">
                    Grazie! Il nostro team ti risponderà entro 24 ore lavorative.
                  </Alert>
                )}
                {errore && (
                  <Alert tone="error" title="Invio non riuscito">
                    {errore}
                  </Alert>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={invio}
                    className="w-full sm:w-auto"
                    iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
                  >
                    {invio ? 'Invio in corso…' : 'Invia messaggio'}
                  </Button>
                  <p className="text-label text-ink-muted">Usiamo i tuoi dati solo per risponderti.</p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- serve supporto tecnico --------------------------- */}
      <section className="py-10 lg:py-14">
        <div className="container-site">
          <div className="relative overflow-hidden rounded-panel border border-line bg-yellow-100 px-6 py-7 lg:px-10 lg:py-9">
            <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span
                  className="flex size-12 shrink-0 items-center justify-center rounded-card bg-surface text-indigo-500 shadow-card"
                  aria-hidden
                >
                  <Lightbulb size={22} strokeWidth={1.9} />
                </span>
                <div className="max-w-md">
                  <h2 className="text-[17px] font-extrabold text-ink">
                    Hai bisogno di supporto tecnico?
                  </h2>
                  <p className="mt-1.5 text-body leading-relaxed text-ink-muted">
                    Visita il nostro Centro Assistenza per guide, casi d’uso e risposte ai
                    dubbi più comuni.
                  </p>
                </div>
              </div>
              <ButtonLink
                to="/risorse"
                variant="dark"
                size="md"
                className="shrink-0"
                iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
              >
                Vai al Centro Assistenza
              </ButtonLink>
            </div>

            <div
              aria-hidden
              className="pointer-events-none absolute -right-6 -bottom-8 hidden rotate-[8deg] rounded-panel bg-white p-3 shadow-pop lg:block"
            >
              <QrPreview
                payload="https://denqr.com/risorse"
                design={{ ...DEFAULT_DESIGN, frame: 'none' }}
                size={80}
                showBrackets={false}
                className="[&>div]:!w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------ FAQ ------------------------------------ */}
      <section className="bg-canvas py-14 lg:py-18">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge tone="yellow" uppercase>
                FAQ
              </Badge>
              <h2 className="mt-3 text-display-section text-ink">
                Domande frequenti
              </h2>
              <p className="mt-2 max-w-md text-body text-ink-muted">
                Trova subito le risposte alle domande più comuni.
              </p>
            </div>
            <Link
              href="/risorse#faq"
              className="flex items-center gap-1.5 text-body font-bold text-indigo-500 hover:underline"
            >
              Vedi tutte le FAQ
              <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
          </div>

          <div className="mt-8">
            <Accordion items={HOME_FAQ.slice(0, 3)} columns={1} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Pronto a iniziare?"
        description="Crea, personalizza e traccia i tuoi QR Code in pochi secondi."
        cta={{ label: 'Crea il tuo QR Code', to: '/genera' }}
      />
    </>
  );
}
