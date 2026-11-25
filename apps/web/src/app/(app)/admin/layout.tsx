'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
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
  Tag,
} from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { NavLink } from '@/components/site/NavLink';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useSession } from '@/hooks/useSession';
import { SessionePersa } from '@/components/dashboard/SessionePersa';
import { logout } from '@/services/authService';
import { cn } from '@/utils/cn';
import { nomeRuolo, puoStaff, type AreaStaff } from '@/lib/staff';
import { AvvisiStaff, CampanellaStaff, Contatore, useNotificheStaff } from '@/components/admin/NotificheStaff';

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
      { to: '/admin/coupon', label: 'Coupon', icon: Tag, area: 'coupon' },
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

const CHIAVE_SEZIONI = 'admin.sidebar.sezioni';
const CHIAVE_COMPATTA = 'admin.sidebar.compatta';

function leggi<T>(chiave: string, fallback: T): T {
  try {
    const v = window.localStorage.getItem(chiave);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function scrivi(chiave: string, valore: unknown) {
  try {
    window.localStorage.setItem(chiave, JSON.stringify(valore));
  } catch {
    /* storage non disponibile: pazienza */
  }
}

function sezioneAttiva(pathname: string): string | null {
  for (const sezione of SEZIONI) {
    for (const v of sezione.voci) {
      if (v.end ? pathname === v.to : pathname === v.to || pathname.startsWith(`${v.to}/`)) return sezione.titolo;
    }
  }
  return null;
}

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
  const notifiche = useNotificheStaff(pathname, status === 'authenticated' && Boolean(me?.user.isAdmin));
  const contatoreVoce: Record<string, number> = {
    '/admin/utenti': notifiche.nuoviUtenti,
    '/admin/supporto': notifiche.nuoviTicket,
    '/admin/abbonamenti': notifiche.nuoviAbbonamenti,
  };

  /* Sidebar: sezioni richiudibili (quella della pagina corrente si apre da
     sola) e modalità compatta a sole icone. Entrambe ricordate nel browser. */
  const [compatta, setCompatta] = useState(false);
  const [aperte, setAperte] = useState<Record<string, boolean>>({});
  const attiva = useMemo(() => sezioneAttiva(pathname), [pathname]);

  useEffect(() => {
    setCompatta(leggi(CHIAVE_COMPATTA, false));
    setAperte(leggi<Record<string, boolean>>(CHIAVE_SEZIONI, {}));
  }, []);

  useEffect(() => {
    setOpen(false);
    if (attiva) setAperte((a) => (a[attiva] ? a : { ...a, [attiva]: true }));
  }, [pathname, attiva]);

  const toggleSezione = useCallback((titolo: string) => {
    setAperte((a) => {
      const next = { ...a, [titolo]: !a[titolo] };
      scrivi(CHIAVE_SEZIONI, next);
      return next;
    });
  }, []);

  const toggleCompatta = useCallback(() => {
    setCompatta((c) => {
      scrivi(CHIAVE_COMPATTA, !c);
      return !c;
    });
  }, []);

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
          <h1 className="mt-4 text-display-app text-ink">Area riservata</h1>
          <p className="mt-2 text-body leading-relaxed text-ink-muted">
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
          'fixed inset-y-0 left-0 z-90 flex flex-col bg-navy-900 transition-[transform,width] duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          compatta ? 'w-64 lg:w-[76px]' : 'w-64',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('flex items-center justify-between px-5 pt-5', compatta && 'lg:justify-center lg:px-0')}>
          <span className={cn(compatta && 'lg:hidden')}>
            <Logo size="sm" />
          </span>
          <button
            type="button"
            aria-label="Chiudi menu"
            className="p-1 text-white lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
          <button
            type="button"
            aria-label={compatta ? 'Allarga il menu' : 'Riduci il menu'}
            title={compatta ? 'Allarga il menu' : 'Riduci il menu'}
            className="hidden rounded-input p-1.5 text-white/50 transition-colors hover:bg-white/5 hover:text-white lg:block"
            onClick={toggleCompatta}
          >
            {compatta ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <div
          className={cn(
            'mx-5 mt-4 flex items-center gap-2 rounded-input bg-red-500/15 px-3 py-2',
            compatta && 'lg:mx-auto lg:size-9 lg:justify-center lg:px-0 lg:py-0',
          )}
          title="Pannello staff"
        >
          <ShieldAlert size={15} className="shrink-0 text-red-500" aria-hidden />
          <span className={cn('text-label font-bold tracking-[0.06em] text-red-500 uppercase', compatta && 'lg:hidden')}>
            Pannello staff
          </span>
        </div>

        <nav
          aria-label="Amministrazione"
          className={cn('no-scrollbar mt-4 flex-1 overflow-y-auto px-3', compatta ? 'space-y-1 lg:px-2' : 'space-y-1')}
        >
          {SEZIONI.map((sezione) => {
            const voci = sezione.voci.filter((v) => puoStaff(me.user.staffRole, v.area));
            if (voci.length === 0) return null;
            const unica = voci.length === 1 && sezione.voci.length === 1;
            const espansa = unica || Boolean(aperte[sezione.titolo]);
            const contieneAttiva = attiva === sezione.titolo;

            const lista = (
              <ul className={cn('space-y-0.5', compatta && 'lg:space-y-1')}>
                {voci.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      title={item.label}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-input px-3 py-2 text-body font-medium transition-colors',
                          compatta && 'lg:justify-center lg:px-0',
                          isActive
                            ? 'bg-yellow-500 text-navy-900 shadow-[0_6px_18px_-8px_rgba(253,179,18,0.8)]'
                            : 'text-white/70 hover:bg-white/5 hover:text-white',
                        )
                      }
                    >
                      <span className="relative shrink-0">
                        <item.icon size={17} strokeWidth={1.9} aria-hidden />
                        {compatta && (contatoreVoce[item.to] ?? 0) > 0 && (
                          <span className="absolute -top-1 -right-1 hidden size-2 rounded-pill bg-red-500 lg:block" aria-hidden />
                        )}
                      </span>
                      <span className={cn('truncate', compatta && 'lg:hidden')}>{item.label}</span>
                      <Contatore n={contatoreVoce[item.to] ?? 0} className={cn('ml-auto', compatta && 'lg:hidden')} />
                    </NavLink>
                  </li>
                ))}
              </ul>
            );

            if (unica) {
              return (
                <div key={sezione.titolo} className={cn(compatta && 'lg:border-b lg:border-white/10 lg:pb-1')}>
                  {lista}
                </div>
              );
            }

            return (
              <div key={sezione.titolo} className={cn(compatta && 'lg:border-b lg:border-white/10 lg:pb-1')}>
                <button
                  type="button"
                  aria-expanded={espansa}
                  onClick={() => toggleSezione(sezione.titolo)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-input px-3 py-1.5 text-caption font-bold tracking-[0.12em] uppercase transition-colors',
                    contieneAttiva ? 'text-yellow-500' : 'text-white/40 hover:text-white/70',
                    compatta && 'lg:hidden',
                  )}
                >
                  {sezione.titolo}
                  <ChevronDown
                    size={14}
                    aria-hidden
                    className={cn('transition-transform duration-200', espansa ? 'rotate-0' : '-rotate-90')}
                  />
                </button>
                <div
                  className={cn(
                    'grid transition-[grid-template-rows] duration-200 ease-out',
                    espansa ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                    compatta && 'lg:grid-rows-[1fr]',
                  )}
                >
                  <div className="overflow-hidden">{lista}</div>
                </div>
              </div>
            );
          })}
        </nav>

        <div className={cn('border-t border-white/10 p-3', compatta && 'lg:p-2')}>
          <div className={cn('mb-2 px-2', compatta && 'lg:hidden')}>
            <p className="truncate text-label font-semibold text-white">{me.user.name}</p>
            <p className="truncate text-label text-white/50">{nomeRuolo(me.user.staffRole)}</p>
          </div>
          <div className={cn('flex gap-1', compatta && 'lg:flex-col')}>
            <NavLink
              to="/dashboard"
              title="Dashboard cliente"
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-input px-3 py-2 text-label font-semibold text-white/70 transition-colors hover:bg-white/5 hover:text-white',
              )}
            >
              <ArrowLeft size={15} strokeWidth={2.5} aria-hidden />
              <span className={cn(compatta && 'lg:hidden')}>Dashboard</span>
            </NavLink>
            <button
              type="button"
              title="Esci"
              className="flex flex-1 items-center justify-center gap-2 rounded-input px-3 py-2 text-label font-semibold text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              onClick={() => {
                void logout().then(() => router.replace('/login'));
              }}
            >
              <LogOut size={15} strokeWidth={2.5} aria-hidden />
              <span className={cn(compatta && 'lg:hidden')}>Esci</span>
            </button>
          </div>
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
            <span className="text-body font-bold text-ink">Amministrazione</span>
            <Badge tone="red" className="max-sm:hidden">
              Staff
            </Badge>
            <span className="ml-auto hidden truncate text-label text-ink-muted sm:block">{me.user.email}</span>
            <div className="ml-auto sm:ml-0">
              <CampanellaStaff stato={notifiche} />
            </div>
          </div>
        </header>

        <main className="px-4 py-6 md:px-6 md:py-8">{children}</main>
        <AvvisiStaff stato={notifiche} />
      </div>
    </div>
  );
}
