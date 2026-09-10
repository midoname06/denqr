'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  CreditCard,
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldAlert,
  TrendingUp,
  Upload,
  User,
  X,
} from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { ConfermaEmailWall } from '@/components/dashboard/ConfermaEmailWall';
import { SessionePersa } from '@/components/dashboard/SessionePersa';
import { NavLink } from '@/components/site/NavLink';
import { ButtonLink } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Badge } from '@/components/ui/Badge';
import { NOTIFICATIONS } from '@/mock/account';
import { useSession } from '@/hooks/useSession';
import { logout } from '@/services/authService';
import { cn } from '@/utils/cn';

const NAV = [
  { to: '/dashboard', label: 'Panoramica', icon: LayoutDashboard, end: true },
  { to: '/dashboard/qr-code', label: 'I miei QR Code', icon: QrCode },
  { to: '/dashboard/analytics', label: 'Statistiche', icon: TrendingUp },
  { to: '/dashboard/cartelle', label: 'Cartelle', icon: FolderOpen },
  { to: '/dashboard/template', label: 'Template', icon: LayoutTemplate },
  { to: '/dashboard/bulk', label: 'Bulk QR', icon: Upload },
];

const NAV_SECONDARY = [
  { to: '/dashboard/fatturazione', label: 'Fatturazione', icon: CreditCard },
  { to: '/dashboard/impostazioni', label: 'Impostazioni', icon: Settings },
];

