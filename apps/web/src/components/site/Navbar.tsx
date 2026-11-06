'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from '@/components/i18n/Link';
import { usePercorso } from '@/i18n/usePercorso';
import { ricordaPagina } from '@/lib/ritorno';
import { BookOpen, Briefcase, ChevronDown, CircleUserRound, ClipboardList, House, Menu, Plus, Smartphone, Tag, Users, X, Trophy, Vote, Lightbulb, KeyRound } from 'lucide-react';
import { AlberoAccount, MenuAccount } from './MenuAccount';
import { Logo } from './Logo';
import { NavLink } from './NavLink';
import { ButtonLink } from '@/components/ui/Button';
import { BarraApp } from '@/components/pwa/BarraApp';
import { InstallaApp } from '@/components/pwa/InstallaApp';
import { useSession } from '@/hooks/useSession';
import { logout } from '@/services/authService';
import { percorsoInLingua } from '@/i18n/lingue';
import { cn } from '@/utils/cn';
import { useLingua, useT } from '@/i18n/Traduzioni';

// Niente più pagina "Servizi": ogni tipo di QR si crea dalla home
// (riga di icone + builder), che resta l'unico punto d'ingresso.
//
// Sul telefono il menu resta l'elenco completo; su computer About e
// Portfolio stanno nel sottomenu di "Risorse", così la barra ha meno voci.
const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Genera QR Code', to: '/genera' },
  { label: 'DenQr Page', to: '/denqr-page' },
  { label: 'DenQr Form', to: '/denqr-form' },
  { label: 'Prezzi', to: '/prezzi' },
  { label: 'Risorse e FAQ', to: '/risorse' },
  { label: 'About', to: '/chi-siamo' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Contatti', to: '/contatti' },
];

/* Ordine fisso su computer, come nella proposta: Home · Genera QR Code ·
   Soluzioni ▾ · Prezzi · Guide e Risorse ▾ · Contatti, e a destra il pulsante
   verde "Crea un QR Code" sempre visibile. */
const SOLUZIONI = [
  { label: 'DenQr Page', to: '/denqr-page', descrizione: 'La tua pagina su un QR: link, contatti, social', icona: Smartphone },
  { label: 'DenQr Form', to: '/denqr-form', descrizione: 'Moduli, sondaggi e quiz che si compilano da un QR', icona: ClipboardList },
  { label: 'DenQr Quiz', to: '/denqr-quiz', descrizione: 'Quiz con punteggio e classifica, dal telefono', icona: Trophy },
  { label: 'DenQr Vote', to: '/denqr-vote', descrizione: 'Votazioni con risultati in diretta', icona: Vote },
  { label: 'DenQr IdeaLab', to: '/denqr-idealab', descrizione: 'La cassetta delle idee, anche anonima', icona: Lightbulb },
  { label: 'DenQr Lost', to: '/denqr-lost', descrizione: 'Chi trova il tuo oggetto ti scrive', icona: KeyRound },
];
const GUIDE_RISORSE = [
  { label: 'Risorse e FAQ', to: '/risorse', descrizione: 'Guide, tipi di QR e domande frequenti', icona: BookOpen },
  { label: 'About', to: '/chi-siamo', descrizione: 'Il team e i valori di DenQr', icona: Users },
  { label: 'Portfolio', to: '/portfolio', descrizione: 'SaaS, app e siti web su misura', icona: Briefcase },
];

const dentro = (path: string, to: string) => path === to || path.startsWith(`${to}/`);
/* Effetto di Wise (platform): al passaggio la voce diventa una pillola verde
   chiaro (#e2f6d5) con testo verde scuro, in 0,35 s con la loro curva. Solo al
   passaggio: la voce della pagina in cui sei NON resta evidenziata (richiesta
   dell'utente); `aria-current` resta per chi usa lo screen reader. */
const DISSOLVENZA = 'transition-[color,background-color] duration-[350ms] ease-[cubic-bezier(0.8,0.05,0.2,0.95)]';
const classeVoce = (aperta = false) =>
  cn(
    'rounded-pill px-2 py-2.5 text-[15px] font-semibold whitespace-nowrap xl:px-3.5',
    DISSOLVENZA,
    aperta ? 'bg-yellow-100 text-ink-deep' : 'text-ink hover:bg-yellow-100 hover:text-ink-deep',
  );

/**
 * Navbar — barra bianca del design system (`nav-bar`): logo · link in
 * 14px semibold (attivo = pill sabbia) · ricerca · Accedi · pill lime
 * Registrati. Sta sopra l'hero sabbia: il contrasto bianco/sabbia fa da
 * bordo. Sotto `lg` diventa un drawer.
 */
