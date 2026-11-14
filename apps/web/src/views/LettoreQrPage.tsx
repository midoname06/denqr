'use client';

import { ArrowRight, Camera, Check, ImageUp, Laptop, ShieldAlert, Smartphone } from 'lucide-react';
import { LettoreQr } from '@/components/qr/LettoreQr';
import { CtaBand, Section } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/Button';
import Link from '@/components/i18n/Link';
import { Reveal } from '@/components/ui/Reveal';
import { useT } from '@/i18n/Traduzioni';
import { FAQ_LETTORE } from '@/content/lettore';

/**
 * /lettore-qr-code: lettore di QR Code online (fotocamera o immagine).
 * Lo strumento sta in alto, subito usabile; sotto, come si legge un QR con
 * iPhone, Android e computer, come riconoscere un QR sospetto e le domande
 * frequenti (anche come dati strutturati: `content/lettore.ts`).
 */


const PASSI = [
  { icona: ImageUp, titolo: 'Da immagine o screenshot', testo: 'Carica, trascina o incolla l’immagine: il QR Code viene trovato e letto in un attimo, anche dentro una foto più grande.' },
  { icona: Camera, titolo: 'Con la fotocamera', testo: 'Consenti l’accesso alla fotocamera e inquadra il codice dentro il riquadro: il contenuto compare appena viene letto.' },
  { icona: Check, titolo: 'Controlla e apri', testo: 'Vedi prima dove porta il link, la rete WiFi o il contatto, poi decidi tu se aprirlo, copiarlo o chiamare.' },
];

const DISPOSITIVI = [
  { icona: Smartphone, titolo: 'iPhone e iPad', testo: 'Apri la Fotocamera e inquadra il QR Code; tocca l’avviso che compare in alto. Se non funziona, attiva “Scansiona codici QR” in Impostazioni › Fotocamera. Puoi anche aggiungere “Scanner codici” al Centro di Controllo.' },
  { icona: Smartphone, titolo: 'Android', testo: 'Apri la Fotocamera o Google Lens e inquadra il codice: tocca il link che compare. Su molti telefoni c’è anche il riquadro “Scansiona QR” nelle impostazioni rapide (scorri dall’alto).' },
  { icona: Laptop, titolo: 'Computer', testo: 'Su PC e Mac usa questa pagina: carica uno screenshot del QR Code con “Da immagine”, oppure scegli “Con la fotocamera” se hai una webcam.' },
];

const SICUREZZA = [
  'Guarda il nome del sito prima di aprirlo: se non c’entra con chi ha esposto il QR Code, non aprirlo.',
  'Diffida dei QR Code incollati sopra altri codici, soprattutto su parcometri, colonnine e cartelli di pagamento.',
  'Non inserire password o dati della carta su una pagina aperta da un QR Code di cui non sei sicuro.',
  'Un link che non inizia con https non è cifrato: il lettore te lo segnala.',
];

export function LettoreQrPage() {
  const tr = useT();
  return (
    <>
      <section className="bg-canvas-soft">
        <div className="container-site grid grid-cols-1 items-start gap-10 pt-10 pb-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:pt-14 lg:pb-16">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-semibold tracking-[0.06em] text-yellow-500">
              <Camera size={14} aria-hidden /> {tr("LETTORE QR GRATIS")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("Lettore QR Code online")}{' '}<span className="text-ink-deep">{tr("da foto o fotocamera")}</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("Scansiona un QR Code dal telefono o dal computer: inquadralo con la fotocamera oppure carica una foto o uno screenshot. Gratis, senza app e senza registrazione.")}
            </p>
            <ul className="mt-7 flex flex-col gap-2.5">
              {['Legge link, WiFi, contatti, email, SMS e posizioni', 'Funziona su iPhone, Android, PC e Mac', 'Le immagini restano sul tuo dispositivo'].map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-4.5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <LettoreQr />
          </Reveal>
        </div>
      </section>

      <Section title="Come scansionare un QR Code online">
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PASSI.map((p, i) => (
            <li key={p.titolo} className="rounded-card bg-surface p-6 ring-1 ring-line">
              <span className="flex size-11 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><p.icona size={20} /></span>
              <h3 className="mt-4 text-body-lg font-bold text-ink">{i + 1}. {tr(p.titolo)}</h3>
              <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Come leggere un QR Code con iPhone, Android e computer" tone="canvas">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {DISPOSITIVI.map((d) => (
            <article key={d.titolo} className="rounded-card bg-surface p-6 ring-1 ring-line">
              <h3 className="flex items-center gap-2 text-body-lg font-bold text-ink"><d.icona size={19} aria-hidden /> {tr(d.titolo)}</h3>
              <p className="mt-2 text-body text-ink-muted">{tr(d.testo)}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="QR Code sicuri: cosa controllare prima di aprire">
        <div className="mx-auto max-w-3xl rounded-card bg-surface p-6 ring-1 ring-line sm:p-8">
          <p className="flex items-start gap-3 text-body text-ink">
            <ShieldAlert size={22} className="mt-0.5 shrink-0 text-ink-deep" aria-hidden />
            {tr("Un QR Code è solo un modo di scrivere un testo o un link: non è pericoloso da leggere, ma può portare a un sito ingannevole. Per questo il lettore ti mostra la destinazione prima di aprirla.")}
          </p>
          <ul className="mt-5 space-y-3">
            {SICUREZZA.map((s) => (
              <li key={s} className="flex items-start gap-2.5 text-body text-ink-muted">
                <span className="mt-1 flex size-4.5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><Check size={11} strokeWidth={3} /></span>
                {tr(s)}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-body text-ink-muted">
            {tr("Il QR Code di WhatsApp Web non si legge con la fotocamera: va inquadrato dall’app WhatsApp.")}{' '}
            <Link href="/risorse/whatsapp-web-qr-code" className="font-semibold text-ink underline underline-offset-2">
              {tr("Ecco come collegare il computer")}
            </Link>
          </p>
        </div>
      </Section>

      <Section title="Domande frequenti sul lettore QR Code" tone="canvas">
        <Accordion items={FAQ_LETTORE.map((f) => ({ question: tr(f.question), answer: tr(f.answer) }))} defaultOpen={0} />
        <div className="mt-8 text-center">
          <ButtonLink to="/genera" variant="outline" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
            {tr("Vuoi crearne uno? Vai al generatore")}
          </ButtonLink>
        </div>
      </Section>

      <CtaBand title="Hai letto un QR Code." accent="Ora crea il tuo." description="Link, WiFi, contatti, menu e WhatsApp: con logo e colori, gratis, in pochi secondi." cta={{ label: 'Crea un QR Code gratis', to: '/genera' }} />
    </>
  );
}
