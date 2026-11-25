'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, RefreshCw, ScanLine } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { LOGO_COLORI, LogoTessera } from '@/components/site/Logo';
import { QrPreview } from '@/components/qr/QrPreview';
import { Reveal } from '@/components/ui/Reveal';
import { DEFAULT_DESIGN } from '@/types/qr';
import { HOME_HERO } from '@/content/home';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/*
  HIGGSFIELD_IMAGE: hero-phone-hand  →  /public/home/hero-phone-hand.webp
  prompt:
    Premium commercial SaaS advertising photography. A realistic human hand
    naturally holding a modern black smartphone in portrait orientation, front
    view, phone tilted about ten degrees, filling most of the frame. Clean
    bright white studio background. The smartphone screen is completely blank
    and switched off — clean matte dark charcoal glass, fully unobstructed, no
    interface, no icons, no content — ready for a UI overlay. Natural skin
    texture, realistic fingers and grip holding the phone from the lower left,
    accurate smartphone proportions, sophisticated soft studio lighting, subtle
    realistic shadows. Photorealistic, extremely detailed, premium product
    photography, crisp edges, sharp focus on the device. No text, no letters,
    no words, no logos, no watermark, no on-screen interface, no QR code, no
    distorted fingers, no extra hands, no extra phones.  [3:4]
  post-produzione: sfondo rimosso (PNG con alpha), ritagliato al soggetto, webp.

  ATTENZIONE se rigeneri questa foto: l'interfaccia sullo schermo non è nella
  foto, è HTML qui sotto (così si traduce senza rifare lo scatto). È agganciata
  al vetro con le quattro variabili `--screen-*`: rimisura lo schermo sulla
  nuova immagine e aggiorna solo quelle, il resto del markup non cambia.
*/
const PHONE_SRC = '/home/hero-phone-hand.webp';
const PHONE_W = 514;
const PHONE_H = 1057;

/**
 * Rettangolo del display sulla foto, in percentuale del riquadro immagine.
 * Misurato sul vetro e poi rientrato della cornice: nello scatto vetro e
 * bordo sono entrambi neri, quindi il rettangolo scuro che si misura è più
 * largo del display vero e l'interfaccia finiva a cavallo della scocca.
 */
const SCREEN = {
  '--screen-x': '50.4%',
  '--screen-y': '44.5%',
  '--screen-w': '72.5%',
  '--screen-h': '76.5%',
  '--screen-tilt': '-6.2deg',
} as React.CSSProperties;

/** QR vero e scansionabile: stesso renderer del file scaricato. */
const HERO_QR_PAYLOAD = 'https://denqr.com';

