'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Facebook,
  Headphones,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Twitter,
  Youtube,
  Zap,
} from 'lucide-react';
import { Hero } from '@/components/site/Hero';
import { HeroArt } from '@/components/site/HeroArt';
import { CtaBand, Section } from '@/components/site/Sections';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { IconTile } from '@/components/ui/IconTile';
import { CONTACT_CHANNELS, HOME_FAQ } from '@/mock/pageContent';
import { sendContactMessage } from '@/services/publicService';
import { friendlyError } from '@/lib/api';

const INFO = [
  { icon: Phone, label: 'Telefono', value: '+39 0123 456 789', note: 'Lun - Ven, 10:00 - 18:00' },
  // La posta vive su denqr.com (Cloudflare Email Routing): il dominio .it è
  // solo un redirect 301 e non ha record MX, quindi lì le email rimbalzano.
  { icon: Mail, label: 'Email', value: 'supporto@denqr.com', note: 'Ti rispondiamo entro 24h' },
  { icon: MapPin, label: 'Indirizzo', value: 'Via dell’Innovazione, 21', note: '20121 Milano, Italia' },
  {
    icon: Clock,
    label: 'Orari di apertura',
    value: 'Lunedì - Venerdì: 10:00 - 18:00',
    note: 'Sabato - Domenica: Chiuso',
  },
];

const SOCIALS = [Facebook, Twitter, Instagram, Youtube];

/** Pagina Contatti — mockup s20. */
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
        cognome: String(dati.get('cognome') ?? ''),
        email: String(dati.get('email') ?? ''),
        telefono: String(dati.get('telefono') ?? '') || undefined,
        oggetto: String(dati.get('oggetto') ?? ''),
        messaggio: String(dati.get('messaggio') ?? ''),
        website: String(dati.get('website') ?? ''),
      });
      setSent(true);
      form.reset();
    } catch (err) {
      setErrore(
        friendlyError(err, 'Non siamo riusciti a inviare il messaggio. Riprova tra poco.'),
      );
    } finally {
      setInvio(false);
    }
  }

  return (
    <>
      <Hero
        eyebrow="Siamo qui per te"
        title="Contattaci"
        titleAccent="siamo pronti ad aiutarti"
        subtitle="Hai domande, richieste o suggerimenti? Il nostro team è a tua disposizione per offrirti assistenza rapida e soluzioni su misura."
        cta={null}
        bullets={[
          { icon: Zap, label: 'Risposta rapida', description: 'Ti rispondiamo nel minor tempo possibile.' },
          { icon: ShieldCheck, label: 'Sicurezza garantita', description: 'I tuoi dati e la tua privacy sono al sicuro.' },
          { icon: Headphones, label: 'Supporto dedicato', description: 'Un team di esperti pronto a supportarti.' },
        ]}
        compact
        visual={
          <div className="relative max-w-[380px]">
            <HeroArt
              name="contatti"
              size="md"
              alt="Assistenza DenQr su laptop e smartphone"
            />
          </div>
        }
      />

      <Section>
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card padding="lg">
            <div className="mb-6 flex items-center gap-3">
              <IconTile icon={Send} color="#3D5DF9" size="lg" />
              <div>
                <h2 className="text-[17px] font-bold text-ink">Inviaci un messaggio</h2>
                <p className="text-[13px] text-ink-muted">
                  Compila il modulo e ti ricontatteremo al più presto.
                </p>
              </div>
            </div>

            <form className="grid gap-4 sm:grid-cols-2" onSubmit={invia}>
              <Input name="nome" label="Nome" required placeholder="Mario" />
              <Input name="cognome" label="Cognome" required placeholder="Rossi" />
              <Input
                name="email"
                label="Email"
                type="email"
                required
                placeholder="nome@esempio.com"
              />
              <Input
                name="telefono"
                label="Telefono"
                type="tel"
                placeholder="+39 333 123 4567"
              />
              <Input
                containerClassName="sm:col-span-2"
                name="oggetto"
                label="Oggetto"
                required
                placeholder="Come possiamo aiutarti?"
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

              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={invio}
                  iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
                >
                  {invio ? 'Invio in corso…' : 'Invia messaggio'}
                </Button>
                <p className="flex items-center gap-1.5 text-[12px] text-ink-subtle">
                  <ShieldCheck size={14} aria-hidden />
                  I tuoi dati sono al sicuro con noi.
                </p>
              </div>
            </form>
          </Card>

          <div>
            <Card padding="lg" className="bg-yellow-100/50">
              <h2 className="mb-5 text-[16px] font-bold text-ink">
                Informazioni di contatto
              </h2>
              <ul className="space-y-5">
                {INFO.map((i) => (
                  <li key={i.label} className="flex gap-3">
                    <IconTile icon={i.icon} color="#0C1B29" size="md" />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-bold text-ink">{i.label}</p>
                      <p className="text-[13px] text-ink">{i.value}</p>
                      <p className="text-[12px] text-ink-muted">{i.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="mt-6">
              <p className="mb-3 text-[13px] font-bold text-ink">Seguici su</p>
              <ul className="flex gap-3">
                {SOCIALS.map((Icon, i) => (
                  <li key={i}>
                    <a
                      href="#"
                      aria-label={['Facebook', 'Twitter', 'Instagram', 'YouTube'][i]}
                      className="flex size-10 items-center justify-center rounded-pill bg-navy-900 text-white transition-colors hover:bg-yellow-500 hover:text-navy-900"
                    >
                      <Icon size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Altri modi per contattarci" tone="canvas">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_CHANNELS.map((c) => (
            <li key={c.title}>
              <Card interactive className="flex h-full flex-col items-center gap-3 text-center">
                <IconTile icon={c.icon} color={c.color} size="lg" />
                <h3 className="text-[14px] font-bold text-ink">{c.title}</h3>
                <p className="text-[12px] leading-relaxed text-ink-muted">
                  {c.description}
                </p>
                <span className="mt-auto flex items-center gap-1 text-[12px] font-semibold text-indigo-500">
                  Apri
                  <ArrowRight size={13} />
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Domande frequenti" subtitle="Trova subito le risposte alle domande più comuni.">
        <ul className="flex flex-wrap justify-center gap-3">
          {HOME_FAQ.slice(0, 4).map((f) => (
            <li key={f.question}>
              <span className="inline-flex rounded-pill border border-line bg-surface px-4 py-2.5 text-[12.5px] text-ink">
                {f.question}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 text-center">
          <ButtonLink to="/risorse" variant="primary" size="md">
            Vai alle FAQ complete
          </ButtonLink>
        </div>
      </Section>

      <CtaBand
        title="Pronto a iniziare?"
        description="Crea, personalizza e traccia i tuoi QR Code in pochi secondi."
        cta={{ label: 'Crea il tuo QR Code', to: '/genera' }}
      />
    </>
  );
}
