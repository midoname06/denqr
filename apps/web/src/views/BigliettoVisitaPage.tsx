'use client';

import { ArrowRight, Check, Contact, IdCard, LayoutTemplate, Mail, MapPin, Presentation, Printer, RefreshCw, Smartphone, Store, X } from 'lucide-react';
import { CreaBiglietto } from '@/components/qr/CreaBiglietto';
import { CtaBand, Section } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import Link from '@/components/i18n/Link';
import { useT } from '@/i18n/Traduzioni';
import { FAQ_BIGLIETTO } from '@/content/bigliettoVisita';

/**
 * /biglietto-da-visita-digitale: creatore di biglietti da visita con QR Code
 * vCard, subito usabile in alto. Sotto: le tre forme di biglietto digitale
 * che offre DenQr (stampato, vCard dinamica, DenQr Page), i passi, il
 * confronto statico/dinamico, i consigli di stampa e le domande frequenti
 * (anche come dati strutturati: `content/bigliettoVisita.ts`).
 */

const FORME = [
  {
    icona: Printer,
    titolo: 'Biglietto stampato con QR Code',
    testo: 'Il cartoncino da 85 × 55 mm che conosci, con in più un QR Code: chi lo inquadra salva nome, telefono ed email in rubrica senza ricopiarli. Lo crei qui sopra.',
    link: { label: 'Crealo qui sopra', to: '#crea' },
  },
  {
    icona: IdCard,
    titolo: 'vCard dinamica',
    testo: 'Il QR apre una scheda con foto, pulsanti per chiamare, scrivere e salvare il contatto. La aggiorni quando vuoi, anche dopo la stampa, e vedi quante persone l’hanno aperta.',
    link: { label: 'Crea la vCard', to: '/genera/vcard' },
  },
  {
    icona: LayoutTemplate,
    titolo: 'Pagina personale con tutti i link',
    testo: 'Con DenQr Page il QR porta a una pagina con prenotazioni, WhatsApp, social e portfolio. Pensata per chi lavora con il pubblico: parrucchieri, fotografi, consulenti, negozi.',
    link: { label: 'Scopri DenQr Page', to: '/denqr-page' },
  },
];

const PASSI = [
  { titolo: 'Scrivi i tuoi dati', testo: 'Nome, cognome, ruolo e i contatti che vuoi dare. Solo nome e cognome sono obbligatori.' },
  { titolo: 'Scegli modello e colore', testo: 'Quattro modelli pronti, il colore del tuo marchio e, se vuoi, il logo. L’anteprima cambia mentre scrivi.' },
  { titolo: 'Scarica e stampa', testo: 'Fronte e retro in PNG a 300 dpi, con l’abbondanza per la tipografia. Prova il QR con il telefono e ordina.' },
];

const CONFRONTO: { voce: string; statico: string | boolean; dinamico: string | boolean }[] = [
  { voce: 'Cosa apre il QR', statico: 'La scheda contatto del telefono', dinamico: 'Una pagina con foto e pulsanti' },
  { voce: 'Salva il contatto in rubrica', statico: true, dinamico: true },
  { voce: 'Funziona senza internet', statico: true, dinamico: false },
  { voce: 'Modifichi i dati dopo la stampa', statico: false, dinamico: true },
  { voce: 'Foto, social e pulsanti', statico: false, dinamico: true },
  { voce: 'Statistiche delle scansioni', statico: false, dinamico: true },
  { voce: 'Costo', statico: 'Gratis', dinamico: 'Con un account DenQr' },
];

const CONSIGLI = [
  'Il formato standard in Italia e in Europa è 85 × 55 mm: è quello dei modelli di questa pagina.',
  'Lascia il QR Code di almeno 2 cm di lato e scuro su fondo chiaro: si legge anche con poca luce.',
  'Chiedi 3 mm di abbondanza e tieni testi e QR ad almeno 4 mm dal taglio.',
  'Pochi dati e ben leggibili: nome, ruolo e due o tre contatti bastano. Il resto lo porta il QR.',
  'Una carta opaca da 300-400 g evita i riflessi che disturbano la fotocamera.',
  'Prima di ordinare, inquadra il QR dal file stampato su carta normale: deve aprirsi la scheda del contatto.',
];

const USI = [
  { icona: Presentation, titolo: 'Fiere ed eventi', testo: 'Chi passa allo stand inquadra il QR e ti ha già in rubrica, anche se il biglietto finisce in un cassetto.' },
  { icona: Mail, titolo: 'Firma email e preventivi', testo: 'Metti l’immagine del QR nella firma o in fondo ai PDF: i clienti salvano il contatto senza copiarlo.' },
  { icona: Store, titolo: 'Bancone e vetrina', testo: 'Un cartellino con il QR accanto alla cassa vale più di una pila di biglietti che si esaurisce.' },
  { icona: Smartphone, titolo: 'Sul telefono', testo: 'Salva il retro come immagine: lo mostri dallo schermo quando qualcuno ti chiede il numero.' },
];

function Valore({ v }: { v: string | boolean }) {
  const tr = useT();
  if (v === true) return <Check size={18} strokeWidth={3} className="mx-auto text-green-600" aria-label={tr("Sì")} />;
  if (v === false) return <X size={18} strokeWidth={3} className="mx-auto text-ink-muted" aria-label={tr("No")} />;
  return <span>{tr(v)}</span>;
}

