'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  ClipboardList,
  CreditCard,
  FolderOpen,
  Files,
  LayoutDashboard,
  Lightbulb,
  CircleHelp,
  KeyRound,
  Vote,
  LifeBuoy,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  QrCode,
  Search,
  Settings,
  Smartphone,
  ShieldAlert,
  Trash2,
  TrendingUp,
  Upload,
  User,
  UtensilsCrossed,
  X,
  Code2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { ConfermaEmailWall } from '@/components/dashboard/ConfermaEmailWall';
import { SessionePersa } from '@/components/dashboard/SessionePersa';
import { NavLink } from '@/components/site/NavLink';
import { ButtonLink } from '@/components/ui/Button';
import { BarraApp } from '@/components/pwa/BarraApp';
import { InstallaApp } from '@/components/pwa/InstallaApp';
import { Dropdown } from '@/components/ui/Dropdown';
import { Badge } from '@/components/ui/Badge';
import { NOTIFICATIONS } from '@/mock/account';
import { annunciaProfiloAggiornato, useSession } from '@/hooks/useSession';
import { aggiornaLingua } from '@/services/meService';
import { logout } from '@/services/authService';
import { listQrCodes } from '@/services/qrCodesService';
import { QR_TYPES_BY_ID } from '@/mock/qrTypes';
import type { QrCodeRecord } from '@/types/qr';
import { QR_CAMBIATI } from '@/lib/eventi';
import { cn } from '@/utils/cn';
import { LinguaAccount } from '@/components/dashboard/LinguaAccount';
import { CookieBanner } from '@/components/site/CookieBanner';
import { LINGUA_BASE, eLingua, percorsoInLingua } from '@/i18n/lingue';
import { useLingua, useT } from '@/i18n/Traduzioni';

/* `tipo`: la voce compare solo se l'utente ha almeno un QR di quel tipo (o è
   già su quella pagina), come su QR Tiger: niente sezioni vuote nel menu.
   `funzione`: la voce compare solo se il piano la include (Bulk QR: da Starter). */
const NAV: { to: string; label: string; icon: LucideIcon; end?: boolean; tipo?: string; funzione?: string }[] = [
  { to: '/dashboard', label: 'Panoramica', icon: LayoutDashboard, end: true },
  { to: '/dashboard/qr-code', label: 'I miei QR Code', icon: QrCode },
  { to: '/dashboard/menu', label: 'Menu digitale', icon: UtensilsCrossed, tipo: 'menu' },
  { to: '/dashboard/pagine', label: 'DenQr Page', icon: Smartphone, tipo: 'denqrpage' },
  { to: '/dashboard/moduli', label: 'DenQr Form', icon: ClipboardList, tipo: 'denqrform' },
  { to: '/dashboard/idealab', label: 'IdeaLab', icon: Lightbulb },
  { to: '/dashboard/quiz', label: 'Quiz', icon: CircleHelp },
  { to: '/dashboard/lost', label: 'DenQr Lost', icon: KeyRound },
  { to: '/dashboard/vote', label: 'DenQr Vote', icon: Vote },
  { to: '/dashboard/analytics', label: 'Statistiche', icon: TrendingUp },
  { to: '/dashboard/cartelle', label: 'Cartelle', icon: FolderOpen },
  { to: '/dashboard/file', label: 'I miei file', icon: Files },
  { to: '/dashboard/bulk', label: 'Bulk QR', icon: Upload, funzione: 'bulk' },
];

const NAV_SECONDARY = [
  { to: '/dashboard/cestino', label: 'Cestino', icon: Trash2 },
  { to: '/dashboard/sviluppatori', label: 'API & Webhook', icon: Code2 },
  { to: '/dashboard/fatturazione', label: 'Fatturazione', icon: CreditCard },
  { to: '/dashboard/supporto', label: 'Supporto', icon: LifeBuoy },
  { to: '/dashboard/impostazioni', label: 'Impostazioni', icon: Settings },
];


/** DashboardLayout — sidebar navy + header bianco, costruiti col DS dei mockup. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // `useSearchParams` nella shell vuole un confine Suspense (Next 15).
  return (
    <Suspense fallback={null}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const sessione = useSession();
  const locale = sessione.me?.user.locale;

  /* Arrivo dal sito in un'altra lingua (`/dashboard?lingua=de`, come
     `app.qrcode-tiger.com/it`): la lingua dell'account diventa quella, poi il
     parametro sparisce dall'indirizzo. */
  const utente = sessione.me?.user;
  useEffect(() => {
    if (!utente) return;
    const url = new URL(window.location.href);
    const richiesta = url.searchParams.get('lingua');
    if (!richiesta) return;
    url.searchParams.delete('lingua');
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    if (!eLingua(richiesta) || richiesta === utente.locale) return;
    aggiornaLingua(richiesta)
      .then(() => annunciaProfiloAggiornato())
      .catch(() => undefined);
  }, [utente]);
  return (
    <LinguaAccount lingua={eLingua(locale) ? locale : LINGUA_BASE}>
      <Guscio sessione={sessione}>{children}</Guscio>
      <CookieBanner />
    </LinguaAccount>
  );
}

