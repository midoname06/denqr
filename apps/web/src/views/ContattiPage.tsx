'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Headphones,
  Lightbulb,
  Mail,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CtaBand } from '@/components/site/Sections';
import { Card } from '@/components/ui/Card';
import { Input, Textarea, Select } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { IconTile } from '@/components/ui/IconTile';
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
    icon: Phone,
    color: TILE,
    label: 'Telefono',
    value: '+39 0123 456 789',
    note: 'Lun - Ven, 10:00 - 18:00',
    href: 'tel:+390123456789',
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
    label: 'Orari di apertura',
    value: 'Lun - Ven: 10:00 - 18:00',
    note: 'Sab - Dom: chiuso',
  },
];

/** Pagina Contatti. */
export function ContattiPage() {
  const [sent, setSent] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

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
      <section className="relative overflow-hidden bg-surface">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-32 right-[10%] size-[480px] rounded-full bg-indigo-500/8 blur-3xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-36 left-[-8%] size-[420px] rounded-full bg-yellow-500/12 blur-3xl"
        />

        <div className="container-site relative grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-16">
          <div>
            <Badge tone="yellow" uppercase>
              Contattaci
            </Badge>

            <h1 className="mt-5 text-[32px] leading-[1.1] font-black tracking-[-0.02em] text-ink sm:text-[40px] lg:text-[46px]">
              Siamo qui per <span className="text-yellow-600">aiutarti</span>
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-muted">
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
                    <span className="block text-[13px] font-bold text-ink">{b.label}</span>
                    <span className="block text-[12px] text-ink-muted">{b.hint}</span>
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
              <span className="text-[12px] leading-snug font-semibold text-ink">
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
      <section className="py-4 lg:py-8">
        <div className="container-site grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card padding="lg">
            <div className="mb-6 flex items-center gap-3">
              <IconTile icon={Send} color={TILE} size="lg" />
              <div>
                <h2 className="text-[17px] font-bold text-ink">Inviaci un messaggio</h2>
                <p className="text-[13px] text-ink-muted">
                  Compila il modulo e ti ricontatteremo al più presto.
                </p>
              </div>
            </div>

            <form className="grid gap-4 sm:grid-cols-2" onSubmit={invia}>
              <Input
                containerClassName="sm:col-span-2"
                name="nome"
                label="Nome e cognome"
                required
                placeholder="Il tuo nome"
              />
              <Input name="email" label="Email" type="email" required placeholder="la tua email" />
              <Select
                name="oggetto"
                label="Tipo di richiesta"
                required
                placeholder="Seleziona un'opzione"
                options={[
                  { value: 'Supporto tecnico', label: 'Supporto tecnico' },
                  { value: 'Informazioni commerciali', label: 'Informazioni commerciali' },
                  { value: 'Fatturazione', label: 'Fatturazione' },
                  { value: 'Altro', label: 'Altro' },
                ]}
              />
              <Textarea
                containerClassName="sm:col-span-2"
                name="messaggio"
                label="Messaggio"
                required
                rows={6}
                placeholder="Scrivi qui il tuo messaggio…"
              />

              {/* Trappola per i bot: invisibile e fuori dal giro dei Tab, una
                  persona non la compila mai. Se arriva piena, scartiamo. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                className="hidden"
              />

              {sent && (
                <Alert tone="success" title="Messaggio inviato" className="sm:col-span-2">
                  Grazie! Il nostro team ti risponderà entro 24 ore lavorative.
                </Alert>
              )}
              {errore && (
                <Alert tone="error" title="Invio non riuscito" className="sm:col-span-2">
                  {errore}
                </Alert>
              )}

              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={invio}
                  iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
                >
                  {invio ? 'Invio in corso…' : 'Invia messaggio'}
                </Button>
              </div>
            </form>
          </Card>

          <Card padding="lg">
            <div className="mb-5 flex items-center gap-3">
              <IconTile icon={Headphones} color={TILE} size="lg" />
              <h2 className="text-[16px] font-bold text-ink">Altre modalità di contatto</h2>
            </div>
            <ul className="space-y-1">
              {CANALI.map((c) => {
                const row = (
                  <span className="flex items-center gap-3.5 rounded-input px-2.5 py-3 transition-colors hover:bg-canvas">
                    <IconTile icon={c.icon} color={c.color} size="md" />
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-bold text-ink">{c.label}</span>
                      <span className="block truncate text-[13px] text-ink">{c.value}</span>
                      <span className="block text-[11.5px] text-ink-muted">{c.note}</span>
                    </span>
                  </span>
                );
                return (
                  <li key={c.label}>
                    {c.href ? (
                      c.href.startsWith('/') ? (
                        <Link href={c.href}>{row}</Link>
                      ) : (
                        <a href={c.href}>{row}</a>
                      )
                    ) : (
                      row
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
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
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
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
              <h2 className="mt-3 text-[24px] leading-tight font-extrabold text-ink lg:text-[30px]">
                Domande frequenti
              </h2>
              <p className="mt-2 max-w-md text-[13.5px] text-ink-muted">
                Trova subito le risposte alle domande più comuni.
              </p>
            </div>
            <Link
              href="/risorse#faq"
              className="flex items-center gap-1.5 text-[13.5px] font-bold text-indigo-500 hover:underline"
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
