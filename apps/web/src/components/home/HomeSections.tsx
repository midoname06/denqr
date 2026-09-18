'use client';

import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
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
  HOME_SPECS,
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

   Due scelte che valgono per tutto il file:

   1. Niente occhielli. Le etichettine maiuscole sopra ogni titolo sono un
      vezzo che, ripetuto tre volte nella stessa pagina, diventa impaginazione
      automatica: i titoli si reggono da soli.
   2. Niente comparse legate allo scroll. Erano il motivo per cui la colonna
      con le foto arrivava vuota: l'opacità partiva da zero e l'osservatore su
      quella colonna non faceva sempre in tempo a scattare. Il contenuto ora è
      visibile di default e l'animazione, dove c'è, è solo al caricamento.
   ========================================================================= */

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

/* ------------------------------------------------------ Scheda tecnica -- */

/**
 * Riga di specifiche su fondo navy.
 *
 * Non è più una griglia di quattro numeroni: quella è la scorciatoia che
 * usano tutte le landing SaaS, e con dati piccoli come i nostri faceva
 * sembrare la pagina vuota invece che precisa. Qui i dati stanno su una riga
 * sola, come la targhetta di uno strumento: il dato in oro, il resto in
 * chiaro, separati da un punto. Denso, non gonfiato.
 *
 * Nessun numero è inventato: i tipi si contano dal registro, i formati sono
 * quelli che il download produce davvero.
 */
