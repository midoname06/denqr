'use client';

import Link from '@/components/i18n/Link';
import { ArrowRight, ChevronRight, Heart, MapPin, Users } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/*
  Hero di Chi siamo (foto Higgsfield in public/chi-siamo/).
  Solo cose già dette sul sito: team italiano, prodotti fatti con cura,
  supporto da persone. Nessun numero o anno inventato.
*/

const PUNTI = [
  { icona: MapPin, testo: 'Un team italiano' },
  { icona: Heart, testo: 'Prodotti fatti con cura' },
  { icona: Users, testo: 'Supporto da persone, non da un bot' },
];

const LEAD = 'Siamo un team italiano che costruisce strumenti semplici per collegare il mondo fisico a quello digitale.';

function Briciole({ chiaro }: { chiaro?: boolean }) {
  const tr = useT();
  return (
    <nav aria-label={tr("Percorso")} className={cn('flex items-center gap-1.5 text-label', chiaro ? 'text-white/60' : 'text-ink-muted')}>
      <Link href="/" className={cn('transition-colors', chiaro ? 'hover:text-white' : 'hover:text-ink')}>{tr("Home")}</Link>
      <ChevronRight size={13} aria-hidden />
      <span className={chiaro ? 'text-white' : 'text-ink'} aria-current="page">{tr("Chi siamo")}</span>
    </nav>
  );
}

function Foto({ src, w, h, alt, className, priorita }: { src: string; w: number; h: number; alt: string; className?: string; priorita?: boolean }) {
  const tr = useT();
  return (
    // eslint-disable-next-line @next/next/no-img-element -- foto statiche (webp)
    <img src={src} width={w} height={h} alt={tr(alt)} fetchPriority={priorita ? 'high' : undefined} decoding="async" className={cn('block size-full object-cover', className)} />
  );
}

/** Hero di Chi siamo: verde scuro, testo a sinistra, tre foto a incastro a destra. */
export function HeroChiSiamoA() {
  const tr = useT();
  return (
    <section className="relative overflow-hidden bg-ink-deep text-white">
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 size-[520px] rounded-full bg-yellow-500/10 blur-3xl" />
      <div className="container-site relative grid grid-cols-1 items-center gap-12 py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-12">
        <Reveal>
          <Briciole chiaro />
          <h1 className="mt-6 text-display-hero">
            {tr("Persone vere,")}{' '}<span className="text-yellow-500">{tr("strumenti semplici.")}</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.5] text-white/80 lg:text-[20px]">{tr(LEAD)}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/contatti" variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr("Contattaci")}
            </ButtonLink>
            <ButtonLink to="/portfolio" variant="onDark" size="lg">
              {tr("Guarda il portfolio")}
            </ButtonLink>
          </div>
          <ul className="mt-9 grid gap-3 sm:flex sm:flex-wrap sm:gap-x-6">
            {PUNTI.map(({ icona: Icona, testo }) => (
              <li key={testo} className="flex items-center gap-2 text-body text-white/85">
                <Icona size={16} strokeWidth={2.2} className="text-yellow-500" aria-hidden />
                {tr(testo)}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Mosaico: la coppia alta a sinistra, il gruppo e il dettaglio a destra. */}
        <Reveal delay={120} className="grid h-[440px] grid-cols-[0.9fr_1.1fr] grid-rows-2 gap-3 sm:h-[540px] sm:gap-4 lg:h-[470px]">
          <div className="row-span-2 overflow-hidden rounded-[26px]">
            <Foto src="/chi-siamo/hero-duo.webp" w={900} h={1200} alt={tr("Due colleghi sorridono davanti a un portatile")} priorita />
          </div>
          <div className="overflow-hidden rounded-[26px]">
            <Foto src="/chi-siamo/hero-team.webp" w={1920} h={1080} alt={tr("Quattro colleghe ridono attorno a un tavolo in ufficio")} />
          </div>
          <div className="relative overflow-hidden rounded-[26px]">
            <Foto src="/chi-siamo/hero-dettaglio.webp" w={1000} h={1000} alt={tr("Un caffè e un QR Code su un tavolino")} />
            <span className="absolute right-3 bottom-3 rounded-pill bg-yellow-500 px-3 py-1.5 text-label font-semibold text-ink">{tr("Made in Italy")}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
