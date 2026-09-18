'use client';

import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { QR_TYPES_ATTIVI, QR_TYPES_BY_SLUG } from '@/mock/qrTypes';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D, TOP_COUNTRIES } from '@/mock/analytics';
import {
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
      <Card padding="sm" radius="panel" className="shadow-raised">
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
 * Fascia numeri. Sono fatti sul prodotto — quanti tipi esistono davvero,
 * quali formati si scaricano — non metriche di business: non abbiamo dati
 * reali su clienti o scansioni e scriverli sarebbe inventarli.
 */
export function StatsBand() {
  const valori = HOME_STATS.map((s) =>
    s.value === null ? String(QR_TYPES_ATTIVI.length) : s.value,
  );

  return (
    <section className="border-y border-line bg-canvas py-10">
      <ul className="container-site grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {HOME_STATS.map((s, i) => (
          <Reveal as="li" key={s.label} delay={i * 70} className="text-center">
            <p className="text-[30px] leading-none font-black tracking-[-0.02em] text-ink lg:text-[36px]">
              {valori[i]}
            </p>
            <p className="mt-2 text-[13px] font-bold text-ink">{s.label}</p>
            <p className="mt-0.5 text-[12px] text-ink-muted">{s.hint}</p>
          </Reveal>
        ))}
      </ul>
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
  HIGGSFIELD_IMAGE: restaurant-qr-use-case  →  /public/home/restaurant-qr-use-case.webp
  prompt:
    Premium lifestyle commercial photography. A warm modern restaurant table:
    an elegant white printed table-tent card standing upright displaying a
    crisp clean black QR code pattern, a folded menu card beside it also
    showing a small QR code, a cup of espresso and a small green plant, on a
    light oak table. Soft natural window light from the left, shallow depth of
    field with a softly blurred warm restaurant interior in the background,
    neutral cream and light wood tones with subtle warm golden accents.
    Photorealistic, extremely detailed, crisp focus on the QR card, high-end
    hospitality advertising aesthetic. No text, no letters, no words, no
    numbers, no logos, no watermark, no people, no hands.  [4:3]

  HIGGSFIELD_IMAGE: qr-product-cards  →  /public/home/qr-product-cards.webp
  prompt:
    Premium product photography. A small stack of elegant matte white business
    cards fanned on a clean light surface, each showing a crisp black QR code
    pattern, with one thick printed card standing upright at a slight angle in
    front. Subtle deep navy and warm golden-amber painted edges on the printed
    cards. Clean minimal studio background in soft white with a gentle warm
    glow, sophisticated soft directional lighting, realistic paper texture.
    Photorealistic, extremely detailed, crisp edges, high-end stationery and
    branding advertising aesthetic. No text, no letters, no words, no numbers,
    no logos, no watermark, no people, no hands.  [1:1]

  Entrambe senza testo di proposito: le scritte stanno nel markup qui sotto,
  quindi il giorno in cui il sito parla un'altra lingua le foto restano quelle.
  Sostituendole, tieni i rapporti 4:3 e 1:1 e il layout non si muove.
*/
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

          <ul className="mt-6 space-y-3">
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

          <ButtonLink
            to={HOME_SOLUTIONS.cta.to}
            variant="primary"
            size="md"
            className="mt-8"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {HOME_SOLUTIONS.cta.label}
          </ButtonLink>
        </Reveal>

        <Reveal delay={120} className="relative">
          <div className="overflow-hidden rounded-panel border border-line shadow-raised">
            <img
              src="/home/restaurant-qr-use-case.webp"
              width={1200}
              height={904}
              alt="Un QR Code DenQr stampato su un tavolino da ristorante, accanto a un menu e un caffè"
              loading="lazy"
              decoding="async"
              className="block aspect-[4/3] w-full object-cover"
            />
          </div>

          {/* Secondo scatto incastrato sull'angolo: dà profondità alla
              sezione e mostra un secondo uso reale senza una seconda riga. */}
          <div className="absolute -bottom-6 -left-4 hidden w-[38%] max-w-[190px] overflow-hidden rounded-card border border-line bg-surface shadow-pop sm:block">
            <img
              src="/home/qr-product-cards.webp"
              width={720}
              height={720}
              alt="Biglietti da visita stampati con QR Code e bordi navy e oro"
              loading="lazy"
              decoding="async"
              className="block aspect-square w-full object-cover"
            />
          </div>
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
