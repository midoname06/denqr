'use client';

import { ArrowRight, Check, Gift, Palette, PartyPopper, ScanLine, Store } from 'lucide-react';
import { QrPreview } from '@/components/qr/QrPreview';
import { CtaBand, Section } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import Link from '@/components/i18n/Link';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { percorsoInLingua } from '@/i18n/lingue';
import { ESEMPI_ATTIVITA, ESEMPI_DESIGN, ESEMPI_DIVERTENTI, FAQ_ESEMPI, type EsempioQr } from '@/content/esempiQr';

/**
 * /esempi-qr-code: esempi di QR Code veri, da inquadrare. Tre gruppi
 * (divertenti, per attività, di design), idee d'uso, passi e FAQ. I dati
 * stanno in `content/esempiQr.ts`; i codici li disegna lo stesso renderer
 * del generatore, quindi si leggono davvero.
 */

const IDEE = [
  'Caccia al tesoro per compleanni, con un indizio in ogni QR',
  'Escape room in casa o in classe, con i codici come lucchetti',
  'Matrimoni: il QR sul tavolo con il video degli sposi o la lista nozze',
  'Biglietti d’auguri con un messaggio vocale o un video',
  'Etichette dei barattoli fatti in casa con la ricetta',
  'Lezioni e musei: la curiosità o la soluzione dietro al codice',
];

const PASSI = [
  { titolo: 'Scegli il tipo', testo: 'Testo per un messaggio, Sito web per un link, WiFi, Evento, vCard o uno degli altri tipi.' },
  { titolo: 'Scrivi il contenuto', testo: 'Il messaggio, il link o i dati: l’anteprima del QR si aggiorna mentre scrivi.' },
  { titolo: 'Personalizza e scarica', testo: 'Colori, forme, logo e cornice; poi scarichi in PNG o SVG e lo provi con il telefono.' },
];

/* Il contenuto del QR nella lingua della pagina: i testi passano dal
   dizionario, le pagine di denqr.com prendono il prefisso della lingua. */
function contenutoInLingua(contenuto: string, tr: (s: string) => string, lingua: Parameters<typeof percorsoInLingua>[1]) {
  const sito = 'https://denqr.com';
  if (contenuto.startsWith(`${sito}/`)) return sito + percorsoInLingua(contenuto.slice(sito.length), lingua);
  return tr(contenuto);
}

function Esempio({ e, id }: { e: EsempioQr; id: string }) {
  const tr = useT();
  const lingua = useLingua();
  return (
    <article className="flex flex-col rounded-card bg-surface p-5 ring-1 ring-line">
      <div className="flex justify-center rounded-input bg-canvas-soft p-4">
        <QrPreview payload={contenutoInLingua(e.contenuto, tr, lingua)} design={{ ...DEFAULT_DESIGN, ...e.design }} size={168} showBrackets={false} />
      </div>
      <h3 className="mt-4 text-body-lg font-bold text-ink">{tr(e.titolo)}</h3>
      <p className="mt-1.5 flex-1 text-body text-ink-muted">{tr(e.testo)}</p>
      <p className="mt-3 flex items-start gap-2 text-label text-ink-muted">
        <ScanLine size={15} className="mt-0.5 shrink-0" aria-hidden />
        <span><span className="font-semibold text-ink">{tr("Inquadralo:")}</span> {tr(e.apre)}</span>
      </p>
      <Link href={e.tipo.to} className="mt-4 inline-flex items-center gap-1.5 text-body font-semibold text-ink underline underline-offset-4" aria-describedby={id}>
        {tr(e.tipo.label)} <ArrowRight size={15} aria-hidden />
      </Link>
      <span id={id} className="sr-only">{tr(e.titolo)}</span>
    </article>
  );
}

