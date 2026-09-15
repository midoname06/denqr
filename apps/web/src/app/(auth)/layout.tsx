import { Suspense } from 'react';
import Link from 'next/link';
import { BarChart3, Globe, QrCode, ShieldCheck, ShieldPlus } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { AuthTopLink } from '@/components/auth/AuthTopLink';

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/prezzi' },
  { label: 'About', to: '/chi-siamo' },
  { label: 'Risorse', to: '/risorse' },
  { label: 'Contatti', to: '/contatti' },
];

const PUNTI = [
  {
    icon: QrCode,
    title: 'QR Code Management',
    text: 'Crea, personalizza e gestisci i tuoi QR Code in pochi clic.',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    text: 'Monitora le scansioni e scopri il comportamento dei tuoi utenti.',
  },
  {
    icon: ShieldPlus,
    title: 'Secure Connections',
    text: 'I tuoi dati sono sempre protetti con la massima sicurezza.',
  },
];

/**
 * Layout login/registrazione: a sinistra il pannello navy con il claim e
 * l'illustrazione mano+telefono (`public/auth/login-hero.webp`), a destra
 * una superficie bianca e silenziosa con il form.
 *
 * L'illustrazione è pensata per stare accanto al testo, non sotto: da `lg`
 * (colonne strette) occupa solo i due terzi inferiori e sta più a destra, da
 * `xl` torna a tutta altezza. Il gradiente a sinistra tiene leggibile il
 * testo in entrambi i casi.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* ------------------------------------------------ pannello navy -- */}
      <aside className="relative hidden overflow-hidden bg-navy-900 text-white lg:block">
        <img
          src="/auth/login-hero.webp"
          alt=""
          aria-hidden
          className="pointer-events-none absolute right-[-14%] bottom-0 h-[72%] w-auto max-w-none object-contain object-right-bottom [mask-image:linear-gradient(to_bottom,transparent,black_22%)] xl:right-[-9%] xl:h-full xl:[mask-image:none]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-navy-900 via-navy-900/80 to-transparent"
        />

        <div className="relative flex h-full flex-col px-9 py-8 xl:px-12 xl:py-10">
          <header className="flex h-10 items-center gap-10">
            <Logo />
            <nav aria-label="Sito" className="hidden items-center gap-7 xl:flex">
              {NAV.map((l, i) => (
                <Link
                  key={l.to}
                  href={l.to}
                  className={
                    i === 0
                      ? 'border-b-2 border-yellow-500 pb-1 text-[14px] font-semibold text-white'
                      : 'text-[14px] font-medium text-white/80 transition-colors hover:text-white'
                  }
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </header>

          <div className="my-auto max-w-[420px] py-10">
            <span className="inline-flex items-center gap-2 rounded-pill border border-white/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.1em] text-white uppercase">
              <ShieldCheck size={14} className="text-yellow-500" aria-hidden />
              Sicuro e affidabile
            </span>

            <h2 className="mt-6 text-[40px] leading-[1.05] font-black tracking-[-0.015em] text-balance xl:text-[50px]">
              Secure QR solutions,
              <span className="block text-yellow-500">everywhere.</span>
            </h2>

            <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-white/85">
              Gestisci i tuoi QR Code, monitora le statistiche e accedi a tutti i tuoi
              progetti, in modo semplice e sicuro, ovunque nel mondo.
            </p>

            <ul className="mt-9 space-y-5">
              {PUNTI.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-4">
                  <span
                    className="flex size-12 shrink-0 items-center justify-center rounded-pill border-2 border-yellow-500 text-yellow-500"
                    aria-hidden
                  >
                    <Icon size={21} strokeWidth={1.9} />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[15px] font-bold">{title}</span>
                    <span className="mt-0.5 block max-w-[250px] text-[13px] leading-relaxed text-white/80">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex items-start gap-3 border-t border-white/15 pt-6">
              <Globe size={17} className="mt-0.5 shrink-0 text-yellow-500" aria-hidden />
              <span>
                <span className="block text-[10.5px] font-bold tracking-[0.12em] text-white/85 uppercase">
                  Trusted worldwide
                </span>
                <span className="mt-0.5 block max-w-[260px] text-[12.5px] leading-relaxed text-white/70">
                  For businesses, creators and professionals in over 100 countries.
                </span>
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------ pannello chiaro -- */}
      <main className="relative flex flex-col overflow-hidden bg-surface px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
        {/* Un solo elemento decorativo, discreto: l'orbita gialla che
            richiama quelle dell'illustrazione. Niente trame né frammenti. */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-pill border border-yellow-500/25"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-24 -bottom-24 size-[300px] rounded-pill border border-yellow-500/15"
        />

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
