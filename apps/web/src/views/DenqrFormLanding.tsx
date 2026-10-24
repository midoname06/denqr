'use client';

import {
  AlignLeft,
  ArrowRight,
  AtSign,
  Calendar,
  Check,
  CheckSquare,
  CircleDot,
  Download,
  Hash,
  Inbox,
  ListChecks,
  Phone,
  RefreshCw,
  Smartphone,
  Star,
  Type,
  User,
} from 'lucide-react';
import type { DenqrFormData } from '@qrv/core';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { FormPreview } from '@/components/denqr-form/FormPreview';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { moduloTradotto } from '@/lib/esempiTradotti';

const CREA = '/dashboard/moduli/nuovo';

/** Il modulo d'esempio dell'hero: lo disegna il renderer vero. */
const ESEMPIO: DenqrFormData = {
  title: 'Iscrizione al workshop',
  description: 'Sabato 8 novembre, ore 10. Posti limitati: ti confermiamo via email.',
  fields: [
    { id: 'n', kind: 'nome', label: 'Nome e cognome', required: true },
    { id: 'e', kind: 'email', label: 'Email', required: true },
    { id: 's', kind: 'scelta', label: 'A quale sessione partecipi?', required: true, options: ['Mattina', 'Pomeriggio'] },
    { id: 'v', kind: 'stelle', label: 'Quanto ti interessa il tema?' },
  ],
  submitLabel: 'Iscriviti',
  accent: '#163300',
  bgColor: '#E8EBE6',
};

const PASSI = [
  { titolo: 'Scrivi le domande', testo: 'Nome, email, scelte, date, valutazioni a stelle: aggiungi i campi che ti servono e vedi subito l’anteprima.' },
  { titolo: 'Stampa o condividi il QR', testo: 'Sul banco, sul volantino, sul menu o in un messaggio: chi lo inquadra apre il modulo dal telefono.' },
  { titolo: 'Leggi le risposte', testo: 'Arrivano nella tua dashboard una per una, con data e dispositivo. Le scarichi in CSV quando vuoi.' },
];

const VANTAGGI = [
  { icona: RefreshCw, titolo: 'Modifichi, non ristampi', testo: 'Cambi domande, testi e colori quando vuoi: il QR già stampato apre subito il modulo aggiornato.' },
  { icona: Inbox, titolo: 'Tutte le risposte in un posto', testo: 'Le nuove sono evidenziate finché non le leggi. Nessun foglio da ricopiare a mano.' },
  { icona: Download, titolo: 'Scarica in CSV', testo: 'Una colonna per domanda, si apre in Excel o Fogli Google con gli accenti giusti.' },
  { icona: Smartphone, titolo: 'Nessuna app da installare', testo: 'Chi risponde inquadra e compila dal browser del telefono, in meno di un minuto.' },
];

const USI = [
  'Iscrizioni a eventi, corsi e workshop',
  'Feedback dei clienti al tavolo o alla cassa',
  'Prenotazioni e richieste di preventivo',
  'Sondaggi per dipendenti, soci o studenti',
  'Candidature e contatti in fiera',
];

const CAMPI = [
  { icona: User, nome: 'Nome' },
  { icona: AtSign, nome: 'Email' },
  { icona: Phone, nome: 'Telefono' },
  { icona: Type, nome: 'Testo breve' },
  { icona: AlignLeft, nome: 'Testo lungo' },
  { icona: Hash, nome: 'Numero' },
  { icona: Calendar, nome: 'Data e ora' },
  { icona: CircleDot, nome: 'Scelta singola' },
  { icona: CheckSquare, nome: 'Scelta multipla' },
  { icona: ListChecks, nome: 'Menu a tendina' },
  { icona: Star, nome: 'Valutazione a stelle' },
];