/** DashboardLayout — sidebar navy + header bianco, costruiti col DS dei mockup. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { status, me, refresh } = useSession();
  const unread = NOTIFICATIONS.filter((n) => n.unread).length;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Server irraggiungibile (non un 401): non è un logout, offriamo di riprovare.
  if (status === 'error') {
    return <SessionePersa onRiprova={refresh} />;
  }

  // In attesa della verifica sessione, o durante il redirect a /login,
  // non mostriamo la shell della dashboard con dati inesistenti.
  if (status !== 'authenticated' || !me) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="size-8 animate-spin rounded-pill border-2 border-line-strong border-t-indigo-500" />
      </div>
    );
  }

  // Nessun accesso alla dashboard finché l'email non è confermata.
  if (!me.user.emailVerified) {
    return <ConfermaEmailWall email={me.user.email} onRicontrolla={refresh} />;
  }

  const initials = me.user.name
    .split(' ')
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const dynamicQuota = me.entitlements.quotas.dynamic_qr;

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-90 flex w-64 flex-col bg-navy-900 p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <button
            type="button"
            aria-label="Chiudi menu"
            className="p-1 text-white lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <ButtonLink
          to="/genera"
          variant="primary"
          size="md"
          fullWidth
          className="mt-6"
          iconLeft={<Plus size={16} strokeWidth={2.5} />}
        >
          Nuovo QR Code
        </ButtonLink>

        <nav aria-label="Dashboard" className="mt-7 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.to}>
                <SidebarLink {...item} />
              </li>
            ))}
          </ul>

          <p className="mt-7 mb-2 px-3 text-[10.5px] font-bold tracking-[0.1em] text-white/40 uppercase">
            Account
          </p>
          <ul className="space-y-1">
            {NAV_SECONDARY.map((item) => (
              <li key={item.to}>
                <SidebarLink {...item} />
              </li>
            ))}
          </ul>

          {/* Scorciatoia al pannello di piattaforma: la vede solo lo staff. */}
          {me.user.isAdmin && (
            <>
              <p className="mt-7 mb-2 px-3 text-[10.5px] font-bold tracking-[0.1em] text-red-500 uppercase">
                Staff
              </p>
              <ul className="space-y-1">
                <li>
                  <SidebarLink to="/admin" label="Amministrazione" icon={ShieldAlert} />
                </li>
              </ul>
            </>
          )}
        </nav>

        {/* Riquadro piano e quota: allo staff di piattaforma non interessa
            "passa a un piano superiore" — hanno accesso a tutto dal pannello. */}
        {!me.user.isAdmin && (
          <div className="mt-6 rounded-card bg-white/5 p-4">
            <p className="text-[12px] font-bold text-white">
              Piano {me.entitlements.planName}
            </p>
            <p className="mt-1 text-[11.5px] text-white/60">
              {dynamicQuota.limit === null
                ? `${dynamicQuota.used} QR dinamici creati (illimitati)`
                : `${dynamicQuota.used} di ${dynamicQuota.limit} QR dinamici usati`}
            </p>
            {dynamicQuota.limit !== null && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-white/15">
                <div
                  className="h-full rounded-pill bg-yellow-500"
                  style={{
                    width: `${Math.min(100, (dynamicQuota.used / Math.max(1, dynamicQuota.limit)) * 100)}%`,
                  }}
                />
              </div>
            )}
            <ButtonLink to="/prezzi" variant="onDark" size="sm" fullWidth className="mt-3">
              {me.entitlements.planCode === 'free'
                ? 'Passa a un piano superiore'
                : 'Gestisci piano'}
            </ButtonLink>
          </div>
        )}
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Chiudi menu"
          className="fixed inset-0 z-80 bg-navy-900/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Contenuto */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-70 border-b border-line bg-surface">
          <div className="flex h-16 items-center gap-3 px-4 md:px-6">
            <button
              type="button"
              aria-label="Apri menu"
              className="p-1.5 text-ink lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>

            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative hidden max-w-xs flex-1 sm:block"
            >
              <label htmlFor="dash-search" className="sr-only">
                Cerca QR Code
              </label>
              <input
                id="dash-search"
                type="search"
                placeholder="Cerca QR Code…"
                className="h-10 w-full rounded-pill border border-line-strong bg-canvas pr-4 pl-9 text-[13px] focus:border-indigo-500 focus:outline-none"
              />
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle"
                aria-hidden
              />
            </form>

            <div className="ml-auto flex items-center gap-2">
              <Dropdown
                align="right"
                trigger={() => (
                  <span className="relative flex size-10 items-center justify-center rounded-pill text-ink transition-colors hover:bg-canvas">
                    <Bell size={18} />
                    {unread > 0 && (
                      <span className="absolute top-2 right-2.5 size-2 rounded-pill bg-red-500" />
                    )}
                    <span className="sr-only">Notifiche</span>
                  </span>
                )}
                items={NOTIFICATIONS.map((n) => ({
                  label: n.title,
                  onSelect: () => undefined,
                }))}
              />

              <Dropdown
                align="right"
                trigger={() => (
                  <span className="flex items-center gap-2.5 rounded-pill py-1.5 pr-3 pl-1.5 transition-colors hover:bg-canvas">
                    <span className="flex size-8 items-center justify-center rounded-pill bg-navy-900 text-[12px] font-bold text-white">
                      {initials || '?'}
                    </span>
                    <span className="hidden text-left sm:block">
                      <span className="block text-[12.5px] leading-tight font-bold text-ink">
                        {me.user.name}
                      </span>
                      <span className="block text-[11px] text-ink-muted">
                        {me.organization.name}
                      </span>
                    </span>
                    <Badge tone="yellow" className="hidden md:inline-flex">
                      {me.entitlements.planName}
                    </Badge>
                  </span>
                )}
                items={[
                  { label: 'Profilo', icon: <User size={15} /> },
                  {
                    label: 'Impostazioni',
                    icon: <Settings size={15} />,
                    onSelect: () => router.push('/dashboard/impostazioni'),
                  },
                  {
                    label: 'Esci',
                    icon: <LogOut size={15} />,
                    tone: 'danger',
                    divider: true,
                    onSelect: () => {
                      void logout().then(() => router.replace('/login'));
                    },
                  },
                ]}
              />
            </div>
          </div>
        </header>

        <main className="px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string;
  label: string;
  icon: typeof QrCode;
  end?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-input px-3 py-2.5 text-[13px] font-medium transition-colors',
          isActive
            ? 'bg-white/10 text-white'
            : 'text-white/70 hover:bg-white/5 hover:text-white',
        )
      }
    >
      <Icon size={17} strokeWidth={1.9} aria-hidden />
      {label}
    </NavLink>
  );
}
