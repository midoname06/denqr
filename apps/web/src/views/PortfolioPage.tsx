'use client';

import { ArrowRight, Check, Globe, LayoutDashboard, Smartphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PAGE_TEMPLATE_PRESETS, type DenqrPageData } from '@qrv/core';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { PagePreview } from '@/components/denqr-page/PagePreview';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useT } from '@/i18n/Traduzioni';

/*
  Immagini (Higgsfield, nessun testo dentro, schermi con sole forme piatte):
  /portfolio/hero.webp      sviluppatore alla scrivania, fondo salvia, tazza lime
  /portfolio/saas.webp      portatile con un pannello astratto
  /portfolio/app.webp       mano con telefono, interfaccia astratta
  /portfolio/sito.webp      monitor con foto di foglie e una pillola lime
  /portfolio/processo.webp  due persone su bozzetti di schermate e post-it lime
*/

const CONTATTO = '/contatti?richiesta=progetto#modulo';

interface Servizio {
  id: string;
  icona: LucideIcon;
  nome: string;
  titolo: string;
  testo: string;
  punti: string[];
  foto: string;
  alt: string;
}

const SERVIZI: Servizio[] = [
  {
    id: 'saas',
    icona: LayoutDashboard,
    nome: 'SaaS',
    titolo: 'Piattaforme in abbonamento',
    testo: 'Un software online che i tuoi clienti usano ogni giorno e pagano ogni mese. Lo progettiamo, lo costruiamo e lo mettiamo online.',
    punti: ['Registrazione, accesso e team', 'Piani, abbonamenti e pagamenti', 'Pannello di amministrazione', 'Statistiche, email automatiche e API'],
    foto: '/portfolio/saas.webp',
    alt: 'Un portatile su una scrivania con un pannello di grafici sullo schermo',
  },
  {
    id: 'app',
    icona: Smartphone,
    nome: 'App',
    titolo: 'App per telefono',
    testo: 'App per iOS e Android o web app da aggiungere alla schermata Home, pensate prima di tutto per il pollice.',
    punti: ['Prenotazioni, ordini e aree clienti', 'Notifiche e accesso rapido', 'Collegate al tuo gestionale', 'Pubblicazione sugli store'],
    foto: '/portfolio/app.webp',
    alt: 'Una mano che tiene uno smartphone con un’app aperta',
  },
  {
    id: 'siti',
    icona: Globe,
    nome: 'Siti web',
    titolo: 'Siti che si fanno trovare',
    testo: 'Siti aziendali, landing page e negozi online: veloci, chiari su ogni schermo e costruiti per comparire su Google.',
    punti: ['Siti aziendali e landing page', 'E-commerce e cataloghi', 'SEO tecnica e prestazioni', 'Testi e contenuti modificabili da te'],
    foto: '/portfolio/sito.webp',
    alt: 'Un monitor su una scrivania con un sito pieno di foglie verdi',
  },
];

/** Cosa c'è davvero dentro DenQr: il caso studio è il prodotto che hai davanti. */
const DENQR_FATTI = [
  'Generatore di QR statici e dinamici, con più di 20 tipi',
  'DenQr Page: pagine personali con link, contatti e statistiche',
  'Menu digitale per ristoranti, con foto e più lingue',
  'Piani in abbonamento con pagamento online',
  'Statistiche di scansioni e click, paese e dispositivo',
  'Pannello staff, assistenza e API per sviluppatori',
];

const STACK = ['Next.js', 'React', 'TypeScript', 'Node.js', 'Fastify', 'PostgreSQL', 'Prisma', 'Stripe', 'Tailwind CSS'];

const PASSI = [
  { titolo: 'Ci racconti l’idea', testo: 'Una chiamata per capire chi la userà, cosa deve fare e cosa c’è già.' },
  { titolo: 'Proposta chiara', testo: 'Funzioni, tempi e costi scritti nero su bianco, prima di iniziare.' },
  { titolo: 'Design e sviluppo', testo: 'Vedi il prodotto crescere: versioni da provare a ogni tappa.' },
  { titolo: 'Lancio e dopo', testo: 'Lo mettiamo online e restiamo con te per modifiche e nuove funzioni.' },
];

