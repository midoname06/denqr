'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  QrCode,
  ScanLine,
  ScrollText,
  ShieldAlert,
  Users,
  X,
  Construction,
  DatabaseBackup,
  Activity,
  CircleDollarSign,
  Gem,
  Layers,
  LifeBuoy,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { NavLink } from '@/components/site/NavLink';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useSession } from '@/hooks/useSession';
import { SessionePersa } from '@/components/dashboard/SessionePersa';
import { logout } from '@/services/authService';
import { cn } from '@/utils/cn';
import { puoStaff, type AreaStaff } from '@/lib/staff';

type Voce = { to: string; label: string; icon: LucideIcon; area: AreaStaff; end?: boolean };
type Sezione = { titolo: string; voci: Voce[] };

/** Sidebar a sezioni: ogni voce ha l'area del pannello che la sblocca. */
const SEZIONI: Sezione[] = [
  { titolo: 'Overview', voci: [{ to: '/admin', label: 'Panoramica', icon: LayoutDashboard, area: 'panoramica', end: true }] },
  {
    titolo: 'Clienti',
    voci: [
      { to: '/admin/utenti', label: 'Utenti', icon: Users, area: 'clienti' },
      { to: '/admin/organizzazioni', label: 'Organizzazioni', icon: Building2, area: 'clienti' },
    ],
  },
  {
    titolo: 'QR Platform',
    voci: [
      { to: '/admin/qr-code', label: 'QR Code', icon: QrCode, area: 'qr' },
      { to: '/admin/scansioni', label: 'Scansioni', icon: ScanLine, area: 'qr' },
    ],
  },
  {
    titolo: 'Business',
    voci: [
      { to: '/admin/abbonamenti', label: 'Abbonamenti', icon: Gem, area: 'abbonamenti' },
      { to: '/admin/pagamenti', label: 'Pagamenti', icon: CircleDollarSign, area: 'pagamenti' },
      { to: '/admin/piani', label: 'Piani', icon: Layers, area: 'piani' },
    ],
  },
  {
    titolo: 'Support',
    voci: [
      { to: '/admin/newsletter', label: 'Newsletter', icon: Mail, area: 'newsletter' },
      { to: '/admin/supporto', label: 'Supporto', icon: LifeBuoy, area: 'supporto' },
    ],
  },
  {
    titolo: 'System',
    voci: [
      { to: '/admin/audit', label: 'Registro attività', icon: ScrollText, area: 'audit' },
      { to: '/admin/monitoraggio', label: 'Monitoraggio', icon: Activity, area: 'monitoraggio' },
      { to: '/admin/backup', label: 'Backup', icon: DatabaseBackup, area: 'backup' },
      { to: '/admin/manutenzione', label: 'Manutenzione', icon: Construction, area: 'manutenzione' },
    ],
  },
  {
    titolo: 'Admin',
    voci: [
      { to: '/admin/staff', label: 'Staff & Permessi', icon: ShieldCheck, area: 'staff' },
      { to: '/admin/impostazioni', label: 'Impostazioni', icon: Settings, area: 'impostazioni' },
    ],
  },
];

/**
 * Shell del pannello di piattaforma. Volutamente distinta dalla dashboard
 * cliente: banda rossa in cima e sidebar più scura, così è sempre chiaro che
 * si stanno guardando i dati di *tutti* e non i propri.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { status, me, refresh } = useSession();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (status === 'error') {
    return <SessionePersa onRiprova={refresh} />;
  }

  if (status !== 'authenticated' || !me) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="size-8 animate-spin rounded-pill border-2 border-line-strong border-t-indigo-500" />
      </div>
    );
  }

  // Il vero controllo è lato server (403 su ogni rotta /admin): questo evita
  // solo di mostrare un'interfaccia che poi fallirebbe a ogni chiamata.
  if (!me.user.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <Card padding="lg" className="w-full max-w-[420px] text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-pill bg-red-100 text-red-500">
            <ShieldAlert size={22} strokeWidth={2} />
          </div>
          <h1 className="mt-4 text-[21px] font-extrabold text-ink">Area riservata</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
            Questo pannello è accessibile solo allo staff di DenQr. Se pensi che sia un errore,
            chiedi a un amministratore di abilitare il tuo account.
          </p>
          <ButtonLink to="/dashboard" variant="primary" size="lg" fullWidth className="mt-6">
            Torna alla dashboard
          </ButtonLink>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-90 flex w-64 flex-col bg-[#0A1622] p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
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

        <div className="mt-4 flex items-center gap-2 rounded-input bg-red-500/15 px-3 py-2">
          <ShieldAlert size={15} className="shrink-0 text-red-500" aria-hidden />
          <span className="text-[11.5px] font-bold tracking-[0.06em] text-red-500 uppercase">
            Pannello staff
          </span>
        </div>

        <nav aria-label="Amministrazione" className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1">
          {SEZIONI.map((sezione) => {
            const voci = sezione.voci.filter((v) => puoStaff(me.user.staffRole, v.area));
            if (voci.length === 0) return null;
            return (
              <div key={sezione.titolo}>
                <p className="mb-1.5 px-3 text-[10.5px] font-bold tracking-[0.12em] text-white/35 uppercase">
                  {sezione.titolo}
                </p>
                <ul className="space-y-0.5">
                  {voci.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-input px-3 py-2 text-[13px] font-medium transition-colors',
                            isActive
                              ? 'bg-white/10 text-white'
                              : 'text-white/70 hover:bg-white/5 hover:text-white',
                          )
                        }
                      >
                        <item.icon size={16} strokeWidth={1.9} aria-hidden />
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="mt-6 space-y-2">
          <ButtonLink
            to="/dashboard"
            variant="onDark"
            size="sm"
            fullWidth
            iconLeft={<ArrowLeft size={15} strokeWidth={2.5} />}
          >
            Dashboard cliente
          </ButtonLink>
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            className="text-white/70 hover:bg-white/5 hover:text-white"
            iconLeft={<LogOut size={15} strokeWidth={2.5} />}
            onClick={() => {
              void logout().then(() => router.replace('/login'));
            }}
          >
            Esci
          </Button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Chiudi menu"
          className="fixed inset-0 z-80 bg-navy-900/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="h-1 bg-red-500" aria-hidden />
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
            <span className="text-[13px] font-bold text-ink">Amministrazione</span>
            <Badge tone="red" className="hidden sm:inline-flex">
              Staff
            </Badge>
            <span className="ml-auto text-[12.5px] text-ink-muted">{me.user.email}</span>
          </div>
        </header>

        <main className="px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>
    </div>
  );
}
