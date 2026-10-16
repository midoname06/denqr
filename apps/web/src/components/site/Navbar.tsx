'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ricordaPagina } from '@/lib/ritorno';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  CircleUserRound,
  Code2,
  House,
  Mail,
  Menu,
  QrCode,
  Smartphone,
  Tag,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AlberoAccount, MenuAccount } from './MenuAccount';
import { Logo } from './Logo';
import { ButtonLink } from '@/components/ui/Button';
import { BarraApp } from '@/components/pwa/BarraApp';
import { InstallaApp } from '@/components/pwa/InstallaApp';
import { useSession } from '@/hooks/useSession';
import { logout } from '@/services/authService';
import { cn } from '@/utils/cn';

interface Voce {
  label: string;
  to: string;
  descrizione: string;
  icona: LucideIcon;
}

interface Gruppo {
  id: 'prodotti' | 'azienda';
  label: string;
  voci: Voce[];
  /** Scheda con foto (Higgsfield, `public/menu-sito/`) a destra della tendina. */
  scheda: { foto: string; alt: string; titolo: string; testo: string; to: string; cta: string };
}

/* Le pagine del sito raggruppate: due tendine e due link diretti invece di
   sette voci in fila. La home è il logo (e "Home" nella barra del telefono). */
const GRUPPI: Gruppo[] = [
  {
    id: 'prodotti',
    label: 'Prodotti',
    voci: [
      { label: 'Generatore QR Code', to: '/genera', descrizione: 'Più di 20 tipi, statici e dinamici', icona: QrCode },
      { label: 'DenQr Page', to: '/denqr-page', descrizione: 'La tua pagina con link, contatti e social', icona: Smartphone },
      { label: 'Menu digitale', to: '/genera/menu', descrizione: 'Il menu del locale, con foto e più lingue', icona: UtensilsCrossed },
      { label: 'API per sviluppatori', to: '/sviluppatori', descrizione: 'Crea e gestisci i QR dal tuo software', icona: Code2 },
    ],
    scheda: {
      foto: '/menu-sito/prodotti.webp',
      alt: 'Una mano inquadra con il telefono un QR Code sul bancone di un forno',
      titolo: 'Il tuo primo QR in un minuto',
      testo: 'Scegli il tipo, personalizzalo e scaricalo.',
      to: '/genera',
      cta: 'Crea un QR',
    },
  },
  {
    id: 'azienda',
    label: 'Azienda',
    voci: [
      { label: 'Chi siamo', to: '/chi-siamo', descrizione: 'Il team e i valori dietro DenQr', icona: Users },
      { label: 'Risorse e FAQ', to: '/risorse', descrizione: 'Risposte rapide e tutti i tipi di QR', icona: BookOpen },
      { label: 'Contatti', to: '/contatti', descrizione: 'Scrivici: ti rispondiamo noi, non un bot', icona: Mail },
    ],
    scheda: {
      foto: '/menu-sito/azienda.webp',
      alt: 'Tre colleghi ridono insieme davanti a un portatile',
      titolo: 'Progetti su misura',
      testo: 'SaaS, app e siti web, fatti come DenQr.',
      to: '/portfolio',
      cta: 'Guarda il portfolio',
    },
  },
];

const DIRETTI = [
  { label: 'Prezzi', to: '/prezzi', anche: ['/checkout'], icona: Tag },
  { label: 'Portfolio', to: '/portfolio', anche: [] as string[], icona: Briefcase },
];

const dentro = (path: string, to: string) => path === to || path.startsWith(`${to}/`);
const gruppoAttivo = (g: Gruppo, path: string) => g.voci.some((v) => dentro(path, v.to.split('?')[0]!));

