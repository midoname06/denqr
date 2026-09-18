'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  Grid2x2,
  MoreHorizontal,
  Palette,
  Play,
  Plus,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { Reveal } from '@/components/ui/Reveal';
import { LogoMark } from '@/components/site/Logo';
import { QrPreview } from '@/components/qr/QrPreview';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { QR_TYPES_ATTIVI, QR_TYPES_BY_SLUG } from '@/mock/qrTypes';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D, TOP_COUNTRIES } from '@/mock/analytics';
import {
  HOME_ALL_TYPES,
  HOME_ALL_TYPES_GRID,
  HOME_ANALYTICS,
  HOME_CLIENT_LOGOS,
  HOME_FEATURES,
  HOME_FINAL_CTA,
  HOME_QR_MENU,
  HOME_SOLUTIONS,
  HOME_STATS,
  HOME_STEPS,
  HOME_STEPS_SUBTITLE,
  HOME_STEPS_TITLE,
} from '@/content/home';
import { DEFAULT_DESIGN } from '@/types/qr';
import { formatDelta, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

/* =========================================================================
   SEZIONI DELLA HOME
   Solo la home le usa: le sezioni condivise con le altre pagine restano in
   `components/site/Sections.tsx` e non sono state toccate.
   ========================================================================= */

/** Etichetta piccola sopra un titolo di sezione (il "badge" dei mockup). */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-canvas px-3 py-1.5 text-[11.5px] font-bold tracking-[0.07em] text-yellow-600 uppercase">
      <span className="size-1.5 rounded-pill bg-yellow-500" aria-hidden />
      {children}
    </p>
  );
}

/* ----------------------------------------------- Menu rapido dei tipi -- */

/**
 * Scorciatoie ai tipi di QR più richiesti, nella card che scavalca il bordo
 * dell'hero. Icona, colore e rotta arrivano dal registro dei tipi: uno slug
 * ritirato sparisce da solo invece di portare a una pagina 404.
 */