export function BigliettoVisitaPage() {
  const tr = useT();
  return (
    <>
      <section className="bg-canvas-soft">
        <div className="container-site pt-10 pb-14 lg:pt-14 lg:pb-16">
          <Reveal className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-semibold tracking-[0.06em] text-yellow-500">
              <Contact size={14} aria-hidden /> {tr("BIGLIETTI DA VISITA ONLINE")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("Biglietto da visita digitale")}{' '}<span className="text-ink-deep">{tr("con QR Code, gratis")}</span>
            </h1>
            <p className="mt-6 max-w-[40rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("Crea online il tuo biglietto da visita: scegli il modello, scrivi i contatti e scarica fronte e retro pronti per la tipografia. Chi inquadra il QR Code ti salva in rubrica con un tocco.")}
            </p>
            <ul className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6">
              {['Quattro modelli e il tuo colore', 'Formato 85 × 55 mm a 300 dpi', 'QR Code vCard che non scade'].map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-4.5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="mt-10">
            <CreaBiglietto />
          </Reveal>
        </div>
      </section>

      <Section title="Cos’è un biglietto da visita digitale" subtitle="È un biglietto che passa i tuoi contatti al telefono di chi lo riceve, senza doverli ricopiare. Con DenQr ne hai tre forme, da usare da sole o insieme.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FORME.map((f) => (
            <article key={f.titolo} className="flex flex-col rounded-card bg-surface p-6 ring-1 ring-line">
              <span className="flex size-11 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><f.icona size={20} /></span>
              <h3 className="mt-4 text-body-lg font-bold text-ink">{tr(f.titolo)}</h3>
              <p className="mt-2 flex-1 text-body text-ink-muted">{tr(f.testo)}</p>
              {f.link.to.startsWith('#') ? (
                <a href={f.link.to} className="mt-4 inline-flex items-center gap-1.5 text-body font-semibold text-ink underline underline-offset-4">{tr(f.link.label)} <ArrowRight size={15} aria-hidden /></a>
              ) : (
                <Link href={f.link.to} className="mt-4 inline-flex items-center gap-1.5 text-body font-semibold text-ink underline underline-offset-4">{tr(f.link.label)} <ArrowRight size={15} aria-hidden /></Link>
              )}
            </article>
          ))}
        </div>
      </Section>

      <Section title="Come creare un biglietto da visita online" tone="canvas">
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PASSI.map((p, i) => (
            <li key={p.titolo} className="rounded-card bg-surface p-6 ring-1 ring-line">
              <span className="flex size-11 items-center justify-center rounded-pill bg-ink text-body-lg font-bold text-yellow-500" aria-hidden>{i + 1}</span>
              <h3 className="mt-4 text-body-lg font-bold text-ink">{tr(p.titolo)}</h3>
              <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="QR Code statico o vCard dinamica?" subtitle="Il biglietto di questa pagina usa un QR statico: gratis e per sempre. Se i tuoi dati cambiano spesso, conviene la vCard dinamica.">
        <div className="mx-auto max-w-3xl overflow-x-auto rounded-card bg-surface ring-1 ring-line">
          <table className="w-full min-w-[30rem] text-left text-body">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="p-4 font-semibold text-ink-muted"><span className="sr-only">{tr("Caratteristica")}</span></th>
                <th scope="col" className="p-4 text-center font-bold text-ink">{tr("QR statico")}</th>
                <th scope="col" className="p-4 text-center font-bold text-ink">{tr("vCard dinamica")}</th>
              </tr>
            </thead>
            <tbody>
              {CONFRONTO.map((r) => (
                <tr key={r.voce} className="border-b border-line last:border-0">
                  <th scope="row" className="p-4 font-semibold text-ink">{tr(r.voce)}</th>
                  <td className="p-4 text-center text-ink-muted"><Valore v={r.statico} /></td>
                  <td className="p-4 text-center text-ink-muted"><Valore v={r.dinamico} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/genera/vcard" variant="outline" size="md" iconLeft={<RefreshCw size={16} />}>{tr("Crea una vCard dinamica")}</ButtonLink>
          <ButtonLink to="/prezzi" variant="ghost" size="md">{tr("Vedi i piani")}</ButtonLink>
        </div>
      </Section>

      <Section title="Consigli per stampare biglietti da visita che funzionano" tone="canvas">
        <ul className="mx-auto grid max-w-4xl grid-cols-1 gap-3 md:grid-cols-2">
          {CONSIGLI.map((c) => (
            <li key={c} className="flex items-start gap-2.5 rounded-card bg-surface p-4 text-body text-ink-muted ring-1 ring-line">
              <span className="mt-1 flex size-4.5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden><Check size={11} strokeWidth={3} /></span>
              {tr(c)}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Dove usare il biglietto da visita digitale">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USI.map((u) => (
            <article key={u.titolo} className="rounded-card bg-surface p-6 ring-1 ring-line">
              <h3 className="flex items-center gap-2 text-body-lg font-bold text-ink"><u.icona size={19} aria-hidden /> {tr(u.titolo)}</h3>
              <p className="mt-2 text-body text-ink-muted">{tr(u.testo)}</p>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-8 flex max-w-2xl items-start justify-center gap-2 text-center text-body text-ink-muted">
          <MapPin size={18} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            {tr("Hai ricevuto un biglietto con un QR Code e sei al computer?")}{' '}
            <Link href="/lettore-qr-code" className="font-semibold text-ink underline underline-offset-2">{tr("Leggilo con il lettore QR Code online")}</Link>.
          </span>
        </p>
      </Section>

      <Section title="Domande frequenti sui biglietti da visita digitali" tone="canvas">
        <Accordion items={FAQ_BIGLIETTO.map((f) => ({ question: tr(f.question), answer: tr(f.answer) }))} defaultOpen={0} />
      </Section>

      <CtaBand
        title="Il tuo biglietto da visita digitale"
        accent="è pronto in un minuto."
        description="Modello, colore, logo e QR Code vCard: crealo gratis e scarica fronte e retro per la tipografia."
        cta={{ label: 'Crea il biglietto', to: '/biglietto-da-visita-digitale#crea' }}
      />
    </>
  );
}
