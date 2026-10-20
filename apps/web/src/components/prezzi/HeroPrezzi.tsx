'use client';

import Link from '@/components/i18n/Link';
import { ArrowRight, ChevronRight, CreditCard, Lock, RefreshCw } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/*
  Hero della pagina Prezzi (foto Higgsfield in public/prezzi/). Testi solo con fatti veri: il Free ha i QR statici senza
  limiti, nessuna carta per registrarsi, disdetta quando si vuole, pagamenti
  con Stripe. Niente cifre: il prezzo vero sta nelle schede dei piani.
*/

const GARANZIE = [
  { icona: CreditCard, testo: 'Nessuna carta per iniziare' },
  { icona: RefreshCw, testo: 'Disdici quando vuoi' },
  { icona: Lock, testo: 'Pagamenti sicuri con Stripe' },
];

function Briciole({ chiaro }: { chiaro?: boolean }) {
  const tr = useT();
  return (
    <nav aria-label={tr("Percorso")} className={cn('flex items-center gap-1.5 text-label', chiaro ? 'text-white/60' : 'text-ink-muted')}>
      <Link href="/" className={cn('transition-colors', chiaro ? 'hover:text-white' : 'hover:text-ink')}>{tr("Home")}</Link>
      <ChevronRight size={13} aria-hidden />
      <span className={chiaro ? 'text-white' : 'text-ink'} aria-current="page">{tr("Prezzi")}</span>
    </nav>
  );
}

/* ------------------------------------------------------------------ B ---- */
/** Hero della pagina Prezzi: foto in un pannello con un blocco lime sfalsato dietro e la scheda dei tre piani. */
export function HeroPrezziB() {
  const tr = useT();
  return (
    <section className="overflow-hidden bg-canvas-soft">
      <div className="container-site grid grid-cols-1 items-center gap-12 py-12 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:py-12">
        <Reveal>
          <Briciole />
          <h1 className="mt-6 text-display-hero text-ink">
            {tr("Un prezzo chiaro")}{' '}<span className="text-ink-deep">{tr("per ogni attività.")}</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.5] text-ink lg:text-[20px]">
            {tr("Parti gratis con i QR statici senza limiti. Quando ti servono QR dinamici e statistiche, scegli il piano che fa per te.")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/registrati" variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr("Inizia gratis")}
            </ButtonLink>
            <ButtonLink to="#piani" variant="outline" size="lg">
              {tr("Confronta i piani")}
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {GARANZIE.map(({ icona: Icona, testo }) => (
              <li key={testo} className="flex items-center gap-2 rounded-pill bg-surface px-3.5 py-2 text-label font-semibold text-ink ring-1 ring-line">
                <Icona size={14} strokeWidth={2.4} className="text-ink-deep" aria-hidden />
                {tr(testo)}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120} className="relative mx-auto w-full max-w-[480px] lg:mr-0 lg:max-w-[376px]">
          <div aria-hidden className="absolute -top-5 -right-5 bottom-10 left-10 rounded-panel bg-yellow-500" />
          <div className="relative overflow-hidden rounded-panel shadow-[0_30px_60px_-30px_rgba(14,15,12,0.45)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- foto statica */}
            <img
              src="/prezzi/hero-vb.webp"
              width={960}
              height={1280}
              alt={tr("La titolare di un bar sorride dietro il bancone, accanto a un QR Code")}
              fetchPriority="high"
              className="block aspect-[4/5] w-full object-cover"
            />
          </div>
          <ul className="absolute -bottom-6 -left-4 w-[240px] rounded-[22px] bg-surface p-2 shadow-[0_24px_50px_-24px_rgba(14,15,12,0.45)] ring-1 ring-line sm:-left-12">
            {[
              { nome: 'Free', nota: 'Per provare' },
              { nome: 'Starter', nota: 'Per chi stampa davvero', evidenza: true },
              { nome: 'Pro', nota: 'Per chi cresce' },
            ].map((p) => (
              <li
                key={p.nome}
                className={cn('flex items-center justify-between rounded-[14px] px-3 py-2.5', p.evidenza && 'bg-yellow-100')}
              >
                <span>
                  <span className="block text-body font-semibold text-ink">{tr(p.nome)}</span>
                  <span className="block text-label text-ink-muted">{tr(p.nota)}</span>
                </span>
                {p.evidenza && <span className="rounded-pill bg-ink px-2 py-0.5 text-caption font-semibold text-yellow-500">{tr("Consigliato")}</span>}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
