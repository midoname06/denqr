'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ricordaPagina } from '@/lib/ritorno';
import { LayoutDashboard, LogOut, Menu, Search, ShieldAlert, X } from 'lucide-react';
import { Logo } from './Logo';
import { NavLink } from './NavLink';
import { ButtonLink } from '@/components/ui/Button';
import { useSession } from '@/hooks/useSession';
import { logout } from '@/services/authService';
import { cn } from '@/utils/cn';

// Niente più pagina "Servizi": ogni tipo di QR si crea dalla home
// (riga di icone + builder), che resta l'unico punto d'ingresso.
const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/prezzi' },
  { label: 'About', to: '/chi-siamo' },
  { label: 'Risorse', to: '/risorse' },
  { label: 'Contatti', to: '/contatti' },
];

/**
 * Navbar — barra navy alta 76px dei mockup:
 * logo · link MAIUSCOLI (attivo = pill con bordo bianco) · ricerca ·
 * LOGIN · pill gialla REGISTRATI. Sotto `lg` diventa un drawer.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const pathname = usePathname();

  // "Torna dove eri": login e registrazione riportano qui, non in dashboard.
  useEffect(() => {
    ricordaPagina(`${pathname}${window.location.search}${window.location.hash}`);
  }, [pathname]);
  // `redirect: false`: sul sito pubblico non si viene mai buttati al login,
  // serve solo a sapere se mostrare "Accedi" o "Vai alla dashboard".
  const { status, me } = useSession({ redirect: false });
  const loggato = status === 'authenticated' && !!me;
  const casa = me?.user.isAdmin ? '/admin' : '/dashboard';

  async function esci() {
    await logout();
    // Ricarica pulita: `useSession` verifica solo al montaggio, un semplice
    // cambio di rotta lo lascerebbe con lo stato "loggato" appena svuotato.
    window.location.assign('/');
  }

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-90 bg-navy-900">
      <div className="container-site flex h-nav items-center gap-4">
        <Logo />

        {/* Navigazione desktop */}
        <nav aria-label="Principale" className="ml-6 hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-pill border px-4 py-2 text-[12.5px] font-semibold tracking-[0.04em] uppercase transition-colors',
                  isActive
                    ? 'border-white/70 text-white'
                    : 'border-transparent text-white/85 hover:text-white',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Ricerca */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="relative ml-auto hidden md:block"
        >
          <label htmlFor="site-search" className="sr-only">
            Cerca nel sito
          </label>
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca..."
            className="h-10 w-44 rounded-pill bg-white pr-10 pl-4 text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none lg:w-52"
          />
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink"
            aria-hidden
          />
        </form>

        <div className="ml-auto flex items-center gap-3 md:ml-4">
          {loggato ? (
            <>
              <button
                type="button"
                onClick={() => void esci()}
                className="hidden items-center gap-1.5 text-[12.5px] font-semibold tracking-[0.04em] text-white/85 uppercase transition-colors hover:text-yellow-500 sm:flex"
              >
                <LogOut size={14} strokeWidth={2.5} aria-hidden />
                Esci
              </button>
              <ButtonLink
                to={casa}
                size="sm"
                variant="primary"
                className="hidden sm:inline-flex"
                iconLeft={
                  me?.user.isAdmin ? <ShieldAlert size={15} /> : <LayoutDashboard size={15} />
                }
              >
                {me?.user.isAdmin ? 'Pannello staff' : 'Dashboard'}
              </ButtonLink>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-[12.5px] font-semibold tracking-[0.04em] text-white uppercase transition-colors hover:text-yellow-500 sm:block"
              >
                Login
              </Link>
              <ButtonLink
                to="/registrati"
                size="sm"
                variant="primary"
                className="hidden sm:inline-flex"
              >
                Registrati
              </ButtonLink>
            </>
          )}

          <button
            type="button"
            className="p-1.5 text-white lg:hidden"
            aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="animate-fade-up border-t border-navy-600 bg-navy-900 lg:hidden">
          <nav aria-label="Mobile" className="container-site flex flex-col py-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'border-b border-navy-600 py-3.5 text-[14px] font-semibold tracking-[0.04em] uppercase',
                    isActive ? 'text-yellow-500' : 'text-white',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              href="/genera"
              className="border-b border-navy-600 py-3.5 text-[14px] font-semibold tracking-[0.04em] text-white uppercase"
            >
              Tipi di QR Code
            </Link>
            {loggato ? (
              <div className="mt-5 flex flex-col gap-3">
                <ButtonLink to={casa} variant="primary" size="md" fullWidth>
                  {me?.user.isAdmin ? 'Pannello staff' : 'Vai alla dashboard'}
                </ButtonLink>
                <ButtonLink
                  to="/"
                  variant="onDark"
                  size="md"
                  fullWidth
                  iconLeft={<LogOut size={15} strokeWidth={2.5} />}
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    void esci();
                  }}
                >
                  Esci
                </ButtonLink>
              </div>
            ) : (
              <div className="mt-5 flex gap-3">
                <ButtonLink to="/login" variant="onDark" size="md" fullWidth>
                  Login
                </ButtonLink>
                <ButtonLink to="/registrati" variant="primary" size="md" fullWidth>
                  Registrati
                </ButtonLink>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