export function QrTypeMenu() {
  const voci = HOME_QR_MENU.map((v) => {
    const tipo = QR_TYPES_BY_SLUG.get(v.slug);
    return tipo ? { tipo, label: v.label ?? tipo.name } : null;
  }).filter((v): v is { tipo: NonNullable<typeof v>['tipo']; label: string } => v !== null);

  return (
    <div className="container-site relative z-10 -mt-6 lg:-mt-10">
      <Card padding="sm" radius="panel" className="relative shadow-raised">
        {/* Sfumatura sul bordo destro: segnala che ci sono altre voci fuori
            schermo. Prima non c'era alcun indizio di scroll e su mobile
            "Musica" restava tagliata a metà etichetta al bordo — trovato con
            `/impeccable critique`. Innocua quando la riga non scorre (il
            bordo del Card è già bianco, la sfumatura sparisce nel nulla). */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-1.5 right-1.5 z-10 w-10 rounded-r-input bg-gradient-to-l from-surface to-transparent"
        />
        <ul className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {voci.map(({ tipo, label }) => (
            <li key={tipo.id} className="min-w-[104px] flex-1">
              <Link
                href={`/genera/${tipo.slug}`}
                className="flex h-[86px] flex-col items-center justify-center gap-2 rounded-input px-2 text-center transition-colors hover:bg-canvas"
              >
                <span
                  className="flex size-9 items-center justify-center rounded-input"
                  style={{ backgroundColor: `${tipo.color}1F` }}
                  aria-hidden
                >
                  <tipo.icon size={18} strokeWidth={1.9} color={tipo.color} />
                </span>
                <span className="text-[11.5px] leading-tight font-semibold text-ink">
                  {label}
                </span>
              </Link>
            </li>
          ))}

          <li className="min-w-[104px] flex-1">
            <Link
              href="/genera"
              className="flex h-[86px] flex-col items-center justify-center gap-2 rounded-input px-2 text-center transition-colors hover:bg-canvas"
            >
              <span
                className="flex size-9 items-center justify-center rounded-input bg-navy-900/8"
                aria-hidden
              >
                <Plus size={18} strokeWidth={2.2} className="text-ink" />
              </span>
              <span className="text-[11.5px] leading-tight font-semibold text-ink">
                E molto altro
              </span>
            </Link>
          </li>
        </ul>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------- Statistiche -- */

/**
 * Fascia numeri, in un unico pannello bianco appoggiato sulla pagina invece
 * che una riga di testo nuda: ogni voce ha la sua icon-tile, come le card
 * tipo QR del resto del sito.
 *
 * Sono fatti sul prodotto — quanti tipi esistono davvero, quali formati si
 * scaricano — non metriche di business: non abbiamo dati reali su clienti o
 * scansioni e scriverli sarebbe inventarli.
 */
export function StatsBand() {
  return (
    <section className="py-10 lg:py-14">
      <Reveal
        as="div"
        className="container-site rounded-panel border border-line bg-surface p-6 shadow-raised lg:p-8"
      >
        <ul className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4 lg:gap-x-8">
          {HOME_STATS.map((s) => {
            const value = s.value ?? String(QR_TYPES_ATTIVI.length);
            return (
              <li key={s.label} className="flex items-center gap-3.5">
                <span
                  className="flex size-12 shrink-0 items-center justify-center rounded-card bg-yellow-100 text-yellow-600"
                  aria-hidden
                >
                  <s.icon size={22} strokeWidth={1.9} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[22px] leading-tight font-black tracking-[-0.02em] text-ink lg:text-[26px]">
                    {value}
                  </span>
                  <span className="block text-[12.5px] leading-tight font-bold text-ink">
                    {s.label}
                  </span>
                  <span className="block text-[11.5px] text-ink-muted">{s.hint}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

/* ----------------------------------------------------- Prova sociale -- */

/**
 * Loghi clienti. Si mostra da sé solo quando `HOME_CLIENT_LOGOS` contiene
 * loghi veri: finché è vuoto la sezione non esiste, invece di riempirla di
 * marchi che non sono nostri clienti.
 */
export function SocialProof() {
  if (HOME_CLIENT_LOGOS.length === 0) return null;

  return (
    <section className="py-12">
      <div className="container-site">
        <p className="text-center text-[12px] font-bold tracking-[0.08em] text-ink-subtle uppercase">
          Scelto da aziende e professionisti
        </p>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {HOME_CLIENT_LOGOS.map((logo) => (
            <li key={logo.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- logo statico */}
              <img
                src={logo.src}
                alt={logo.name}
                loading="lazy"
                className="h-7 w-auto opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- Soluzioni -- */

/*
  HIGGSFIELD_IMAGE: solutions-scene  →  /public/home/solutions-scene.webp
  prompt:
    Premium lifestyle commercial photography. A warm modern restaurant table
    scene, softly blurred restaurant interior in the background (wooden
    furniture, warm pendant lights, shelves with bottles and plants), shallow
    depth of field. In sharp foreground focus on a light oak wooden table: a
    blank white paper table-tent standee card standing upright at a slight
    angle, completely blank and empty on its visible face (no text, no QR
    code, no pattern, no logo, pure blank white paper, ready for a digital
    overlay), and beside it a modern smartphone propped up at a slight angle
    with its screen completely blank and switched off (matte dark charcoal
    glass, no interface, no icons). A small potted green plant sits to the
    left. Natural warm side light from a window, soft realistic shadows,
    neutral cream and light wood tones with subtle warm golden accents.
    Photorealistic, extremely detailed, high-end hospitality advertising
    aesthetic, professional commercial campaign quality. No text, no letters,
    no words, no numbers, no logos, no watermark, no QR pattern, no on-screen
    interface, no people, no hands.  [4:3]

  Il cartoncino è fotografato bianco e vuoto di proposito: il logo, il QR
  vero (stesso renderer del file scaricato) e l'etichetta sono HTML sovrapposto,
  agganciato al cartoncino con le quattro variabili `--standee-*` qui sotto —
  stesso schema del telefono nell'hero. Rimisurale se rigeneri lo scatto.
*/
const SOLUTIONS_IMG_W = 1168;
const SOLUTIONS_IMG_H = 880;
const STANDEE = {
  '--standee-x': '40.02%',
  '--standee-y': '58.64%',
  '--standee-w': '28.65%',
  '--standee-h': '49.09%',
  '--standee-tilt': '-6.18deg',
} as React.CSSProperties;

export function SolutionsSection() {
  return (
    <section id="soluzioni" className="scroll-mt-24 py-14 lg:py-20">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <Reveal>
          <Eyebrow>{HOME_SOLUTIONS.badge}</Eyebrow>
          <h2 className="mt-4 text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] text-ink lg:text-[38px]">
            {HOME_SOLUTIONS.titleBefore}
            <br />
            <span className="text-yellow-600">{HOME_SOLUTIONS.titleAccent}</span>
          </h2>
          <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-muted">
            {HOME_SOLUTIONS.lead}
          </p>

          {/* Chi lo usa: gli stessi colori già assegnati ai tipi di QR
              corrispondenti nel registro (vedi il commento su
              `HOME_SOLUTIONS` in content/home.ts). */}
          <ul className="mt-6 grid grid-cols-4 gap-2">
            {HOME_SOLUTIONS.useCases.map((u) => (
              <li key={u.label} className="text-center">
                <span
                  className="mx-auto flex size-11 items-center justify-center rounded-card"
                  style={{ backgroundColor: `${u.color}1F` }}
                  aria-hidden
                >
                  <u.icon size={19} strokeWidth={1.9} color={u.color} />
                </span>
                <span className="mt-1.5 block text-[11.5px] leading-tight font-bold text-ink">
                  {u.label}
                </span>
                <span className="hidden text-[10.5px] leading-tight text-ink-muted sm:block">
                  {u.hint}
                </span>
              </li>
            ))}
          </ul>

          <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {HOME_SOLUTIONS.bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-[14px] text-ink">
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-green-100 text-green-600"
                  aria-hidden
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                {b}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <ButtonLink
              to={HOME_SOLUTIONS.cta.to}
              variant="primary"
              size="md"
              iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
            >
              {HOME_SOLUTIONS.cta.label}
            </ButtonLink>
            <Link
              href={HOME_SOLUTIONS.ctaSecondary.to}
              className="flex items-center gap-2.5 text-[13.5px] font-bold text-ink transition-colors hover:text-yellow-600"
            >
              <span
                className="flex size-8 items-center justify-center rounded-pill bg-yellow-100 text-yellow-600"
                aria-hidden
              >
                <Play size={12} strokeWidth={2.5} fill="currentColor" className="ml-0.5" />
              </span>
              {HOME_SOLUTIONS.ctaSecondary.label}
            </Link>
          </div>
        </Reveal>

        <Reveal delay={120} className="relative">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-5 -right-3 hidden -rotate-12 gap-1.5 sm:flex"
          >
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-6 w-1.5 rounded-pill bg-yellow-500" />
            ))}
          </span>

          <div className="relative w-full" style={STANDEE}>
            <img
              src="/home/solutions-scene.webp"
              width={SOLUTIONS_IMG_W}
              height={SOLUTIONS_IMG_H}
              alt={HOME_SOLUTIONS.captionMain}
              loading="lazy"
              decoding="async"
              className="block w-full rounded-panel border border-line shadow-raised"
            />

            {/* Cartoncino sul tavolo: logo, QR vero e scansionabile (stesso
                renderer del file scaricato), etichetta. HTML, non pixel —
                vedi il commento sopra l'immagine. */}
            <div
              aria-hidden
              className="@container absolute flex flex-col items-center"
              style={{
                left: 'var(--standee-x)',
                top: 'var(--standee-y)',
                width: 'var(--standee-w)',
                height: 'var(--standee-h)',
                transform: 'translate(-50%, -50%) rotate(var(--standee-tilt))',
              }}
            >
              <div className="flex items-center gap-[3cqw] pt-[6cqw]">
                <LogoMark size={16} className="w-[11cqw]" />
                <span className="text-[9.5cqw] leading-none font-extrabold tracking-[-0.01em] text-ink">
                  Den<span className="text-yellow-500">Qr</span>
                </span>
              </div>
              <div className="mt-[8cqw] w-[74%]">
                <QrPreview
                  payload="https://denqr.com"
                  design={{ ...DEFAULT_DESIGN, frame: 'none' }}
                  size={140}
                  showBrackets={false}
                  className="w-full [&>div]:!w-full"
                />
              </div>
              <span className="mt-[8cqw] text-[7.5cqw] leading-tight font-bold tracking-[0.02em] text-ink uppercase">
                {HOME_SOLUTIONS.standeeLabel}
              </span>
            </div>
          </div>

          {/* Card che raccontano cosa succede dopo la scansione: nessun
              numero inventato (niente "+320%"), solo cosa fa il prodotto. */}
          <span className="absolute top-[10%] -left-3 hidden max-w-[190px] items-start gap-2.5 rounded-card border border-line bg-surface/95 p-3 shadow-raised backdrop-blur-sm sm:flex">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-input bg-yellow-100 text-yellow-600"
              aria-hidden
            >
              <BarChart3 size={15} strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] leading-tight font-bold text-ink">
                Più interazioni
              </span>
              <span className="block text-[11px] leading-snug text-ink-muted">
                Ogni scansione registrata in tempo reale
              </span>
            </span>
          </span>

          <span className="absolute top-[38%] -right-3 hidden max-w-[168px] items-start gap-2.5 rounded-card border border-line bg-surface/95 p-3 shadow-raised backdrop-blur-sm sm:flex">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-input bg-red-100 text-red-500"
              aria-hidden
            >
              <Palette size={15} strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] leading-tight font-bold text-ink">
                Personalizza
              </span>
              <span className="block text-[11px] leading-snug text-ink-muted">
                Colori, logo e stile del brand
              </span>
            </span>
          </span>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Tre passi -- */

/**
 * "Come creare un QR Code gratuito": le illustrazioni sono le stesse tre
 * generate per questa sezione (`/public/steps`), in stile piatto col navy,
 * il giallo e il rosso del design system.
 */
export function StepsSection() {
  return (
    <section id="come-funziona" className="scroll-mt-24 bg-canvas py-14 lg:py-20">
      <div className="container-site">
        <h2 className="section-title">{HOME_STEPS_TITLE}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[14px] text-ink-muted">
          {HOME_STEPS_SUBTITLE}
        </p>

        <div className="mt-10 space-y-6">
          {HOME_STEPS.map((step, i) => (
            <Reveal key={step.title}>
              <Card radius="panel" padding="lg">
                <div
                  className={cn(
                    'grid items-center gap-8 lg:grid-cols-2',
                    i % 2 === 1 && 'lg:[&>*:first-child]:order-2',
                  )}
                >
                  <div>
                    <span className="text-[12px] font-bold tracking-[0.08em] text-yellow-600 uppercase">
                      {step.label}
                    </span>
                    <h3 className="mt-1.5 text-[21px] leading-tight font-extrabold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-md text-[13.5px] leading-relaxed whitespace-pre-line text-ink-muted">
                      {step.description}
                    </p>
                  </div>

                  <div className="relative flex items-center justify-center py-4">
                    <span
                      aria-hidden
                      className={cn(
                        'pointer-events-none absolute size-40 rounded-full blur-2xl',
                        step.blob,
                      )}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element -- illustrazione statica */}
                    <img
                      src={step.image}
                      alt=""
                      aria-hidden
                      loading="lazy"
                      decoding="async"
                      className="relative w-full max-w-[300px] object-contain"
                    />
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Analytics -- */

/**
 * Il mockup a sinistra non è un'immagine: è la dashboard vera, costruita coi
 * componenti che usa `/dashboard` (`Card`, `LineChart`, `DonutChart`). Così
 * quello che si vede in home è davvero quello che si trova dentro, e i numeri
 * d'esempio sono dichiarati tali dall'etichetta in alto.
 */
export function AnalyticsSection() {
  return (
    <section className="py-14 lg:py-20">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <Reveal className="order-2 lg:order-1">
          <Card radius="panel" padding="none" className="overflow-hidden shadow-pop">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-1.5" aria-hidden>
                <span className="size-2.5 rounded-pill bg-red-500/70" />
                <span className="size-2.5 rounded-pill bg-yellow-500/80" />
                <span className="size-2.5 rounded-pill bg-green-500/70" />
              </div>
              <span className="rounded-pill bg-canvas px-2.5 py-1 text-[10.5px] font-semibold text-ink-subtle">
                {HOME_ANALYTICS.demoNote}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <ul className="grid grid-cols-3 gap-3">
                {DASHBOARD_TOTALS.map((t) => (
                  <li key={t.label} className="rounded-card border border-line bg-canvas p-3">
                    <p className="text-[11px] text-ink-muted">{t.label}</p>
                    <p className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-[18px] font-extrabold text-ink">
                        {formatNumber(t.value)}
                      </span>
                      <span className="text-[11px] font-semibold text-green-600">
                        {formatDelta(t.delta)}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>

              <div className="rounded-card border border-line p-4">
                <p className="mb-2 text-[12px] font-bold text-ink">Andamento scansioni</p>
                <LineChart data={SCANS_30D} tone="light" height={150} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-card border border-line p-4">
                  <DonutChart slices={DEVICES} tone="light" title="Dispositivi" size={92} />
                </div>
                <div className="rounded-card border border-line p-4">
                  <p className="mb-2.5 text-[12px] font-bold text-ink">Paesi</p>
                  <ul className="space-y-2">
                    {TOP_COUNTRIES.slice(0, 4).map((c) => (
                      <li key={c.country} className="flex items-center gap-2.5">
                        <span className="w-16 shrink-0 truncate text-[11.5px] text-ink-muted">
                          {c.country}
                        </span>
                        <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-line">
                          <span
                            className="block h-full rounded-pill bg-yellow-500"
                            style={{ width: `${c.share}%` }}
                          />
                        </span>
                        <span className="w-7 shrink-0 text-right text-[11px] font-semibold text-ink">
                          {c.share}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </Reveal>

        <Reveal delay={120} className="order-1 lg:order-2">
          <Eyebrow>{HOME_ANALYTICS.badge}</Eyebrow>
          <h2 className="mt-4 text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] text-ink lg:text-[38px]">
            {HOME_ANALYTICS.titleBefore}
            <br />
            <span className="text-yellow-600">{HOME_ANALYTICS.titleAccent}</span>
          </h2>
          <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-muted">
            {HOME_ANALYTICS.lead}
          </p>

          <ul className="mt-6 space-y-3">
            {HOME_ANALYTICS.features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-[14px] text-ink">
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-indigo-100 text-indigo-500"
                  aria-hidden
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                {f}
              </li>
            ))}
          </ul>

          <ButtonLink
            to={HOME_ANALYTICS.cta.to}
            variant="primary"
            size="md"
            className="mt-8"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {HOME_ANALYTICS.cta.label}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Card funzioni -- */

export function FeatureCards() {
  return (
    <section className="bg-canvas py-14 lg:py-18">
      <ul className="container-site grid gap-5 md:grid-cols-3">
        {HOME_FEATURES.map((f, i) => (
          <Reveal as="li" key={f.title} delay={i * 80}>
            <Card
              radius="panel"
              padding="lg"
              className="flex h-full flex-col transition-shadow duration-200 hover:shadow-raised"
            >
              <span
                className="flex size-11 items-center justify-center rounded-card"
                style={{ backgroundColor: `${f.color}1F` }}
                aria-hidden
              >
                <f.icon size={21} strokeWidth={1.9} color={f.color} />
              </span>
              <h3 className="mt-4 text-[16px] font-extrabold text-ink">{f.title}</h3>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-muted">
                {f.description}
              </p>
              <Link
                href={f.link.to}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-ink transition-colors hover:text-yellow-600"
              >
                {f.link.label}
                <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
              </Link>
            </Card>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------- Tutti i tipi di QR -- */

const ALL_TYPES_GRID = HOME_ALL_TYPES_GRID.map((slug) => QR_TYPES_BY_SLUG.get(slug)).filter(
  (t): t is NonNullable<typeof t> => Boolean(t),
);

/**
 * Griglia completa del catalogo, in fondo alla home. Icona, colore e
 * descrizione di ogni card vengono dal registro dei tipi — nessun testo
 * duplicato qui dentro (vedi `HOME_ALL_TYPES_GRID` in `content/home.ts`).
 *
 * Le due note decorative (il numero di soluzioni a sinistra, l'appunto a
 * mano a destra) restano solo da `lg` in su: sotto quella soglia non c'è
 * spazio perché non si sovrappongano al testo centrato.
 */
export function AllTypesSection() {
  return (
    <section id="tutti-i-tipi" className="scroll-mt-24 py-14 lg:py-20">
      <div className="container-site relative">
        <span
          aria-hidden
          className="pointer-events-none absolute top-8 left-0 hidden items-center gap-2.5 rounded-card border border-line bg-surface px-3.5 py-2.5 shadow-raised lg:flex"
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-input bg-indigo-100 text-indigo-500"
            aria-hidden
          >
            <Grid2x2 size={15} strokeWidth={2.2} />
          </span>
          <span className="text-left">
            <span className="block text-[12.5px] leading-tight font-extrabold text-ink">
              {QR_TYPES_ATTIVI.length} soluzioni
            </span>
            <span className="block text-[11px] leading-tight text-ink-muted">
              {HOME_ALL_TYPES.miniCardLabel}
            </span>
          </span>
        </span>

        <span
          aria-hidden
          className="pointer-events-none absolute top-0 right-2 hidden -rotate-[4deg] flex-col items-end xl:flex"
        >
          <span className="font-caveat text-[23px] leading-none text-indigo-500">
            {HOME_ALL_TYPES.annotation}
          </span>
          <svg
            width="50"
            height="38"
            viewBox="0 0 50 38"
            fill="none"
            className="mt-1 text-indigo-500"
          >
            <path
              d="M44 4C38 18 22 22 6 24"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 16L5 25L16 27"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{HOME_ALL_TYPES.badge}</Eyebrow>
          <h2 className="mt-4 text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] text-ink lg:text-[38px]">
            {HOME_ALL_TYPES.titleBefore}{' '}
            <span className="text-yellow-600">{HOME_ALL_TYPES.titleAccent}</span>
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-ink-muted">
            {HOME_ALL_TYPES.lead}
          </p>
        </div>

        <Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-14 lg:grid-cols-4 lg:gap-3.5">
            {ALL_TYPES_GRID.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/genera/${t.slug}`}
                  className="group flex h-full items-center gap-3 rounded-panel border border-line bg-surface p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-raised"
                >
                  <IconTile icon={t.icon} color={t.color} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] leading-tight font-bold text-ink">
                      {t.name}
                    </span>
                    <span className="mt-0.5 hidden truncate text-[11.5px] leading-tight text-ink-muted sm:block">
                      {t.description}
                    </span>
                  </span>
                  <ChevronRight
                    size={16}
                    strokeWidth={2.2}
                    className="shrink-0 text-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}

            <li>
              <Link
                href="/genera"
                className="group flex h-full items-center gap-3 rounded-panel border border-line bg-surface p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-raised"
              >
                <IconTile icon={MoreHorizontal} color="#64748B" size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] leading-tight font-bold text-ink">
                    {HOME_ALL_TYPES.more.label}
                  </span>
                  <span className="mt-0.5 hidden truncate text-[11.5px] leading-tight text-ink-muted sm:block">
                    {HOME_ALL_TYPES.more.hint}
                  </span>
                </span>
                <ChevronRight
                  size={16}
                  strokeWidth={2.2}
                  className="shrink-0 text-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                  aria-hidden
                />
              </Link>
            </li>
          </ul>
        </Reveal>

        <div className="mt-8 text-center lg:mt-10">
          <ButtonLink
            to={HOME_ALL_TYPES.cta.to}
            variant="primary"
            size="md"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {HOME_ALL_TYPES.cta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- CTA finale -- */

/*
  HIGGSFIELD_IMAGE: final-cta-qr  →  non generata, e di proposito.
  Il QR qui sotto è disegnato da `QrPreview`, cioè dallo stesso renderer che
  produce i file scaricati: è un codice vero e scansionabile che porta al
  sito, non la foto di un QR finto. Se un giorno vuoi comunque uno scatto:
    prompt: Premium product photography of a single white card with a crisp
    black QR code pattern floating at a slight angle over a deep navy
    background, warm golden rim light, soft realistic shadow, minimal
    high-end technology advertising aesthetic, photorealistic, no text, no
    letters, no logos, no watermark.  [1:1]
*/
export function FinalCta() {
  return (
    <section className="pb-14 lg:pb-20">
      <div className="container-site">
        <Reveal className="relative overflow-hidden rounded-panel bg-navy-900 px-6 py-12 text-white lg:px-14 lg:py-16">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-yellow-500/18 blur-3xl"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-28 left-[18%] size-72 rounded-full bg-indigo-500/15 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-pill border border-white/20 px-3 py-1.5 text-[11.5px] font-bold tracking-[0.07em] text-yellow-500 uppercase">
                <span className="size-1.5 rounded-pill bg-yellow-500" aria-hidden />
                {HOME_FINAL_CTA.badge}
              </p>

              <h2 className="mt-4 max-w-xl text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] lg:text-[38px]">
                {HOME_FINAL_CTA.title}
              </h2>
              <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-white/75">
                {HOME_FINAL_CTA.lead}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  to={HOME_FINAL_CTA.ctaPrimary.to}
                  variant="primary"
                  size="lg"
                  iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
                >
                  {HOME_FINAL_CTA.ctaPrimary.label}
                </ButtonLink>
                <ButtonLink to={HOME_FINAL_CTA.ctaSecondary.to} variant="onDark" size="lg">
                  {HOME_FINAL_CTA.ctaSecondary.label}
                </ButtonLink>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
                {HOME_FINAL_CTA.bullets.map((b) => (
                  <li
                    key={b.label}
                    className="flex items-center gap-2 text-[12.5px] text-white/70"
                  >
                    <b.icon size={14} className="text-yellow-500" strokeWidth={2.2} aria-hidden />
                    {b.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-[220px] lg:mx-0 lg:ml-auto">
              <div className="rotate-[-4deg] rounded-panel bg-white p-5 shadow-pop">
                <QrPreview
                  payload="https://denqr.com"
                  design={{ ...DEFAULT_DESIGN, frame: 'none' }}
                  size={180}
                  showBrackets={false}
                  className="w-full [&>div]:!w-full"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