export function EsempiQrPage() {
  const tr = useT();
  return (
    <>
      <section className="bg-canvas-soft">
        <div className="container-site pt-10 pb-14 lg:pt-14 lg:pb-16">
          <Reveal className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-semibold tracking-[0.06em] text-yellow-500">
              <ScanLine size={14} aria-hidden /> {tr("ESEMPI DA INQUADRARE")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("Esempi di QR Code")}{' '}<span className="text-ink-deep">{tr("e QR Code divertenti")}</span>
            </h1>
            <p className="mt-6 max-w-[40rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("Tutti gli esempi di questa pagina sono QR Code veri: inquadrali con il telefono per vedere cosa succede, poi crea il tuo uguale con un clic. Gratis.")}
            </p>
            <nav aria-label={tr("Sezioni della pagina")} className="mt-8 flex flex-wrap gap-2.5">
              {[
                { href: '#divertenti', label: 'QR divertenti', icona: PartyPopper },
                { href: '#attivita', label: 'Per attività', icona: Store },
                { href: '#design', label: 'Idee di design', icona: Palette },
              ].map((l) => (
                <a key={l.href} href={l.href} className="inline-flex h-11 items-center gap-2 rounded-pill bg-surface px-5 text-body font-semibold text-ink ring-1 ring-line hover:ring-ink">
                  <l.icona size={16} aria-hidden /> {tr(l.label)}
                </a>
              ))}
            </nav>
          </Reveal>
        </div>
      </section>

      <div id="divertenti" className="scroll-mt-20">
        <Section title="QR Code divertenti" subtitle="Messaggi, indizi e sorprese: con un QR di testo non serve nemmeno internet per leggerli.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ESEMPI_DIVERTENTI.map((e, i) => <Esempio key={e.titolo} e={e} id={`div-${i}`} />)}
          </div>
        </Section>
      </div>

      <div id="attivita" className="scroll-mt-20">
        <Section title="Esempi di QR Code per attività" subtitle="I più usati da negozi, ristoranti, studi e strutture ricettive." tone="canvas">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ESEMPI_ATTIVITA.map((e, i) => <Esempio key={e.titolo} e={e} id={`att-${i}`} />)}
          </div>
        </Section>
      </div>

      <div id="design" className="scroll-mt-20">
        <Section title="Esempi di design: lo stesso QR, sei stili" subtitle="Tutti aprono denqr.com: cambia solo l’aspetto. Così vedi cosa puoi fare con colori, forme e cornici.">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {ESEMPI_DESIGN.map((d) => (
              <article key={d.titolo} className="rounded-card bg-surface p-4 ring-1 ring-line sm:p-5">
                <div className="flex justify-center rounded-input bg-canvas-soft p-3">
                  <QrPreview payload="https://denqr.com" design={{ ...DEFAULT_DESIGN, ...d.design, ...(d.design.frameText ? { frameText: tr(d.design.frameText) } : {}) }} size={148} showBrackets={false} />
                </div>
                <h3 className="mt-3 text-body font-bold text-ink sm:text-body-lg">{tr(d.titolo)}</h3>
                <p className="mt-1 text-label text-ink-muted sm:text-body">{tr(d.testo)}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 text-center">
            <ButtonLink to="/genera/sito-web" variant="outline" size="lg" iconLeft={<Palette size={17} />}>{tr("Personalizza il tuo QR Code")}</ButtonLink>
          </div>
        </Section>
      </div>

      <Section title="Idee per usare i QR Code in modo divertente" tone="canvas">
        <ul className="mx-auto grid max-w-4xl grid-cols-1 gap-3 md:grid-cols-2">
          {IDEE.map((idea) => (
            <li key={idea} className="flex items-start gap-2.5 rounded-card bg-surface p-4 text-body text-ink-muted ring-1 ring-line">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><Gift size={12} /></span>
              {tr(idea)}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Come creare un QR Code come questi">
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PASSI.map((p, i) => (
            <li key={p.titolo} className="rounded-card bg-surface p-6 ring-1 ring-line">
              <span className="flex size-11 items-center justify-center rounded-pill bg-ink text-body-lg font-bold text-yellow-500" aria-hidden>{i + 1}</span>
              <h3 className="mt-4 text-body-lg font-bold text-ink">{tr(p.titolo)}</h3>
              <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-6 flex max-w-2xl items-start justify-center gap-2 text-center text-body text-ink-muted">
          <Check size={18} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            {tr("Prima di stampare, controlla il QR con il telefono o con il")}{' '}
            <Link href="/lettore-qr-code" className="font-semibold text-ink underline underline-offset-2">{tr("lettore QR Code online")}</Link>.
          </span>
        </p>
      </Section>

      <Section title="Domande frequenti sugli esempi di QR Code" tone="canvas">
        <Accordion items={FAQ_ESEMPI.map((f) => ({ question: tr(f.question), answer: tr(f.answer) }))} defaultOpen={0} />
      </Section>

      <CtaBand
        title="Ti è venuta un’idea?"
        accent="Crea il tuo QR Code."
        description="Testo, link, WiFi, eventi e contatti: personalizzalo con colori e forme e scaricalo gratis."
        cta={{ label: 'Crea un QR Code', to: '/genera' }}
      />
    </>
  );
}