export function SpecStrip() {
  const voci = HOME_SPECS.map((s) => ({
    value: s.value ?? String(QR_TYPES_ATTIVI.length),
    rest: s.rest,
  }));

  return (
    <section className="bg-navy-900 text-white">
      <div className="container-site py-9 lg:py-11">
        <ul className="flex flex-col gap-y-4 text-[17px] leading-tight sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3 lg:text-[21px]">
          {voci.map((v, i) => (
            <li key={v.rest} className="flex items-baseline gap-x-3">
              {i > 0 && (
                <span
                  aria-hidden
                  className="hidden size-1.5 shrink-0 translate-y-[-0.28em] rounded-pill bg-yellow-500/70 sm:block"
                />
              )}
              <span className="display-wide">
                <span className="font-bold text-yellow-500">{v.value}</span>{' '}
                <span className="text-white/70">{v.rest}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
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
        <p className="spec-label text-center text-ink-subtle">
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

  Entrambe senza testo di proposito: le scritte stanno nel markup, quindi il
  giorno in cui il sito parla un'altra lingua le foto restano quelle. Se le
  sostituisci tieni i rapporti 4:3 e 1:1 e il layout non si muove.
*/

/**
 * Sezione a fuga: il testo resta allineato alla colonna del sito, le foto
 * escono fino al bordo destro dello schermo. Prima era una griglia 50/50 con
 * l'immagine dentro una card, e con mezza pagina di bianco attorno sembrava
 * un blocco non finito; qui la foto è il contenuto e regge la sezione.
 */
export function SolutionsSection() {
  return (
    <section id="soluzioni" className="relative scroll-mt-24 py-16 lg:py-24">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Il testo resta nel contenitore del sito, allineato a tutte le
            altre sezioni. È la foto a uscire, non il testo a rientrare. */}
        <div>
          <h2 className="display-wide max-w-xl text-[30px] leading-[1.08] font-extrabold text-ink lg:text-[44px]">
            {HOME_SOLUTIONS.titleBefore}
            <br />
            <span className="text-yellow-700">{HOME_SOLUTIONS.titleAccent}</span>
          </h2>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted text-pretty">
            {HOME_SOLUTIONS.lead}
          </p>

          {/* Coppie "dove / cosa ottieni", separate da filetti invece che da
              spunte verdi: sono informazioni, non una checklist di vendita. */}
          <dl className="mt-8 max-w-md border-t border-line">
            {HOME_SOLUTIONS.rows.map((r) => (
              <div
                key={r.term}
                className="grid grid-cols-[7.5rem_1fr] gap-x-4 border-b border-line py-3.5"
              >
                <dt className="spec-label pt-1 text-yellow-800">{r.term}</dt>
                <dd className="text-[14px] leading-snug text-ink">{r.detail}</dd>
              </div>
            ))}
          </dl>

          <ButtonLink
            to={HOME_SOLUTIONS.cta.to}
            variant="primary"
            size="md"
            className="mt-8"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {HOME_SOLUTIONS.cta.label}
          </ButtonLink>
        </div>

        {/* Colonna foto. Da `lg` esce dalla griglia (`absolute` rispetto alla
            sezione) e arriva al bordo destro dello schermo a tutta altezza:
            la seconda colonna della griglia resta vuota e tiene il posto.
            Sotto `lg` torna un normale blocco in flusso. */}
        <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:w-[52%]">
          {/* Fondo caldo dietro la foto. Il riquadro ha già le sue dimensioni
              riservate, ma mentre l'immagine arriva restava bianco su bianco e
              la sezione sembrava non finita: con la tinta sotto, il pannello si
              legge come voluto anche a connessione lenta. La foto principale
              non è differita, è il contenuto della sezione (86 KB). */}
          <div className="h-full overflow-hidden rounded-panel bg-yellow-100 lg:rounded-r-none">
            <img
              src="/home/restaurant-qr-use-case.webp"
              width={1200}
              height={904}
              alt={HOME_SOLUTIONS.captionMain}
              decoding="async"
              className="block aspect-[4/3] w-full object-cover lg:h-full"
            />
          </div>

          <img
            src="/home/qr-product-cards.webp"
            width={720}
            height={720}
            alt={HOME_SOLUTIONS.captionInset}
            loading="lazy"
            decoding="async"
            className="absolute bottom-4 -left-1 w-[34%] max-w-[190px] rounded-card border-4 border-surface bg-canvas object-cover shadow-pop md:left-4 lg:-left-16 lg:bottom-12"
          />
        </div>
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
            <Card key={step.title} radius="panel" padding="lg">
              <div
                className={cn(
                  'grid items-center gap-8 lg:grid-cols-2',
                  i % 2 === 1 && 'lg:[&>*:first-child]:order-2',
                )}
              >
                <div>
                  <span className="spec-label text-yellow-800">{step.label}</span>
                  <h3 className="display-wide mt-2 text-[22px] leading-tight font-extrabold text-ink">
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
                    width={step.width}
                    height={step.height}
                    alt=""
                    aria-hidden
                    loading="lazy"
                    decoding="async"
                    className="relative h-auto w-full max-w-[300px] object-contain"
                  />
                </div>
              </div>
            </Card>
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
        <div className="order-2 lg:order-1">
          <Card radius="panel" padding="none" className="overflow-hidden shadow-pop">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-1.5" aria-hidden>
                <span className="size-2.5 rounded-pill bg-red-500/70" />
                <span className="size-2.5 rounded-pill bg-yellow-500/80" />
                <span className="size-2.5 rounded-pill bg-green-500/70" />
              </div>
              <span className="spec-label rounded-pill bg-canvas px-2.5 py-1 text-ink-subtle">
                {HOME_ANALYTICS.demoNote}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <ul className="grid grid-cols-3 gap-3">
                {DASHBOARD_TOTALS.map((t) => (
                  <li key={t.label} className="rounded-card border border-line bg-canvas p-3">
                    <p className="text-[11px] text-ink-muted">{t.label}</p>
                    <p className="mt-1 flex items-baseline gap-1.5">
                      <span className="display-wide text-[18px] font-extrabold text-ink">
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
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="display-wide text-[30px] leading-[1.08] font-extrabold text-ink lg:text-[44px]">
            {HOME_ANALYTICS.titleBefore}
            <br />
            <span className="text-yellow-700">{HOME_ANALYTICS.titleAccent}</span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted text-pretty">
            {HOME_ANALYTICS.lead}
          </p>

          <ul className="mt-7 space-y-3">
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
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Card funzioni -- */

export function FeatureCards() {
  return (
    <section className="bg-canvas py-14 lg:py-18">
      <ul className="container-site grid gap-5 md:grid-cols-3">
        {HOME_FEATURES.map((f) => (
          <li key={f.title}>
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
              <h3 className="display-wide mt-4 text-[17px] font-extrabold text-ink">
                {f.title}
              </h3>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-muted">
                {f.description}
              </p>
              <Link
                href={f.link.to}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-ink transition-colors hover:text-yellow-800"
              >
                {f.link.label}
                <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
              </Link>
            </Card>
          </li>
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
        <div className="relative overflow-hidden rounded-panel bg-navy-900 px-6 py-12 text-white lg:px-14 lg:py-16">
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
              <h2 className="display-wide max-w-xl text-[30px] leading-[1.1] font-extrabold lg:text-[44px]">
                {HOME_FINAL_CTA.title}
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/75 text-pretty">
                {HOME_FINAL_CTA.lead}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5">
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
        </div>
      </div>
    </section>
  );
}