export function DenqrFormLanding() {
  const tr = useT();
  const lingua = useLingua();
  return (
    <>
      {/* ------------------------------------------------------- hero -- */}
      <section className="relative overflow-hidden bg-canvas-soft">
        <div className="container-site grid grid-cols-1 items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pt-12 lg:pb-14">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-semibold tracking-[0.06em] text-yellow-500">
              <Inbox size={14} aria-hidden />{' '}{tr("DENQR FORM")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("Un modulo da compilare.")}{' '}<span className="text-ink-deep">{tr("Basta inquadrare.")}</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("Iscrizioni, sondaggi, prenotazioni e feedback: scrivi le domande, stampa il QR e ricevi le risposte nella tua dashboard.")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to={CREA} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                {tr("Crea il tuo modulo")}
              </ButtonLink>
              <ButtonLink to="#come-funziona" variant="outline" size="lg">
                {tr("Come funziona")}
              </ButtonLink>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
              {['Pronto in pochi minuti', 'Modificabile dopo la stampa', 'Risposte in CSV'].map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-4.5 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto flex w-full max-w-[520px] items-center justify-center gap-4 sm:gap-6">
            <div className="hidden shrink-0 flex-col items-center sm:flex">
              <div className="rounded-[22px] bg-surface p-3 shadow-card ring-1 ring-line">
                <QrPreview payload="https://denqr.com/denqr-form" design={{ ...DEFAULT_DESIGN, foreground: '#0E0F0C' }} size={112} showBrackets={false} />
              </div>
              <svg viewBox="0 0 120 40" className="mt-3 h-8 w-24 text-ink" fill="none" aria-hidden>
                <path d="M4 8c30 26 70 30 104 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 7" />
                <path d="M100 16l10 9-13 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-1 text-label font-semibold text-ink-muted">{tr("Inquadra")}</p>
            </div>
            <div className="w-full max-w-[330px] [mask-image:linear-gradient(to_bottom,#000_84%,transparent_100%)]">
              <FormPreview dati={moduloTradotto(ESEMPIO, tr, lingua)} altezza={480} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------- tre passi -- */}
      <section id="come-funziona" className="scroll-mt-24 py-16 lg:py-24">
        <div className="container-site">
          <h2 className="section-title">{tr("Dal foglio di carta al QR in tre passi")}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-3">
            {PASSI.map((p, i) => (
              <li key={p.titolo} className="border-t-2 border-ink pt-5">
                <span className="font-display-wise text-[44px] leading-none text-ink-deep">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-[20px] leading-tight font-semibold text-ink">{tr(p.titolo)}</h3>
                <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* --------------------------------------------------- vantaggi -- */}
      <section className="pb-16 lg:pb-24">
        <div className="container-site">
          <div className="overflow-hidden rounded-panel bg-ink-deep px-6 py-12 text-white md:px-12 lg:py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <h2 className="font-display-wise text-[40px] leading-[0.92] uppercase lg:text-[56px]">
                  {tr("Niente più fogli.")}{' '}<span className="text-yellow-500">{tr("Solo risposte.")}</span>
                </h2>
                <p className="mt-5 max-w-[42ch] text-body-lg text-white/80">
                  {tr("Il modulo vive dietro il QR: lo aggiorni quando vuoi e le risposte ti aspettano in dashboard.")}
                </p>
                <ButtonLink to={CREA} variant="primary" size="lg" className="mt-8" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                  {tr("Crea il tuo modulo")}
                </ButtonLink>
              </div>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {VANTAGGI.map(({ icona: Icona, titolo, testo }) => (
                  <li key={titolo} className="rounded-[22px] bg-white/[0.07] p-5 ring-1 ring-white/10">
                    <span className="flex size-11 items-center justify-center rounded-pill bg-yellow-500 text-ink">
                      <Icona size={20} strokeWidth={2.3} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-body-lg font-semibold">{tr(titolo)}</h3>
                    <p className="mt-1.5 text-body leading-relaxed text-white/75">{tr(testo)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- dove si usa -- */}
      <section className="bg-canvas-soft py-16 lg:py-24">
        <div className="container-site grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="overflow-hidden rounded-panel">
            {/* eslint-disable-next-line @next/next/no-img-element -- foto statica (Higgsfield) */}
            <img
              src="/denqr-form/evento.webp"
              width={977}
              height={900}
              alt={tr("Una ragazza sorridente inquadra con il telefono un QR Code sul banco di accoglienza di un evento")}
              loading="lazy"
              decoding="async"
              className="block aspect-[977/900] w-full object-cover"
            />
          </Reveal>
          <div>
            <h2 className="text-display-section text-ink">{tr("Dove lo usi")}</h2>
            <ul className="mt-7 space-y-3">
              {USI.map((u) => (
                <li key={u} className="flex items-start gap-3 text-body-lg text-ink">
                  <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {tr(u)}
                </li>
              ))}
            </ul>
            <h3 className="mt-10 text-body-lg font-semibold text-ink">{tr("Le domande che puoi fare")}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {CAMPI.map(({ icona: Icona, nome }) => (
                <li key={nome} className="inline-flex items-center gap-2 rounded-pill bg-surface px-3.5 py-2 text-body font-semibold text-ink ring-1 ring-line">
                  <Icona size={15} strokeWidth={2.2} className="text-ink-deep" aria-hidden />
                  {tr(nome)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- cta -- */}
      <section className="py-16 lg:py-24">
        <div className="container-site">
          <div className="flex flex-col items-start gap-8 rounded-panel bg-yellow-500 px-6 py-12 md:px-12 lg:flex-row lg:items-center lg:justify-between lg:py-14">
            <div>
              <h2 className="font-display-wise text-[40px] leading-[0.92] text-ink uppercase lg:text-[56px]">{tr("Il tuo primo modulo in cinque minuti.")}</h2>
              <p className="mt-4 max-w-[46ch] text-body-lg text-ink">{tr("Lo prepari e lo provi gratis nell’anteprima. Per pubblicarlo e avere il QR serve un piano: Starter include 1 modulo, Pro ne include 5.")}</p>
            </div>
            <ButtonLink to={CREA} variant="dark" size="lg" className="shrink-0" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr("Crea il tuo modulo")}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
