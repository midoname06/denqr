'use client';

import { ArrowRight, BarChart3, Check, FolderOpen, Info, LayoutTemplate, RefreshCw, Scale, UtensilsCrossed, X } from 'lucide-react';
import { CtaBand, Section } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import Link from '@/components/i18n/Link';
import { useT } from '@/i18n/Traduzioni';
import { FAQ_MONKEY, RIGHE_CONFRONTO, VERIFICATO_IL, type Cella } from '@/content/confrontoMonkey';

/**
 * /confronto/qr-code-monkey: in breve, tabella, cosa fa bene l'uno e
 * l'altro, come passare e FAQ. I dati stanno in `content/confrontoMonkey.ts`;
 * i prezzi arrivano dalla pagina server (`PREZZI_SEO`).
 */

const SCEGLI_MONKEY = [
  'Ti serve solo un QR statico, subito, senza creare un account',
  'Il contenuto non cambierà mai (un link fisso, un testo, una rete WiFi)',
  'Non ti interessa sapere quante persone inquadrano il codice',
];

const SCEGLI_DENQR = [
  'Vuoi cambiare link o contenuto anche dopo la stampa',
  'Vuoi vedere le scansioni giorno per giorno, per dispositivo e città',
  'Dietro al QR ti serve una pagina: menu, vCard con foto, PDF, più link',
  'Vuoi ritrovare tutti i codici in una dashboard, con le cartelle',
];

const IN_PIU = [
  { icona: RefreshCw, titolo: 'QR dinamici nello stesso account', testo: 'Cambi la destinazione quando vuoi, senza ristampare. Con l’account gratuito ne provi 3; con Starter e Pro ne hai di più e non scadono.' },
  { icona: BarChart3, titolo: 'Statistiche delle scansioni', testo: 'Quante volte viene inquadrato ogni QR, in quali giorni, da quali dispositivi e città: per capire quale volantino o vetrina funziona.' },
  { icona: UtensilsCrossed, titolo: 'Pagine pronte dietro al QR', testo: 'Menu digitale per ristoranti, vCard con foto e pulsanti, PDF e file, video, più link, App Store e Google Play in un solo codice.' },
  { icona: LayoutTemplate, titolo: 'Moduli, quiz e pagina personale', testo: 'DenQr Form, Quiz, Vote, IdeaLab e DenQr Page: strumenti che partono da un QR Code e raccolgono risposte, voti e idee.' },
  { icona: FolderOpen, titolo: 'Dashboard e cartelle', testo: 'Ogni codice resta nel tuo account: lo ritrovi, lo riscarichi, lo sposti in una cartella o lo modifichi.' },
  { icona: Scale, titolo: 'Statici sempre gratis', testo: 'Il QR statico resta gratis e senza scadenza; paghi solo se ti servono più QR dinamici o le funzioni avanzate, con piani mensili o annuali.' },
];

function Valore({ v }: { v: Cella }) {
  const tr = useT();
  if (v === true) return <Check size={18} strokeWidth={3} className="mx-auto text-green-600" aria-label={tr("Sì")} />;
  if (v === false) return <X size={18} strokeWidth={3} className="mx-auto text-ink-muted" aria-label={tr("No")} />;
  return <span>{tr(v)}</span>;
}

