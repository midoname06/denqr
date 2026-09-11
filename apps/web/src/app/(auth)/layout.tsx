import Link from 'next/link';
import { BarChart3, Globe, QrCode, ShieldCheck, ShieldPlus } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { AuthTopLink } from '@/components/auth/AuthTopLink';
import { QrPreview } from '@/components/qr/QrPreview';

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
 * Layout login/registrazione, ricalcato dal mockup: a sinistra pannello navy
 * con navigazione, claim, tre punti di forza e l'illustrazione mano+telefono
 * (generata, `public/auth/login-hero.webp`); a destra fondo chiaro con
 * decorazioni (puntini, orbite gialle, QR sfumato) e la card del form.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* ------------------------------------------------ pannello navy -- */}
      <aside className="relative hidden overflow-hidden bg-navy-900 text-white lg:block">
        {/* Illustrazione ancorata in basso a destra; il gradiente a sinistra
            tiene leggibile il testo sopra il globo. */}
        <img
          src="/auth/login-hero.webp"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -right-[9%] h-full w-auto max-w-none object-cover object-right-bottom"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-900 via-navy-900/85 to-transparent"
          style={{ width: '66%' }}
        />

        <div className="relative flex h-full flex-col p-10 xl:p-12">
          <header className="flex items-center gap-10">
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

          <div className="my-auto max-w-[440px] py-12">
            <span className="inline-flex items-center gap-2 rounded-pill border border-white/25 px-4 py-1.5 text-[11px] font-bold tracking-[0.12em] text-white uppercase">
              <ShieldCheck size={14} className="text-yellow-500" aria-hidden />
              Sicuro e affidabile
            </span>

            <h2 className="mt-6 text-[44px] leading-[1.05] font-black tracking-[-0.01em] xl:text-[50px]">
              Secure QR solutions,
              <span className="block text-yellow-500">everywhere.</span>
            </h2>

            <p className="mt-5 max-w-[400px] text-[15.5px] leading-relaxed text-white/85">
              Gestisci i tuoi QR Code, monitora le statistiche e accedi a tutti i tuoi
              progetti, in modo semplice e sicuro, ovunque nel mondo.
            </p>

            <ul className="mt-9 space-y-6">
              {PUNTI.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-5">
                  <span
                    className="flex size-14 shrink-0 items-center justify-center rounded-pill border-2 border-yellow-500 text-yellow-500"
                    aria-hidden
                  >
                    <Icon size={24} strokeWidth={1.9} />
                  </span>
                  <span>
                    <span className="block text-[16px] font-bold">{title}</span>
                    <span className="mt-1 block max-w-[240px] text-[13px] leading-relaxed text-white/80">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex items-start gap-3 pl-24">
              <Globe size={18} className="mt-0.5 shrink-0 text-white/70" aria-hidden />
              <span>
                <span className="block text-[10.5px] font-bold tracking-[0.14em] text-white/80 uppercase">
                  Trusted worldwide
                </span>
                <span className="mt-1 block max-w-[240px] text-[12px] leading-relaxed text-white/70">
                  For businesses, creators and professionals in over 100 countries.
                </span>
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------ pannello chiaro -- */}
      <main className="relative flex flex-col overflow-hidden bg-[#F5F7FA] px-5 py-6 sm:px-8">
        {/* Decorazioni: trama a puntini, orbite gialle, QR sfumati. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(#0C1B29 0.9px, transparent 0.9px)',
            backgroundSize: '14px 14px',
            maskImage:
              'radial-gradient(ellipse 55% 45% at 78% 28%, #000 0%, transparent 70%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 55% 45% at 78% 28%, #000 0%, transparent 70%)',
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 size-[420px] rounded-pill border border-yellow-500/50"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -top-10 -right-10 size-[300px] rounded-pill border border-yellow-500/35"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-28 size-[360px] rounded-pill border border-yellow-500/45"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -left-16 size-[240px] rounded-pill border border-yellow-500/30"
        />
        <div aria-hidden className="pointer-events-none absolute right-6 bottom-6 opacity-[0.08]">
          <QrPreview payload="denqr" size={150} showBrackets={false} />
        </div>
        <div aria-hidden className="pointer-events-none absolute top-24 left-4 opacity-[0.06]">
          <QrPreview payload="denqr-auth" size={90} showBrackets={false} />
        </div>

        <div className="relative flex items-center justify-between">
          <div className="lg:hidden">
            <Logo tone="light" />
          </div>
          <div className="ml-auto">
            <AuthTopLink />
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[520px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