/** La pagina d'esempio del telefono nel caso studio: la disegna il renderer vero di DenQr Page. */
const PAGINA_DENQR: DenqrPageData = {
  template: 'professional',
  ...PAGE_TEMPLATE_PRESETS.professional.aspetto,
  name: 'Studio Giulia',
  role: 'Hair Stylist · Milano',
  bio: 'Tagli moderni, styling e trattamenti professionali.',
  avatar: '/denqr-page/avatar-esempio.webp',
  blocks: [
    { id: '1', kind: 'booking', label: 'Prenota ora', value: 'https://denqr.com' },
    { id: '2', kind: 'whatsapp', label: 'WhatsApp', value: '+39 333 123 4567' },
    { id: '3', kind: 'instagram', label: 'Instagram', value: '@studiogiulia' },
  ],
  socials: { instagram: '@studiogiulia', tiktok: '@studiogiulia', whatsapp: '+39 333 123 4567' },
};

export function PortfolioPage() {
  const tr = useT();
  return (
    <>
      {/* ------------------------------------------------------- hero -- */}
      <section className="relative overflow-hidden bg-canvas-soft">
        <div className="container-site grid grid-cols-1 items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pt-12 lg:pb-14">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-bold tracking-[0.08em] text-yellow-500">
              {tr("SU MISURA")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("SaaS app e siti web.")}{' '}<span className="text-ink-deep">{tr("Fatti come DenQr.")}</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("Lo stesso team che ha costruito DenQr progetta e sviluppa prodotti digitali per altre aziende: dall’idea alla messa online, e anche dopo.")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to={CONTATTO} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                {tr("Parliamo del tuo progetto")}
              </ButtonLink>
              <ButtonLink to="#denqr" variant="outline" size="lg">
                {tr("Guarda il caso DenQr")}
              </ButtonLink>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
              {['Design e codice nello stesso team', 'Proposta chiara prima di iniziare', 'Supporto dopo il lancio'].map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-4.5 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto w-full max-w-[440px] lg:mr-0 lg:max-w-[400px]">
            <div className="overflow-hidden rounded-panel bg-[#b9bdb4]">
              {/* eslint-disable-next-line @next/next/no-img-element -- foto statica */}
              <img
                src="/portfolio/hero.webp"
                width={960}
                height={1200}
                alt={tr("Uno sviluppatore sorridente al lavoro sul portatile")}
                fetchPriority="high"
                decoding="async"
                className="block h-auto w-full"
              />
            </div>
            {/* Le tre cose che facciamo, appoggiate alla foto. */}
            <ul aria-label={tr("Cosa realizziamo")} className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 gap-2 sm:left-auto sm:-left-6 sm:translate-x-0 lg:-left-10">
              {SERVIZI.map(({ id, icona: Icona, nome }) => (
                <li key={id} className="flex items-center gap-1.5 rounded-pill bg-surface py-2 pr-3.5 pl-2 text-body font-bold whitespace-nowrap text-ink shadow-card ring-1 ring-line">
                  <span className="flex size-7 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep">
                    <Icona size={14} strokeWidth={2.4} aria-hidden />
                  </span>
                  {tr(nome)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------- servizi -- */}
      <section className="py-16 lg:py-24">
        <div className="container-site">
          <h2 className="section-title">{tr("Cosa realizziamo")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-body-lg text-ink-muted">
            {tr("Tre tipi di prodotto, un solo modo di lavorare: semplice da usare, veloce, fatto per durare.")}
          </p>

          <ul className="mt-12 space-y-6 lg:mt-16 lg:space-y-8">
            {SERVIZI.map((s, i) => (
              <li key={s.id} id={s.id} className="scroll-mt-24">
                <Reveal className="grid grid-cols-1 overflow-hidden rounded-panel border border-line bg-surface lg:grid-cols-2">
                  <div className={i % 2 === 1 ? 'lg:order-last' : undefined}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- foto statica */}
                    <img src={s.foto} width={1200} height={900} alt={s.alt} loading="lazy" decoding="async" className="block aspect-[4/3] h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-col justify-center p-6 md:p-10 lg:p-14">
                    {/* Etichetta del servizio: pill scura come "SU MISURA" nell'hero, icona su tessera lime. */}
                    <p className="inline-flex items-center gap-2.5 self-start rounded-pill bg-ink py-1.5 pr-5 pl-1.5 text-body-lg font-bold tracking-[0.06em] text-yellow-500 uppercase">
                      <span className="flex size-9 items-center justify-center rounded-pill bg-yellow-500 text-ink">
                        <s.icona size={18} strokeWidth={2.4} aria-hidden />
                      </span>
                      {tr(s.nome)}
                    </p>
                    <h3 className="mt-5 font-display-wise text-[34px] leading-[0.95] text-ink uppercase lg:text-[44px]">{tr(s.titolo)}</h3>
                    <p className="mt-4 max-w-[46ch] text-body-lg text-ink-muted">{tr(s.testo)}</p>
                    <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                      {s.punti.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-body text-ink">
                          <Check size={16} strokeWidth={2.6} className="mt-0.5 shrink-0 text-ink-deep" aria-hidden />
                          {tr(p)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------- caso DenQr -- */}
      <section id="denqr" className="scroll-mt-24 pb-16 lg:pb-24">
        <div className="container-site">
          <div className="overflow-hidden rounded-panel bg-ink-deep text-white">
            <div className="grid grid-cols-1 gap-10 px-6 py-12 md:px-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-6 lg:py-16">
              <div>
                <p className="inline-flex rounded-pill bg-yellow-500 px-3 py-1 text-label font-bold text-ink">{tr("Caso studio")}</p>
                <h2 className="mt-5 font-display-wise text-[40px] leading-[0.92] uppercase lg:text-[56px]">
                  {tr("DenQr.")}{' '}<span className="text-yellow-500">{tr("Un SaaS completo, costruito da noi.")}</span>
                </h2>
                <p className="mt-5 max-w-[46ch] text-body-lg text-white/80">
                  {tr("Il sito che stai guardando è il nostro lavoro più grande: un prodotto in abbonamento con pagamenti, statistiche e un’area di lavoro per ogni cliente.")}
                </p>
                <ul className="mt-7 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  {DENQR_FATTI.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-body text-white/90">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {tr(f)}
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <p className="text-label font-semibold text-white/60">{tr("Tecnologie")}</p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {STACK.map((t) => (
                      <li key={t} className="rounded-pill px-3 py-1.5 text-label font-semibold text-white ring-1 ring-white/25">{tr(t)}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink to="/genera" variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                    {tr("Prova DenQr")}
                  </ButtonLink>
                  <ButtonLink to="/denqr-page" variant="onDark" size="lg">
                    {tr("Vedi DenQr Page")}
                  </ButtonLink>
                </div>
              </div>

              {/* Il prodotto vero, non una foto: QR e pagina disegnati dagli stessi componenti del sito. */}
              <div className="relative mx-auto flex w-full max-w-[460px] items-end justify-center gap-4">
                <div className="mb-10 hidden shrink-0 rounded-[22px] bg-surface p-3 shadow-card sm:block">
                  <QrPreview payload="https://denqr.com/portfolio" design={{ ...DEFAULT_DESIGN, foreground: '#0E0F0C' }} size={120} showBrackets={false} />
                </div>
                <div className="w-full max-w-[300px] [mask-image:linear-gradient(to_bottom,#000_80%,transparent_100%)]">
                  <PagePreview dati={PAGINA_DENQR} altezza={500} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- processo -- */}
      <section className="bg-canvas-soft py-16 lg:py-24">
        <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
          <Reveal className="overflow-hidden rounded-panel">
            {/* eslint-disable-next-line @next/next/no-img-element -- foto statica */}
            <img src="/portfolio/processo.webp" width={1200} height={900} alt={tr("Due persone che disegnano le schermate di un’app su fogli e post-it")} loading="lazy" decoding="async" className="block aspect-[4/3] w-full object-cover" />
          </Reveal>
          <div>
            <h2 className="text-display-section text-ink">{tr("Come lavoriamo")}</h2>
            <ol className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
              {PASSI.map((p, i) => (
                <li key={p.titolo} className="border-t-2 border-ink pt-4">
                  <span className="font-display-wise text-[40px] leading-none text-ink-deep">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-[20px] leading-tight font-bold text-ink">{tr(p.titolo)}</h3>
                  <p className="mt-1.5 text-body text-ink-muted">{tr(p.testo)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ cta -- */}
      <section className="py-16 lg:py-24">
        <div className="container-site">
          <div className="flex flex-col items-start gap-8 rounded-panel bg-yellow-500 px-6 py-12 md:px-12 lg:flex-row lg:items-center lg:justify-between lg:py-14">
            <div>
              <h2 className="font-display-wise text-[40px] leading-[0.92] text-ink uppercase lg:text-[56px]">{tr("Hai un’idea? Raccontacela.")}</h2>
              <p className="mt-4 max-w-[46ch] text-body-lg text-ink">{tr("Scrivici due righe su cosa vuoi costruire: ti rispondiamo entro un giorno lavorativo.")}</p>
            </div>
            <ButtonLink to={CONTATTO} variant="dark" size="lg" className="shrink-0" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr("Parliamo del tuo progetto")}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
