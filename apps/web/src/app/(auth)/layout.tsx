import { Suspense } from 'react';
import Link from 'next/link';
import { BarChart3, QrCode, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { AuthTopLink } from '@/components/auth/AuthTopLink';

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/prezzi' },
  { label: 'About', to: '/chi-siamo' },
  { label: 'Risorse', to: '/risorse' },
  { label: 'Contatti', to: '/contatti' },
];

/* Solo cose che il prodotto fa davvero: niente numeri di paesi o clienti. */
const PUNTI = [
  {
    icon: QrCode,
    title: 'Tutti i tuoi QR Code',
    text: 'Crea, modifica e organizza in cartelle, anche dopo la stampa.',
  },
  {
    icon: BarChart3,
    title: 'Statistiche delle scansioni',
    text: 'Quando, dove e da quale dispositivo vengono letti.',
  },
  {
    icon: ShieldCheck,
    title: 'Accesso protetto',
    text: 'Password cifrate e accesso con Google, se preferisci.',
  },
];

/**
 * Layout login/password: a sinistra il pannello scuro del design system
 * (nero-oliva, accento lime) con il ritaglio mano+QR, a destra il form su
 * fondo sabbia con la card bianca.
 *
 * La foto è un ritaglio senza testo (`page-hero/base.webp`): il sito sarà
 * multilingue, quindi nessuna scritta dentro le immagini. Prima c'era
 * `auth/login-hero.webp`, navy e oro, con una frase italiana impressa.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* ------------------------------------------------ pannello scuro -- */}
      <aside className="relative hidden overflow-hidden bg-navy-900 text-white lg:block">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-32 bottom-[-12%] size-[620px] rounded-full bg-yellow-500/18 blur-3xl"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- ritaglio statico, dimensioni note */}
        <img
          src="/page-hero/base.webp"
          width={900}
          height={843}
          alt=""
          aria-hidden
          className="pointer-events-none absolute right-[-4%] bottom-0 h-[44%] w-auto max-w-none"
        />

        <div className="relative flex h-full flex-col px-9 py-8 xl:px-12 xl:py-10">
          <header className="flex h-10 items-center gap-10">
            <Logo />
            <nav aria-label="Sito" className="hidden items-center gap-7 xl:flex">
              {NAV.map((l) => (
                <Link
                  key={l.to}
                  href={l.to}
                  className="text-[14px] font-medium text-white/75 transition-colors hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </header>

          <div className="max-w-[540px] pt-12 xl:pt-16">
            <h2 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance xl:text-[52px]">
              I tuoi QR Code,
              <span className="block text-yellow-500">sempre sotto controllo.</span>
            </h2>

            <ul className="mt-9 space-y-5">
              {PUNTI.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-4">
                  <span
                    className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-navy-900"
                    aria-hidden
                  >
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[15px] font-bold">{title}</span>
                    <span className="mt-0.5 block max-w-[260px] text-[13px] leading-relaxed text-white/75">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------ pannello chiaro -- */}
      <main className="relative flex flex-col overflow-hidden bg-canvas-soft px-5 py-6 sm:px-8 lg:px-10 lg:py-8">

        <div className="relative flex h-10 items-center justify-between">
          <div className="lg:hidden">
            <Logo tone="light" />
          </div>
          {/* Da `lg` la card non ripete il link: sta qui, in alto a destra. */}
          <div className="ml-auto hidden lg:block">
            <Suspense fallback={null}>
              <AuthTopLink />
            </Suspense>
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-10">
          <div className="animate-fade-up w-full max-w-[440px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