export function Navbar() {
  const tr = useT();
  const lingua = useLingua();
  /* Le voci tradotte sono più lunghe dell'italiano: il menu desktop parte da xl. */
  const it = lingua === 'it';
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePercorso();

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
    window.location.assign(percorsoInLingua('/', lingua));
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
      <div className="container-site flex h-nav items-center gap-3 xl:gap-4">
        <Logo tone="light" />

        {/* Navigazione desktop */}
        <nav aria-label={tr("Principale")} className={cn("hidden items-center gap-0 xl:ml-6 xl:gap-1", it ? "lg:flex" : "xl:flex")}>
          <NavLink to="/" end className={() => classeVoce()}>{tr("Home")}</NavLink>
          <NavLink to="/genera" className={() => classeVoce()}>{tr("Genera QR Code")}</NavLink>
          <Sottomenu etichetta={tr("Soluzioni")} voci={SOLUZIONI} pathname={pathname} />
          <NavLink to="/prezzi" className={() => classeVoce()}>{tr("Prezzi")}</NavLink>
          <Sottomenu etichetta={tr("Guide e Risorse")} voci={GUIDE_RISORSE} pathname={pathname} />
          <NavLink to="/contatti" className={() => classeVoce()}>{tr("Contatti")}</NavLink>
        </nav>


        <div className="ml-auto flex items-center gap-1.5 xl:gap-3">
          {loggato && me ? (
            <div className="hidden sm:block">
              <MenuAccount me={me} onEsci={() => void esci()} />
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={cn("hidden whitespace-nowrap rounded-pill px-3 py-2.5 text-[15px] font-semibold text-ink hover:bg-yellow-100 hover:text-ink-deep sm:block", DISSOLVENZA)}
              >
                {tr("Accedi")}
              </Link>
            </>
          )}
          {/* Sempre visibile, anche con l'account: crea un QR è l'azione principale. */}
          <ButtonLink to="/genera" size="md" variant="primary" iconLeft={<Plus size={16} strokeWidth={2.6} aria-hidden />} className="whitespace-nowrap max-sm:hidden">
            {/* Le voci tradotte sono più lunghe: l'etichetta intera solo da 2xl. */}
            <span className={it ? 'xl:hidden' : '2xl:hidden'}>{tr("Crea QR")}</span>
            <span className={it ? 'hidden xl:inline' : 'hidden 2xl:inline'}>{tr("Crea un QR Code")}</span>
          </ButtonLink>

          <button
            type="button"
            className={cn("-mr-2 flex size-11 items-center justify-center text-ink", it ? "lg:hidden" : "xl:hidden")}
            aria-label={mobileOpen ? tr("Chiudi menu") : tr("Apri menu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className={cn("animate-fade-up overflow-y-auto overscroll-contain border-t border-line bg-surface max-h-[calc(100dvh-var(--spacing-nav))]", it ? "lg:hidden" : "xl:hidden")}>
          <nav aria-label={tr("Mobile")} className="container-site spazio-barra-app flex flex-col pt-4">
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
                {tr(link.label)}
              </NavLink>
            ))}
            {loggato && me ? (
              <div className="mt-5 rounded-[20px] border border-line p-1.5">
                <AlberoAccount me={me} onEsci={() => void esci()} />
              </div>
            ) : (
              <div className="mt-5 flex gap-3">
                <ButtonLink to="/login" variant="outline" size="md" fullWidth>
                  {tr("Accedi")}
                </ButtonLink>
                <ButtonLink to="/registrati" variant="primary" size="md" fullWidth>
                  {tr("Registrati")}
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

/**
 * Voce con sottomenu (Soluzioni, Guide e Risorse). Si apre
 * al passaggio del mouse (con un attimo di tolleranza) o al clic o da
 * tastiera; si chiude con Esc, clic fuori o cambio pagina. La voce è accesa
 * se si è su una delle tre pagine.
 */
function Sottomenu({ etichetta, voci, pathname }: { etichetta: string; voci: { label: string; to: string; descrizione: string; icona: typeof BookOpen }[]; pathname: string }) {
  const tr = useT();
  const [aperto, setAperto] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const apertoAlle = useRef(0);
  const idPannello = useId();

  useEffect(() => setAperto(false), [pathname]);
  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAperto(false);
    const fuori = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setAperto(false);
    };
    document.addEventListener('keydown', esc);
    document.addEventListener('pointerdown', fuori);
    return () => {
      document.removeEventListener('keydown', esc);
      document.removeEventListener('pointerdown', fuori);
    };
  }, [aperto]);

  const apri = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setAperto((a) => {
      if (!a) apertoAlle.current = Date.now();
      return true;
    });
  }, []);
  const chiudiPresto = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAperto(false), 140);
  }, []);
  const col = (fn: () => void) => (e: React.PointerEvent) => e.pointerType === 'mouse' && fn();

  return (
    <div ref={box} className="relative" onPointerEnter={col(apri)} onPointerLeave={col(chiudiPresto)}>
      <button
        type="button"
        aria-expanded={aperto}
        aria-controls={idPannello}
        /* Col mouse il passaggio l'ha appena aperto: un clic subito dopo non lo richiude. */
        onClick={() => setAperto((a) => (a && Date.now() - apertoAlle.current > 400 ? false : true))}
        className={cn(classeVoce(aperto), 'inline-flex items-center gap-1')}
      >
        {tr(etichetta)}
        <ChevronDown size={16} strokeWidth={2.4} aria-hidden className={cn('transition-transform duration-300', aperto && 'rotate-180')} />
      </button>

      {aperto && (
        <div id={idPannello} className="absolute top-full left-0 z-10 w-[340px] pt-2">
          <ul className="animate-fade-up rounded-[22px] bg-surface p-2 shadow-[0_24px_60px_-24px_rgba(14,15,12,0.4)] ring-1 ring-line">
            {voci.map(({ label, to, descrizione, icona: Icona }) => {
              const corrente = dentro(pathname, to);
              return (
                <li key={to}>
                  <Link
                    href={to}
                    aria-current={corrente ? 'page' : undefined}
                    className={cn('group flex items-start gap-3.5 rounded-[16px] p-3 hover:bg-yellow-100', DISSOLVENZA)}
                  >
                    <span
                      className={cn(
                        'flex size-11 shrink-0 items-center justify-center rounded-pill',
                        DISSOLVENZA,
                        'bg-yellow-100 text-ink-deep group-hover:bg-yellow-500 group-hover:text-ink',
                      )}
                    >
                      <Icona size={20} strokeWidth={2.2} aria-hidden />
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className="block text-body-lg font-semibold text-ink">{tr(label)}</span>
                      <span className="mt-0.5 block text-label text-ink-muted">{tr(descrizione)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