/**
 * Navbar: bianca semitrasparente con sfocatura, il bordo e l'ombra compaiono
 * solo quando la pagina scorre. Al centro un gruppo a pillola sabbia
 * (Prodotti ▾ · Shop · Portfolio · Azienda ▾) dove la voce attiva è una
 * pillola bianca, come un selettore. Le due tendine sono larghe: voci con
 * icona e una riga di spiegazione, più una scheda con foto. Si aprono al
 * passaggio del mouse (con un attimo di tolleranza) o al clic, si chiudono
 * con Esc, clic fuori o cambio pagina. Sotto i 1024px diventa un pannello a
 * tutta larghezza con le stesse voci raggruppate.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aperto, setAperto] = useState<Gruppo['id'] | null>(null);
  const [scorre, setScorre] = useState(false);
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idPannello = useId();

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
    setAperto(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const su = () => setScorre(window.scrollY > 8);
    su();
    window.addEventListener('scroll', su, { passive: true });
    return () => window.removeEventListener('scroll', su);
  }, []);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAperto(null);
    const fuori = (e: PointerEvent) => {
      if (header.current && !header.current.contains(e.target as Node)) setAperto(null);
    };
    document.addEventListener('keydown', esc);
    document.addEventListener('pointerdown', fuori);
    return () => {
      document.removeEventListener('keydown', esc);
      document.removeEventListener('pointerdown', fuori);
    };
  }, [aperto]);

  /* Passaggio del mouse: apre subito, chiude dopo un attimo, così spostarsi
     dalla voce alla tendina non la richiude a metà strada. */
  const apertoAlle = useRef(0);
  const tieniAperto = useCallback((id: Gruppo['id']) => {
    if (timer.current) clearTimeout(timer.current);
    setAperto((a) => {
      if (a !== id) apertoAlle.current = Date.now();
      return id;
    });
  }, []);
  /* Clic: apre/chiude. Ma col mouse il passaggio l'ha appena aperta, quindi
     un clic subito dopo non deve richiuderla. */
  const alClic = (id: Gruppo['id']) =>
    setAperto((a) => (a === id && Date.now() - apertoAlle.current > 400 ? null : id));
  const chiudiPresto = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAperto(null), 140);
  }, []);
  const sopra = (e: React.PointerEvent) => e.pointerType === 'mouse';

  const gruppo = GRUPPI.find((g) => g.id === aperto) ?? null;

  return (
    <>
      <header
        ref={header}
        className={cn(
          'sticky top-0 z-90 border-b bg-surface/85 backdrop-blur-xl backdrop-saturate-150 transition-[border-color,box-shadow] duration-300',
          scorre || aperto || mobileOpen
            ? 'border-line shadow-[0_8px_24px_-18px_rgba(14,15,12,0.35)]'
            : 'border-transparent',
        )}
      >
        <div className="container-site flex h-nav items-center gap-4">
          <Logo tone="light" />

          {/* Navigazione desktop: gruppo a pillola, voce attiva in bianco. */}
          <nav aria-label="Principale" className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-pill bg-canvas-soft p-1">
              {GRUPPI.map((g, i) => (
                <li
                  key={g.id}
                  className={i === 0 ? 'order-1' : 'order-4'}
                  onPointerEnter={(e) => sopra(e) && tieniAperto(g.id)}
                  onPointerLeave={(e) => sopra(e) && chiudiPresto()}
                >
                  <button
                    type="button"
                    aria-expanded={aperto === g.id}
                    aria-controls={idPannello}
                    onClick={() => alClic(g.id)}
                    className={pillola(aperto === g.id || gruppoAttivo(g, pathname))}
                  >
                    {g.label}
                    <ChevronDown
                      size={15}
                      strokeWidth={2.4}
                      aria-hidden
                      className={cn('transition-transform duration-300', aperto === g.id && 'rotate-180')}
                    />
                  </button>
                </li>
              ))}
              {DIRETTI.map((d, i) => {
                const attiva = [d.to, ...d.anche].some((r) => dentro(pathname, r));
                return (
                  <li key={d.to} className={i === 0 ? 'order-2' : 'order-3'}>
                    <Link href={d.to} aria-current={attiva ? 'page' : undefined} className={pillola(attiva)}>
                      {d.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            {loggato && me ? (
              <div className="hidden sm:block">
                <MenuAccount me={me} onEsci={() => void esci()} />
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-10 items-center rounded-pill px-4 text-body font-semibold text-ink transition-colors hover:bg-canvas-soft sm:flex"
                >
                  Accedi
                </Link>
                <ButtonLink
                  to="/registrati"
                  size="sm"
                  variant="primary"
                  className="group hidden sm:inline-flex"
                  iconRight={
                    <ArrowRight
                      size={15}
                      strokeWidth={2.5}
                      className="transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  }
                >
                  Registrati
                </ButtonLink>
              </>
            )}

            <button
              type="button"
              className="-mr-2 flex size-11 items-center justify-center rounded-pill text-ink transition-colors hover:bg-canvas-soft lg:hidden"
              aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Tendina desktop: una sola, il contenuto cambia col gruppo. */}
        {gruppo && (
          <div
            id={idPannello}
            className="absolute inset-x-0 top-full hidden pt-2 lg:block"
            onPointerEnter={(e) => sopra(e) && tieniAperto(gruppo.id)}
            onPointerLeave={(e) => sopra(e) && chiudiPresto()}
          >
            <div className="container-site">
              <div
                key={gruppo.id}
                className="mx-auto grid w-full max-w-[860px] animate-fade-up grid-cols-[1fr_280px] gap-2 rounded-[28px] bg-surface p-2 shadow-[0_28px_70px_-28px_rgba(14,15,12,0.45)] ring-1 ring-line"
              >
                <ul className="grid content-start gap-1 p-2 sm:grid-cols-2">
                  {gruppo.voci.map((v) => (
                    <li key={v.to}>
                      <VoceTendina voce={v} attiva={dentro(pathname, v.to)} />
                    </li>
                  ))}
                </ul>
                <SchedaFoto scheda={gruppo.scheda} />
              </div>
            </div>
          </div>
        )}

        {/* Pannello mobile: stesse voci, raggruppate, a tutta larghezza. */}
        {mobileOpen && (
          <div className="max-h-[calc(100dvh-var(--spacing-nav))] animate-fade-up overflow-y-auto overscroll-contain border-t border-line bg-surface lg:hidden">
            <nav aria-label="Mobile" className="container-site spazio-barra-app flex flex-col gap-6 pt-5">
              {GRUPPI.map((g) => (
                <section key={g.id} aria-label={g.label}>
                  <p className="px-1 text-label font-semibold text-ink-subtle">{g.label}</p>
                  <ul className="mt-2 grid gap-1">
                    {g.voci.map((v) => (
                      <li key={v.to}>
                        <VoceTendina voce={v} attiva={dentro(pathname, v.to)} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <ul className="grid grid-cols-2 gap-2">
                {DIRETTI.map((d) => {
                  const Icona = d.icona;
                  const attiva = [d.to, ...d.anche].some((r) => dentro(pathname, r));
                  return (
                    <li key={d.to}>
                      <Link
                        href={d.to}
                        aria-current={attiva ? 'page' : undefined}
                        className={cn(
                          'flex h-14 items-center gap-3 rounded-[18px] px-4 text-body-lg font-semibold transition-colors',
                          attiva ? 'bg-yellow-100 text-ink-deep' : 'bg-canvas-soft text-ink',
                        )}
                      >
                        <Icona size={18} strokeWidth={2.2} aria-hidden />
                        {d.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {loggato && me ? (
                <div className="rounded-[20px] border border-line p-1.5">
                  <AlberoAccount me={me} onEsci={() => void esci()} />
                </div>
              ) : (
                <div className="flex gap-3">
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

/** Voce del gruppo a pillola: attiva = pillola bianca in rilievo sul fondo sabbia. */
function pillola(attiva: boolean) {
  return cn(
    'flex h-10 items-center gap-1.5 rounded-pill px-4 text-body font-semibold whitespace-nowrap transition-[background-color,box-shadow,color] duration-200',
    attiva
      ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(14,15,12,0.08),0_4px_12px_-6px_rgba(14,15,12,0.25)]'
      : 'text-ink-muted hover:text-ink',
  );
}

function VoceTendina({ voce, attiva }: { voce: Voce; attiva: boolean }) {
  const Icona = voce.icona;
  return (
    <Link
      href={voce.to}
      aria-current={attiva ? 'page' : undefined}
      className={cn(
        'group flex items-start gap-3.5 rounded-[18px] p-3 transition-colors',
        attiva ? 'bg-canvas-soft' : 'hover:bg-canvas-soft',
      )}
    >
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-[14px] transition-colors duration-200',
          attiva ? 'bg-yellow-500 text-ink' : 'bg-canvas-soft text-ink-deep group-hover:bg-yellow-500 group-hover:text-ink',
        )}
      >
        <Icona size={20} strokeWidth={2.2} aria-hidden />
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="block text-body font-semibold text-ink">{voce.label}</span>
        <span className="mt-0.5 block text-label text-ink-muted">{voce.descrizione}</span>
      </span>
    </Link>
  );
}

function SchedaFoto({ scheda }: { scheda: Gruppo['scheda'] }) {
  return (
    <Link
      href={scheda.to}
      className="group relative flex min-h-[300px] overflow-hidden rounded-[22px] bg-ink text-white"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- foto statica (webp) */}
      <img
        src={scheda.foto}
        alt={scheda.alt}
        width={600}
        height={800}
        className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
      <span className="relative mt-auto p-5">
        <span className="block font-display-wise text-[24px] leading-[0.95] uppercase">{scheda.titolo}</span>
        <span className="mt-2 block text-label text-white/80">{scheda.testo}</span>
        <span className="mt-3 inline-flex items-center gap-1.5 text-label font-bold text-yellow-500">
          {scheda.cta}
          <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </span>
    </Link>
  );
}