export function HomeHero() {
  const tr = useT();
  const { title, leadPoints } = HOME_HERO;

  return (
    <section className="relative overflow-hidden bg-canvas-soft">
      <div className="container-site relative grid grid-cols-1 items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8 lg:pt-12 lg:pb-14">
        {/* ------------------------- colonna testo ------------------------- */}
        <Reveal>
          {/* `lg:-mr-12`: con lo spazio tra le parole ("QR CODE", non "QRCODE") la
              seconda riga è più larga di prima; il titolo si allarga nel vuoto
              tra le due colonne così resta su due righe senza rimpicciolirlo. */}
          <h1 className="mb-4 text-[14px] font-bold tracking-[0.06em] text-ink-muted uppercase lg:text-[15px]">{tr(HOME_HERO.seoTitle)}</h1>
          <p className="text-display-hero text-ink lg:-mr-12">{tr(title)}</p>

          <ul className="mt-7 grid max-w-xl gap-2.5 text-[18px] leading-[1.35] font-medium text-ink lg:text-[20px]">
            {leadPoints.map((punto) => (
              <li key={punto} className="flex items-start gap-3">
                <span
                  className="mt-[3px] flex size-[22px] shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep"
                  aria-hidden
                >
                  <Check size={13} strokeWidth={3.4} />
                </span>
                {tr(punto)}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink
              to={HOME_HERO.ctaPrimary.to}
              variant="primary"
              size="lg"
              iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
            >
              {tr(HOME_HERO.ctaPrimary.label)}
            </ButtonLink>
            <ButtonLink to={HOME_HERO.ctaSecondary.to} variant="outline" size="lg">
              {tr(HOME_HERO.ctaSecondary.label)}
            </ButtonLink>
          </div>

          <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {HOME_HERO.trust.map((t) => (
              <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                <span
                  className="flex size-4.5 items-center justify-center rounded-pill bg-green-100 text-green-600"
                  aria-hidden
                >
                  <Check size={11} strokeWidth={3} />
                </span>
                {tr(t)}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* ------------------------ colonna visuale ------------------------ */}
        <Reveal delay={120} className="relative mx-auto w-full max-w-[440px] lg:max-w-[480px]">
          {/* Il telefono viene tagliato in basso e sfumato: a figura intera
              sarebbe alto quasi mille pixel e farebbe esplodere l'hero. */}
          <div className="relative mx-auto h-[420px] w-full max-w-[280px] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_74%,transparent_99%)] sm:h-[470px] sm:max-w-[310px] lg:h-[470px] lg:max-w-[300px]">
            <div className="relative w-full" style={SCREEN}>
              <img
                src={PHONE_SRC}
                width={PHONE_W}
                height={PHONE_H}
                alt={tr("Una mano tiene uno smartphone che mostra un QR Code DenQr")}
                fetchPriority="high"
                decoding="async"
                className="block w-full"
              />

              {/* Interfaccia DenQr sul vetro: HTML, non pixel. Tutto è
                  dimensionato in `cqw` sul riquadro dello schermo, così scala
                  con la foto a qualsiasi larghezza senza JavaScript. */}
              {/* Nessuno sfondo: il fondo dell'app è il vetro nero della
                  foto. Dipingerne uno nostro voleva dire far combaciare un
                  navy con un nero fotografico, e lo stacco si vedeva. */}
              <div
                aria-hidden
                className="@container absolute"
                style={{
                  left: 'var(--screen-x)',
                  top: 'var(--screen-y)',
                  width: 'var(--screen-w)',
                  height: 'var(--screen-h)',
                  transform:
                    'translate(-50%, -50%) rotate(var(--screen-tilt))',
                }}
              >
                <div className="flex h-full flex-col items-center px-[8cqw] pt-[9cqw]">
                  <div className="flex items-center gap-[2cqw]">
                    <LogoTessera size={22} className="h-auto w-[9cqw]" />
                    <span className="text-[8cqw] leading-none font-black tracking-[-0.035em] text-white">
                      {tr("Den")}<span style={{ color: LOGO_COLORI.tessera }}>{tr("Qr")}</span>
                    </span>
                  </div>

                  <div className="relative mt-[7cqw] w-full overflow-hidden rounded-[6cqw] bg-white p-[6cqw] shadow-pop">
                    {/* Linea di scansione: dice "questo QR si legge" senza
                        parole. Sotto `motion-safe`, a movimento ridotto non c'è. */}
                    <span className="pointer-events-none absolute inset-x-[4cqw] top-0 hidden h-[1.4cqw] rounded-pill bg-yellow-500 shadow-[0_0_4cqw_1cqw_rgba(159,232,112,0.7)] motion-safe:block motion-safe:animate-[qrv-scan_3.2s_ease-in-out_infinite]" />
                    <QrPreview
                      payload={HERO_QR_PAYLOAD}
                      design={{ ...DEFAULT_DESIGN, frame: 'none' }}
                      size={160}
                      showBrackets={false}
                      className="w-full [&>div]:!w-full"
                    />
                  </div>

                  <div className="mt-[6cqw] flex w-full items-center justify-center gap-[2cqw] rounded-pill bg-yellow-500 py-[3.4cqw]">
                    <ScanLine className="size-[5cqw] text-navy-900" strokeWidth={2.6} />
                    <span className="text-[5.4cqw] leading-none font-bold tracking-[0.04em] text-navy-900 uppercase">
                      {tr("Scansiona")}
                    </span>
                  </div>

                  <div className="mt-[5cqw] flex w-full justify-between">
                    {['bg-white/18', 'bg-white/12', 'bg-white/12', 'bg-white/12'].map(
                      (tone, i) => (
                        <span
                          key={i}
                          className={cn('size-[11cqw] rounded-[3.5cqw]', tone)}
                        />
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <HeroDemo />
        </Reveal>
      </div>
    </section>
  );
}

/** Ogni quanto la demo passa alla destinazione successiva. */
const DEMO_PASSO_MS = 3200;
/** Scansioni aggiunte a ogni passo: piccole e irregolari, sembrano vere. */
const DEMO_INCREMENTI = [3, 1, 2, 4, 2];
/** Barre del mini grafico (altezze relative), l'ultima cresce con le scansioni. */
const DEMO_BARRE = [38, 52, 44, 66, 58, 74];

/**
 * Demo del prodotto attorno al telefono: la destinazione del QR cambia ogni
 * tre secondi mentre il codice sul telefono resta identico, e il contatore
 * delle scansioni sale. È la promessa dell'hero ("cambia la destinazione
 * anche dopo la stampa") mostrata invece che detta.
 *
 * Su telefono le due card stanno sotto il telefono, in riga (prima erano
 * nascoste perché coprivano il mockup); da `sm` galleggiano ai lati.
 * A movimento ridotto la demo resta ferma sul primo stato.
 */
function HeroDemo() {
  const tr = useT();
  const { demo } = HOME_HERO;
  const [passo, setPasso] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setPasso((p) => p + 1), DEMO_PASSO_MS);
    return () => window.clearInterval(id);
  }, []);

  const n = demo.destinations.length;
  const dest = demo.destinations[passo % n]!;
  const DestIcon = dest.icon;
  let scansioni = demo.scansStart;
  for (let i = 0; i < passo; i++) scansioni += DEMO_INCREMENTI[i % DEMO_INCREMENTI.length]!;
  const ultimaBarra = Math.min(100, 74 + (scansioni - demo.scansStart));

  const card =
    'rounded-card border border-line bg-surface/95 p-3 shadow-raised backdrop-blur-sm sm:absolute sm:p-3.5';

  return (
    <div className="relative z-10 -mt-14 grid grid-cols-2 gap-2.5 sm:contents">
      {/* ------------------------------------------- destinazione che cambia */}
      <div
        className={cn(card, 'min-w-0 sm:top-[7%] sm:-left-4 sm:w-[228px] lg:-left-12')}
        aria-live="off"
      >
        <span className="block text-caption font-semibold tracking-[0.04em] text-ink-subtle uppercase">
          {tr(demo.destinationLabel)}
        </span>
        <span key={passo} className="mt-2 flex animate-fade-up items-center gap-2.5">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-input bg-yellow-100 text-ink-deep"
            aria-hidden
          >
            <DestIcon size={15} strokeWidth={2.2} />
          </span>
          <span className="min-w-0 text-body leading-tight font-bold text-ink">
            {tr(dest.title)}
          </span>
        </span>
        <span
          className={cn(
            'mt-2.5 flex items-center gap-1.5 text-caption leading-tight font-semibold text-green-600 transition-opacity duration-300',
            passo === 0 ? 'opacity-0' : 'opacity-100',
          )}
        >
          <RefreshCw size={12} strokeWidth={2.6} aria-hidden className="shrink-0" />
          {tr(demo.updated)}
        </span>
      </div>

      {/* --------------------------------------------- scansioni che salgono */}
      <div className={cn(card, 'min-w-0 sm:right-0 sm:bottom-[9%] sm:w-[196px] lg:-right-8')}>
        <span className="flex items-center justify-between gap-2">
          <span className="text-caption font-semibold tracking-[0.04em] text-ink-subtle uppercase">
            {tr(demo.scansLabel)}
          </span>
          <span className="rounded-pill bg-canvas px-1.5 py-0.5 text-[11px] leading-none font-semibold text-ink-subtle">
            {tr(demo.exampleTag)}
          </span>
        </span>
        <span className="mt-1.5 flex items-end justify-between gap-3">
          <span
            key={scansioni}
            className="font-display-wise text-[34px] leading-[0.9] text-ink motion-safe:animate-fade-up"
          >
            {scansioni}
          </span>
          <span className="flex h-9 items-end gap-[3px]" aria-hidden>
            {[...DEMO_BARRE, ultimaBarra].map((h, i, arr) => (
              <span
                key={i}
                className={cn(
                  'w-[5px] rounded-t-[2px] transition-[height] duration-500 ease-out',
                  i === arr.length - 1 ? 'bg-yellow-500' : 'bg-ink/15',
                )}
                style={{ height: `${h}%` }}
              />
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}
