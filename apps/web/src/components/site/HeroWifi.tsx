'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from '@/components/i18n/Link';
import { ArrowRight, ChevronRight, Lock, MonitorSmartphone, ShieldCheck, Users, Wifi, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { DEFAULT_DESIGN } from '@/types/qr';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Hero della pagina QR WiFi, alla stessa altezza delle altre pagine dei tipi.
 *
 * Da `lg` in su la scena è un palco in unità `cqw` (si scala con la colonna):
 * a sinistra una card di vetro con un QR WiFi vero, al centro la foto, a
 * destra tre card. Nessun testo dentro le immagini: titolo, card e didascalia
 * sono HTML, quindi si traducono. La foto è generata con Higgsfield.
 */

const CARD: { icon: LucideIcon; label: string; top: string }[] = [
  { icon: Wifi, label: 'Connessione immediata', top: 'lg:top-[6cqw]' },
  { icon: ShieldCheck, label: 'Niente password da digitare', top: 'lg:top-[28cqw]' },
  { icon: MonitorSmartphone, label: 'Compatibile con tutti i dispositivi', top: 'lg:top-[50cqw]' },
];

const TRUST: { icon: LucideIcon; label: string }[] = [
  { icon: Zap, label: 'Connessione rapida' },
  { icon: Lock, label: 'Nessuna password manuale' },
  { icon: Users, label: 'Esperienza semplice per gli ospiti' },
];

const QR_CQW = 22;
const QR_BASE = 150;

export function HeroWifi({
  breadcrumb,
  title,
  titleAccent,
  lead,
  ctaPrimary,
}: {
  breadcrumb?: { label: string; to?: string }[];
  title: ReactNode;
  titleAccent?: ReactNode;
  lead: string;
  ctaPrimary: { label: string; to: string };
}) {
  const tr = useT();
  /* Il QR è un componente a misura fissa: si scala in base al palco. */
  const palco = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(0.8);
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScala((el.clientWidth * QR_CQW) / 100 / QR_BASE));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="relative flex items-center overflow-hidden bg-[linear-gradient(115deg,#fbfefa_0%,#f1faea_55%,#e6f6d9_100%)] lg:min-h-[566px]">
      {/* Macchie morbide e archi WiFi decorativi. */}
      <span aria-hidden className="pointer-events-none absolute -top-40 left-[42%] size-[480px] rounded-pill bg-[#dbf1c6]/60 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -right-24 bottom-0 size-[420px] rounded-pill bg-[#cdeea9]/60 blur-3xl" />
      <svg viewBox="0 0 200 200" aria-hidden className="pointer-events-none absolute -top-6 right-[8%] hidden w-44 text-green-500/30 lg:block" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
        <path d="M20 80a110 110 0 0 1 160 0M45 108a72 72 0 0 1 110 0M70 136a36 36 0 0 1 60 0" />
        <circle cx="100" cy="162" r="9" fill="currentColor" stroke="none" />
      </svg>

      <div className="container-site relative grid grid-cols-1 w-full items-center gap-10 pt-8 pb-12 lg:grid-cols-[0.94fr_1.06fr] lg:gap-8 lg:pt-8 lg:pb-11">
        <Reveal>
          {breadcrumb && (
            <nav aria-label={tr("Percorso")} className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-label text-ink-muted">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-ink">{tr(crumb.label)}</Link>
                    ) : (
                      <span className="text-ink">{tr(crumb.label)}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <h1 className={`${`${tr(title)} ${tr(titleAccent ?? '')}`.trim().length > 22 ? 'text-display-page-lungo' : 'text-display-page'} text-ink`}>
            {tr(title)}
            {/* Spazio invisibile ma letto da Google: "QR WiFi", non "QRWiFi". */}
            {titleAccent && <> <span className="block text-yellow-600">{tr(titleAccent)}</span></>}
          </h1>
          <svg viewBox="0 0 300 14" aria-hidden className="-mt-1 mb-1 h-3 w-56 text-yellow-500/70">
            <path d="M4 9C60 2 150 12 296 4" stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
          </svg>

          <p className="mt-4 max-w-xl text-[17px] leading-[1.5] text-ink-muted lg:text-[18px]">{tr(lead)}</p>

          <div className="mt-6">
            <ButtonLink to={ctaPrimary.to} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr(ctaPrimary.label)}
            </ButtonLink>
          </div>

          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {TRUST.map(({ icon: Icona, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-label leading-tight text-ink-muted">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-green-100 text-green-600" aria-hidden>
                  <Icona size={16} strokeWidth={2.2} />
                </span>
                {tr(label)}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120} className="w-full">
          <div ref={palco} className="relative mx-auto w-full max-w-[420px] lg:aspect-[10/7.3] lg:max-w-none lg:[container-type:inline-size]">
            {/* Foto, nel riquadro tondo. */}
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[44px] bg-[#dcefd0] shadow-raised ring-1 ring-white/70 lg:absolute lg:top-[0.5cqw] lg:left-[22cqw] lg:w-[50cqw] lg:rounded-[4cqw]">
              {/* eslint-disable-next-line @next/next/no-img-element -- foto statica, dimensioni note */}
              <img
                src="/page-hero/wifi-ospite.webp"
                width={900}
                height={1200}
                alt={tr("Un ragazzo sorridente mostra lo smartphone e il router WiFi")}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 block size-full object-cover object-[50%_25%]"
              />
            </div>

            {/* Card di vetro con un QR WiFi vero, inclinata, a sinistra. */}
            <div
              aria-hidden
              className="pointer-events-none absolute hidden -rotate-[6deg] rounded-[3cqw] bg-white/75 shadow-raised ring-1 ring-white/90 backdrop-blur-xl lg:block lg:top-[16cqw] lg:left-[2cqw] lg:w-[28cqw] lg:p-[2.2cqw]"
            >
              <p className="mb-[1.4cqw] text-center text-[clamp(9px,1.5cqw,13px)] leading-tight font-semibold text-ink-muted">{tr("Scansiona per connetterti")}</p>
              <div className="overflow-hidden rounded-[1.8cqw] bg-white" style={{ height: `${QR_CQW}cqw` }}>
                <div className="origin-top-left" style={{ width: QR_BASE, height: QR_BASE, transform: `scale(${scala})` }}>
                  <QrPreview
                    payload="WIFI:T:WPA;S:DenQr-WiFi;P:benvenuto;;"
                    design={{ ...DEFAULT_DESIGN, foreground: '#163300', pattern: 'rounded', eyeStyle: 'rounded-lg' }}
                    size={QR_BASE}
                    showBrackets={false}
                  />
                </div>
              </div>
            </div>

            {CARD.map((card, i) => (
              <span
                key={card.label}
                className={cn(
                  'absolute hidden w-[29cqw] items-center gap-[1.3cqw] rounded-[2cqw] border border-white/80 bg-white/90 py-[1.1cqw] pr-[1.6cqw] pl-[1.1cqw] shadow-raised backdrop-blur-md lg:left-[70cqw] lg:flex',
                  'motion-safe:animate-[qrv-float_6s_ease-in-out_infinite]',
                  card.top,
                )}
                style={{ animationDelay: `${i * 900}ms` }}
              >
                <span className="flex size-[4.2cqw] shrink-0 items-center justify-center rounded-pill bg-green-100 text-green-600" aria-hidden>
                  <card.icon className="size-[55%]" strokeWidth={2.2} />
                </span>
                <span className="text-[clamp(10px,1.8cqw,15px)] leading-tight font-semibold text-ink">{tr(card.label)}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