export function ConfrontoMonkeyPage({ prezzi }: { prezzi: { starter: string; pro: string } }) {
  const tr = useT();
  /* Prima la traduzione, poi i prezzi: nei dizionari la frase ha ancora `{starter}` e `{pro}`. */
  const cella = (v: Cella): Cella => (typeof v === 'string' ? tr(v).replace('{starter}', prezzi.starter).replace('{pro}', prezzi.pro) : v);

  return (
    <>
      <section className="bg-canvas-soft">
        <div className="container-site pt-10 pb-14 lg:pt-14 lg:pb-16">
          <Reveal className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-semibold tracking-[0.06em] text-yellow-500">
              <Scale size={14} aria-hidden /> {tr("CONFRONTO")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("QR Code Monkey o DenQr?")}{' '}<span className="text-ink-deep">{tr("Cosa cambia davvero")}</span>
            </h1>
            <p className="mt-6 max-w-[40rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("QRCode Monkey è uno dei generatori di QR Code gratuiti più conosciuti: ottimo per un QR statico al volo. DenQr fa lo stesso e aggiunge QR dinamici, statistiche e pagine pronte dietro al codice, nello stesso account. Qui trovi le differenze, una per una.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/genera" variant="primary" size="lg" iconRight={<ArrowRight size={17} strokeWidth={2.5} />}>{tr("Prova DenQr gratis")}</ButtonLink>
              <a href="#tabella" className="inline-flex h-13 items-center rounded-pill px-6 text-body-lg font-semibold text-ink ring-1 ring-ink hover:bg-surface">{tr("Vai alla tabella")}</a>
            </div>
          </Reveal>
        </div>
      </section>

      <Section title="In breve: quale scegliere">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { titolo: 'Scegli QRCode Monkey se…', voci: SCEGLI_MONKEY, scuro: false },
            { titolo: 'Scegli DenQr se…', voci: SCEGLI_DENQR, scuro: true },
          ].map((c) => (
            <article key={c.titolo} className={c.scuro ? 'rounded-card bg-ink p-6 text-white sm:p-8' : 'rounded-card bg-surface p-6 ring-1 ring-line sm:p-8'}>
              <h3 className={c.scuro ? 'text-body-lg font-bold text-yellow-500' : 'text-body-lg font-bold text-ink'}>{tr(c.titolo)}</h3>
              <ul className="mt-4 space-y-3">
                {c.voci.map((v) => (
                  <li key={v} className={c.scuro ? 'flex items-start gap-2.5 text-body text-white/85' : 'flex items-start gap-2.5 text-body text-ink-muted'}>
                    <span className="mt-1 flex size-4.5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><Check size={11} strokeWidth={3} /></span>
                    {tr(v)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <Section title="QR Code Monkey e DenQr: la tabella di confronto" tone="canvas">
        <div id="tabella" className="scroll-mt-24">
          {/* Telefono: una scheda per riga, le due risposte una sotto l'altra. */}
          <ul className="mx-auto max-w-5xl space-y-3 sm:hidden">
            {RIGHE_CONFRONTO.map((r) => (
              <li key={r.voce} className="rounded-card bg-surface p-4 ring-1 ring-line">
                <p className="text-body font-semibold text-ink">{tr(r.voce)}</p>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
                  <dt className="whitespace-nowrap text-ink-muted">QRCode Monkey</dt>
                  <dd className="text-ink-muted [&>svg]:mx-0"><Valore v={cella(r.monkey)} /></dd>
                  <dt className="whitespace-nowrap font-semibold text-ink">DenQr</dt>
                  <dd className="text-ink [&>svg]:mx-0"><Valore v={cella(r.denqr)} /></dd>
                </dl>
              </li>
            ))}
          </ul>
          <div className="mx-auto hidden max-w-5xl overflow-x-auto rounded-card bg-surface ring-1 ring-line sm:block">
            <table className="w-full text-left text-body">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="p-4 font-semibold text-ink-muted"><span className="sr-only">{tr("Caratteristica")}</span></th>
                  <th scope="col" className="w-[30%] p-4 text-center font-bold text-ink">QRCode Monkey</th>
                  <th scope="col" className="w-[30%] bg-yellow-500/15 p-4 text-center font-bold text-ink">DenQr</th>
                </tr>
              </thead>
              <tbody>
                {RIGHE_CONFRONTO.map((r) => (
                  <tr key={r.voce} className="border-b border-line last:border-0">
                    <th scope="row" className="p-4 font-semibold text-ink">{tr(r.voce)}</th>
                    <td className="p-4 text-center text-ink-muted"><Valore v={cella(r.monkey)} /></td>
                    <td className="bg-yellow-500/10 p-4 text-center text-ink"><Valore v={cella(r.denqr)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mx-auto mt-4 flex max-w-5xl items-start gap-2 text-label text-ink-muted">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
          <span>{tr("Informazioni su QRCode Monkey tratte dal suo sito ufficiale il {data}: possono cambiare. QRCode Monkey è un marchio dei rispettivi titolari; DenQr non è affiliato né collegato.", { data: tr(VERIFICATO_IL) })}</span>
        </p>
      </Section>

      <Section title="Cosa fa bene QR Code Monkey, e dove si ferma">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-2">
          <article className="rounded-card bg-surface p-6 ring-1 ring-line sm:p-8">
            <h3 className="text-body-lg font-bold text-ink">{tr("I punti forti")}</h3>
            <p className="mt-3 text-body text-ink-muted">
              {tr("È gratis e non chiede registrazione: si sceglie il tipo (link, testo, email, telefono, SMS, vCard, posizione, WiFi, evento e altri), si personalizzano colori, sfumature, forme e logo, e si scarica. I PNG arrivano a 2000 pixel e ci sono anche SVG, PDF ed EPS. I codici sono statici: non scadono e non hanno limiti di scansione.")}
            </p>
          </article>
          <article className="rounded-card bg-surface p-6 ring-1 ring-line sm:p-8">
            <h3 className="text-body-lg font-bold text-ink">{tr("I limiti")}</h3>
            <p className="mt-3 text-body text-ink-muted">
              {tr("Essendo statici, i codici non si possono modificare dopo la stampa e non si possono contare le scansioni: per queste funzioni il sito rimanda a un servizio a pagamento separato, come per i tipi PDF, video, App Store e galleria immagini. Il PDF e l’EPS non includono logo e sfumature, e i codici non vengono salvati in un account.")}
            </p>
          </article>
        </div>
      </Section>

      <Section title="Perché scegliere DenQr come alternativa a QR Code Monkey" tone="canvas">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {IN_PIU.map((p) => (
            <article key={p.titolo} className="rounded-card bg-surface p-6 ring-1 ring-line">
              <span className="flex size-11 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><p.icona size={20} /></span>
              <h3 className="mt-4 text-body-lg font-bold text-ink">{tr(p.titolo)}</h3>
              <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="Come passare da QR Code Monkey a DenQr">
        <ol className="mx-auto max-w-3xl space-y-4">
          {[
            { t: 'I QR già stampati restano dove sono', d: 'Sono statici: non dipendono da QRCode Monkey e continuano a funzionare. Non c’è niente da spostare.' },
            { t: 'Crea i codici nuovi su DenQr', d: 'Scegli il tipo, personalizza logo e colori come sei abituato e scarica in PNG o SVG.' },
            { t: 'Scegli il dinamico dove il contenuto può cambiare', d: 'Menu, promozioni, link a campagne, documenti: con il QR dinamico li aggiorni senza ristampare e vedi le scansioni.' },
          ].map((p, i) => (
            <li key={p.t} className="flex gap-4 rounded-card bg-surface p-5 ring-1 ring-line">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-ink text-body-lg font-bold text-yellow-500" aria-hidden>{i + 1}</span>
              <div>
                <h3 className="text-body-lg font-bold text-ink">{tr(p.t)}</h3>
                <p className="mt-1 text-body text-ink-muted">{tr(p.d)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-6 max-w-3xl text-center text-body text-ink-muted">
          {tr("Non sai se ti serve un QR statico o dinamico?")}{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico" className="font-semibold text-ink underline underline-offset-2">{tr("Leggi la guida")}</Link>.
        </p>
      </Section>

      <Section title="Domande frequenti su QR Code Monkey e DenQr" tone="canvas">
        <Accordion items={FAQ_MONKEY.map((f) => ({ question: tr(f.question), answer: tr(f.answer) }))} defaultOpen={0} />
      </Section>

      <CtaBand
        title="Prova DenQr gratis:"
        accent="statici per sempre, 3 dinamici da provare."
        description="Logo, colori e forme come sei abituato, più statistiche e pagine pronte dietro al QR."
        cta={{ label: 'Crea un QR Code', to: '/genera' }}
      />
    </>
  );
}
