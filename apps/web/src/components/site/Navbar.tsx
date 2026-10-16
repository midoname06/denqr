'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ricordaPagina } from '@/lib/ritorno';
import { CircleUserRound, House, Menu, Smartphone, Tag, X } from 'lucide-react';
import { AlberoAccount, MenuAccount } from './MenuAccount';
import { Logo } from './Logo';
import { NavLink } from './NavLink';
import { ButtonLink } from '@/components/ui/Button';
import { BarraApp } from '@/components/pwa/BarraApp';
import { InstallaApp } from '@/components/pwa/InstallaApp';
import { useSession } from '@/hooks/useSession';
import { logout } from '@/services/authService';
import { cn } from '@/utils/cn';

// Niente più pagina "Servizi": ogni tipo di QR si crea dalla home
// (riga di icone + builder), che resta l'unico punto d'ingresso.
const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'DenQr Page', to: '/denqr-page' },
  { label: 'Prezzi', to: '/prezzi' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'About', to: '/chi-siamo' },
  { label: 'Risorse', to: '/risorse' },
  { label: 'Contatti', to: '/contatti' },
];

/**
 * Navbar — barra bianca del design system (`nav-bar`): logo · link in
 * 14px semibold (attivo = pill sabbia) · ricerca · Accedi · pill lime
 * Registrati. Sta sopra l'hero sabbia: il contrasto bianco/sabbia fa da
 * bordo. Sotto `lg` diventa un drawer.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // "Torna dove eri": login e registrazione riportano qui, non in dashboard.
  useEffect(() => {
    ricordaPagina(`${pathname}${window.location.search}${window.location.hash}`);
  }, [pathname]);
  // `redirect: false`: sul sito pubblico non si viene mai buttati al login,
  // serve solo a sapere se mostrare "Accedi" o "Vai alla dashboard".
  const { status, me } = useSession({ redirect: false });
  const loggato = status === 'authenticated' && !!me;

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
    <>
    <header className="sticky top-0 z-90 border-b border-line bg-surface">
      <div className="container-site flex h-nav items-center gap-4">
        <Logo tone="light" />

        {/* Navigazione desktop */}
        <nav aria-label="Principale" className="ml-2 hidden items-center gap-0.5 lg:flex xl:ml-8 xl:gap-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-pill px-2.5 py-2.5 text-body font-semibold whitespace-nowrap transition-colors xl:px-4 xl:text-body-lg',
                  isActive ? 'bg-canvas-soft text-ink' : 'text-ink hover:bg-canvas-soft',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>


        <div className="ml-auto flex items-center gap-3">
          {loggato && me ? (
            <div className="hidden sm:block">
              <MenuAccount me={me} onEsci={() => void esci()} />
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-pill px-3 py-2 text-body font-semibold text-ink transition-colors hover:bg-canvas-soft sm:block xl:text-body-lg"
              >
                Accedi
              </Link>
              <ButtonLink
                to="/registrati"
                size="md"
                variant="primary"
                className="hidden sm:inline-flex"
              >
                Registrati
              </ButtonLink>
            </>
          )}

          <button
            type="button"
            className="-mr-2 flex size-11 items-center justify-center text-ink lg:hidden"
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
        <div className="animate-fade-up overflow-y-auto overscroll-contain border-t border-line bg-surface max-h-[calc(100dvh-var(--spacing-nav))] lg:hidden">
          <nav aria-label="Mobile" className="container-site spazio-barra-app flex flex-col pt-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'border-b border-line py-3.5 text-body-lg font-semibold',
                    isActive ? 'text-ink-deep' : 'text-ink',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              href="/genera"
              className="border-b border-line py-3.5 text-body-lg font-semibold text-ink"
            >
              Tipi di QR Code
            </Link>
            {loggato && me ? (
              <div className="mt-5 rounded-[20px] border border-line p-1.5">
                <AlberoAccount me={me} onEsci={() => void esci()} />
              </div>
            ) : (
              <div className="mt-5 flex gap-3">
                <ButtonLink to="/login" variant="outline" size="md" fullWidth>
                  Accedi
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

    {/* Su telefono il sito si usa come un'app: barra in basso col pulsante
        per creare un QR al centro, e l'invito a installarlo. */}
    <BarraApp
      crea={{ to: '/genera', label: 'Crea' }}
      voci={[
        { label: 'Home', icon: House, to: '/', end: true },
        { label: 'Pagina', icon: Smartphone, to: '/denqr-page' },
        { label: 'Prezzi', icon: Tag, to: '/prezzi', anche: ['/checkout'] },
        loggato
          ? { label: 'Account', icon: CircleUserRound, to: '/dashboard' }
          : { label: 'Accedi', icon: CircleUserRound, to: '/login', anche: ['/registrati'] },
      ]}
    />
    <InstallaApp />
    </>
  );
}