function Guscio({ sessione, children }: { sessione: ReturnType<typeof useSession>; children: React.ReactNode }) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const lingua = useLingua();
  const searchParams = useSearchParams();
  const { status, me, refresh } = sessione;
  const unread = NOTIFICATIONS.filter((n) => n.unread).length;
  const [ricerca, setRicerca] = useState('');

  /* Conteggi per tipo sotto "I miei QR Code", come QR Tiger: si vede a
     colpo d'occhio cosa si ha, e un clic filtra la lista. */
  const [perTipo, setPerTipo] = useState<{ id: string; n: number }[]>([]);
  const caricaConteggi = useCallback(() => {
    listQrCodes()
      .then((tutti: QrCodeRecord[]) => {
        const m = new Map<string, number>();
        for (const q of tutti) m.set(q.typeId, (m.get(q.typeId) ?? 0) + 1);
        setPerTipo([...m.entries()].map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (status !== 'authenticated') return;
    caricaConteggi();
    window.addEventListener(QR_CAMBIATI, caricaConteggi);
    return () => window.removeEventListener(QR_CAMBIATI, caricaConteggi);
  }, [status, caricaConteggi]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const tipoAttivo = pathname === '/dashboard/qr-code' ? searchParams.get('tipo') : null;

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

  /* Editor del modulo (nuovo o esistente): pagina dedicata a tutta larghezza,
     senza il menu della dashboard, come l'editor di QR Tiger. Elenco e
     modelli restano nella dashboard. */
  if (/^\/dashboard\/moduli\/(?!modelli\/?$)[^/]+\/?$/.test(pathname)) {
    return (
      <div className="min-h-screen bg-canvas">
        <header className="sticky top-0 z-70 border-b border-line bg-surface">
          <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-4 px-4 md:px-8">
            <Logo size="sm" tone="light" />
            <span className="hidden h-6 w-px bg-line sm:block" aria-hidden />
            <ButtonLink to="/dashboard/moduli" variant="outline" size="sm" className="shrink-0 whitespace-nowrap" iconLeft={<ArrowLeft size={14} />}>
              <span className="sm:hidden">{tr("Moduli")}</span>
              <span className="hidden sm:inline">{tr("I miei moduli")}</span>
            </ButtonLink>
            <div className="ml-auto flex items-center gap-2.5">
              <span className="hidden text-right sm:block">
                <span className="block text-label leading-tight font-bold text-ink">{me.user.name}</span>
                <span className="block text-label text-ink-muted">{me.organization.name}</span>
              </span>
              <span className="flex size-9 items-center justify-center rounded-pill bg-navy-900 text-label font-bold text-white">{initials || '?'}</span>
              <Badge tone="yellow" className="max-md:hidden">{tr(me.entitlements.planName)}</Badge>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1800px] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    );
  }

  return (
    <div className="spazio-barra-app min-h-screen bg-canvas lg:flex lg:pb-0">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-90 flex w-64 flex-col bg-navy-900 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <button
            type="button"
            aria-label={tr("Chiudi menu")}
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
          /* La barra è larga 256px: l'etichetta tradotta ("Nouveau QR Code", "Nuevo código QR") sta su una riga
             con il corpo 16px; se una lingua è più lunga il pulsante cresce in altezza invece di far uscire il testo. */
          className="mt-6 h-auto! min-h-11 px-4! py-2.5 text-center text-body! leading-tight text-balance"
          iconLeft={<Plus size={16} strokeWidth={2.5} className="shrink-0" />}
        >
          {tr("Nuovo QR Code")}
        </ButtonLink>

        <nav aria-label={tr("Dashboard")} className="no-scrollbar mt-7 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {NAV.filter(
              (item) =>
                (!item.tipo || perTipo.some((t) => t.id === item.tipo) || pathname.startsWith(item.to)) &&
                (!item.funzione || (me.entitlements?.features as Record<string, unknown> | undefined)?.[item.funzione] === true),
            ).map(({ tipo: _tipo, funzione: _funzione, ...item }) => (
              <li key={item.to}>
                <SidebarLink {...item} />
                {item.to === '/dashboard/qr-code' && perTipo.length > 0 && (
                  <ul className="mt-1 mb-2 ml-4 space-y-0.5 border-l border-white/10 pl-2">
                    {/* Al massimo 8 tipi: oltre, la sidebar diventerebbe una
                        seconda pagina. Gli altri si raggiungono dalla lista. */}
                    {perTipo.slice(0, 8).map(({ id, n }) => {
                      const tipo = QR_TYPES_BY_ID.get(id);
                      const Icona = tipo?.icon ?? QrCode;
                      const attivo = tipoAttivo === id;
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => router.push(`/dashboard/qr-code?tipo=${encodeURIComponent(id)}`)}
                            aria-current={attivo ? 'page' : undefined}
                            className={cn(
                              'flex w-full items-center gap-2.5 rounded-input px-2.5 py-1.5 text-left text-label transition-colors',
                              attivo
                                ? 'bg-white/10 font-semibold text-white'
                                : 'text-white/60 hover:bg-white/5 hover:text-white',
                            )}
                          >
                            <Icona size={14} strokeWidth={2} aria-hidden className="shrink-0" />
                            <span className="flex-1 truncate">{tr(tipo?.name) ?? tr(id)}</span>
                            <span
                              className={cn(
                                'min-w-5 rounded-pill px-1.5 py-px text-center text-caption font-bold',
                                attivo ? 'bg-yellow-500 text-navy-900' : 'bg-white/10 text-white/70',
                              )}
                            >
                              {tr(n)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                    {perTipo.length > 8 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => router.push('/dashboard/qr-code')}
                          className="w-full rounded-input px-2.5 py-1.5 text-left text-label text-white/50 hover:text-white"
                        >
                          + {perTipo.length - 8}{' '}{tr("altri tipi")}
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          <p className="mt-7 mb-2 px-3 text-caption font-bold tracking-[0.1em] text-white/40 uppercase">
            {tr("Account")}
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
              <p className="mt-7 mb-2 px-3 text-caption font-bold tracking-[0.1em] text-red-500 uppercase">
                {tr("Staff")}
              </p>
              <ul className="space-y-1">
                <li>
                  <SidebarLink to="/admin" label={tr("Amministrazione")} icon={ShieldAlert} />
                </li>
              </ul>
            </>
          )}
        </nav>

        {/* Il riquadro "piano e quota" che stava qui è ora il primo dei tre
            riquadri della Panoramica: qui restava un doppione nascosto in
            fondo, sotto la piega su ogni portatile. */}
      </aside>

      {open && (
        <button
          type="button"
          aria-label={tr("Chiudi menu")}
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
              aria-label={tr("Apri menu")}
              className="p-1.5 text-ink lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>

            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                const q = ricerca.trim();
                router.push(q ? `/dashboard/qr-code?q=${encodeURIComponent(q)}` : '/dashboard/qr-code');
              }}
              className="relative hidden max-w-xs flex-1 sm:block"
            >
              <label htmlFor="dash-search" className="sr-only">
                {tr("Cerca QR Code")}
              </label>
              <input
                id="dash-search"
                type="search"
                value={ricerca}
                onChange={(e) => setRicerca(e.target.value)}
                placeholder={tr("Cerca QR Code…")}
                className="h-10 w-full rounded-pill border border-line-strong bg-canvas pr-4 pl-9 text-body focus:border-indigo-500 focus:outline-none"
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
                    <span className="sr-only">{tr("Notifiche")}</span>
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
                    <span className="flex size-8 items-center justify-center rounded-pill bg-navy-900 text-label font-bold text-white">
                      {initials || '?'}
                    </span>
                    <span className="hidden text-left sm:block">
                      <span className="block text-label leading-tight font-bold text-ink">
                        {me.user.name}
                      </span>
                      <span className="block text-label text-ink-muted">
                        {me.organization.name}
                      </span>
                    </span>
                    <Badge tone="yellow" className="max-md:hidden">
                      {tr(me.entitlements.planName)}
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
                      void logout().then(() => router.replace(percorsoInLingua('/login', lingua)));
                    },
                  },
                ]}
              />
            </div>
          </div>
        </header>

        <main className="px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>

      {/* Telefono: le quattro sezioni più usate a portata di pollice, "Altro"
          apre il menu laterale completo. */}
      <BarraApp
        crea={{ to: '/genera', label: 'Crea' }}
        voci={[
          { label: 'Panoramica', icon: LayoutDashboard, to: '/dashboard', end: true },
          { label: 'I miei QR', icon: QrCode, to: '/dashboard/qr-code' },
          { label: 'Statistiche', icon: TrendingUp, to: '/dashboard/analytics' },
          { label: 'Altro', icon: MoreHorizontal, onSelect: () => setOpen(true) },
        ]}
      />
      <InstallaApp />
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
  const tr = useT();
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-input px-3 py-2.5 text-body font-medium transition-colors',
          isActive
            ? 'bg-white/10 text-white'
            : 'text-white/70 hover:bg-white/5 hover:text-white',
        )
      }
    >
      <Icon size={17} strokeWidth={1.9} aria-hidden />
      {tr(label)}
    </NavLink>
  );
}
