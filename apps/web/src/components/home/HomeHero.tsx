'use client';

import { ArrowRight, Check, ScanLine } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { LogoMark } from '@/components/site/Logo';
import { QrPreview } from '@/components/qr/QrPreview';
import { DEFAULT_DESIGN } from '@/types/qr';
import { HOME_HERO } from '@/content/home';
import { cn } from '@/utils/cn';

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
  const { badge, titleBefore, titleHighlight, titleAfter, lead } = HOME_HERO;

  return (
    <section className="relative overflow-hidden bg-surface">
      {/* Aloni di marca dietro il contenuto: sostituiscono il fondo che è
          stato tolto dalla foto, così il colore lo decide il tema e non lo
          scatto (e resta giusto anche rigenerando l'immagine). */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-32 right-[8%] size-[520px] rounded-full bg-yellow-500/12 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-[-10%] size-[460px] rounded-full bg-indigo-500/8 blur-3xl"
      />

      <div className="container-site relative grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:pt-16 lg:pb-20">
        {/* ------------------------- colonna testo -------------------------
            Animazione solo al caricamento, non allo scroll: il contenuto non
            dipende mai da un osservatore per essere visibile. */}
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-pill border border-yellow-500/35 bg-yellow-100/70 px-3.5 py-1.5 text-[12px] font-semibold text-[#8a6205]">
            <ScanLine size={14} strokeWidth={2.4} aria-hidden />
            {badge}
          </p>

          <h1 className="display-wide mt-5 text-[34px] leading-[1.06] font-extrabold text-ink sm:text-[44px] lg:text-[56px]">
            {titleBefore}{' '}
            <span className="relative inline-block whitespace-nowrap">
              <span className="relative z-10">{titleHighlight}</span>
              {/* Evidenziatore: il giallo di marca non ha contrasto sufficiente
                  per il testo su bianco, quindi resta sotto e il testo navy
                  sopra — leggibile e comunque riconoscibile come DenQr. */}
              <span
                aria-hidden
                className="absolute inset-x-[-0.08em] bottom-[0.06em] h-[0.34em] -rotate-[0.8deg] rounded-pill bg-yellow-500/85"
              />
            </span>{' '}
            {titleAfter}
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-muted lg:text-[16px]">
            {lead}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink
              to={HOME_HERO.ctaPrimary.to}
              variant="primary"
              size="lg"
              iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
            >
              {HOME_HERO.ctaPrimary.label}
            </ButtonLink>
            <ButtonLink to={HOME_HERO.ctaSecondary.to} variant="outline" size="lg">
              {HOME_HERO.ctaSecondary.label}
            </ButtonLink>
          </div>

          <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {HOME_HERO.trust.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[13px] text-ink-muted">
                <span
                  className="flex size-4.5 items-center justify-center rounded-pill bg-green-100 text-green-600"
                  aria-hidden
                >
                  <Check size={11} strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* ------------------------ colonna visuale ------------------------ */}
        {/* Nessuna comparsa qui: è l'elemento più importante della pagina e
            non deve dipendere da un'animazione per esistere. Con un ritardo
            di entrata veniva fotografata vuota nei primi fotogrammi. */}
        <div className="relative mx-auto w-full max-w-[440px] lg:max-w-[480px]">
          {/* Il telefono viene tagliato in basso e sfumato: a figura intera
              sarebbe alto quasi mille pixel e farebbe esplodere l'hero. */}
          <div className="relative mx-auto h-[420px] w-full max-w-[280px] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_74%,transparent_99%)] sm:h-[470px] sm:max-w-[310px] lg:h-[530px] lg:max-w-[340px]">
            <div className="relative w-full" style={SCREEN}>
              <img
                src={PHONE_SRC}
                width={PHONE_W}
                height={PHONE_H}
                alt="Una mano tiene uno smartphone che mostra un QR Code DenQr"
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
                    <LogoMark size={22} className="w-[9cqw]" />
                    <span className="text-[8cqw] leading-none font-extrabold tracking-[-0.01em] text-white">
                      Den<span className="text-yellow-500">Qr</span>
                    </span>
                  </div>

                  <div className="mt-[7cqw] w-full rounded-[6cqw] bg-white p-[6cqw] shadow-pop">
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
                      Scansiona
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

          {/* Card che galleggiano attorno al telefono. Sotto `sm` ne restano
              due: quattro su 390px si accavallerebbero sul telefono. */}
          {HOME_HERO.cards.map((card, i) => (
            <span
              key={card.label}
              className={cn(
                'absolute flex items-center gap-2 rounded-card border border-line bg-surface/95 px-3 py-2.5 shadow-raised backdrop-blur-sm',
                'motion-safe:animate-[qrv-float_6s_ease-in-out_infinite]',
                i % 2 === 1 && 'hidden sm:flex',
                card.position,
              )}
              style={{ animationDelay: `${i * 900}ms` }}
            >
              <card.icon size={15} className="shrink-0 text-yellow-700" strokeWidth={2.2} />
              <span className="text-[12px] font-semibold whitespace-nowrap text-ink">
                {card.label}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
