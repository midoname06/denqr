'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from '@/components/i18n/Link';
import { usePercorso } from '@/i18n/usePercorso';
import {
  BarChart3, Building2, ChevronDown, ClipboardList, ChevronRight, CreditCard, Gem, LayoutDashboard, LifeBuoy, LogOut,
  QrCode, Settings, ShieldAlert, Smartphone, UserRound, Users, UtensilsCrossed,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { MeResponse } from '@/services/meService';
import { puoStaff, type AreaStaff } from '@/lib/staff';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

interface Voce {
  id: string;
  nome: string;
  icona: LucideIcon;
  to?: string;
  voci?: Voce[];
}

/** Voci del menu: cartelle che si aprono e link, come la sidebar della dashboard. */
function alberoPer(me: MeResponse): Voce[] {
  const albero: Voce[] = [
    {
      id: 'dashboard',
      nome: 'Dashboard',
      icona: LayoutDashboard,
      voci: [
        { id: 'panoramica', nome: 'Panoramica', icona: LayoutDashboard, to: '/dashboard' },
        { id: 'qr', nome: 'I miei QR Code', icona: QrCode, to: '/dashboard/qr-code' },
        { id: 'pagine', nome: 'DenQr Page', icona: Smartphone, to: '/dashboard/pagine' },
        { id: 'moduli', nome: 'DenQr Form', icona: ClipboardList, to: '/dashboard/moduli' },
        { id: 'menu', nome: 'Menu digitale', icona: UtensilsCrossed, to: '/dashboard/menu' },
        { id: 'statistiche', nome: 'Statistiche', icona: BarChart3, to: '/dashboard/analytics' },
      ],
    },
    {
      id: 'account',
      nome: 'Account',
      icona: UserRound,
      voci: [
        { id: 'fatturazione', nome: 'Piano e fatturazione', icona: CreditCard, to: '/dashboard/fatturazione' },
        { id: 'impostazioni', nome: 'Impostazioni', icona: Settings, to: '/dashboard/impostazioni' },
        { id: 'supporto', nome: 'Supporto', icona: LifeBuoy, to: '/dashboard/supporto' },
      ],
    },
  ];
  if (me.user.isAdmin) {
    const staff: (Voce & { area: AreaStaff })[] = [
      { id: 'staff-panoramica', nome: 'Panoramica staff', icona: ShieldAlert, to: '/admin', area: 'panoramica' },
      { id: 'staff-utenti', nome: 'Utenti', icona: Users, to: '/admin/utenti', area: 'clienti' },
      { id: 'staff-org', nome: 'Organizzazioni', icona: Building2, to: '/admin/organizzazioni', area: 'clienti' },
      { id: 'staff-abbonamenti', nome: 'Abbonamenti', icona: Gem, to: '/admin/abbonamenti', area: 'abbonamenti' },
      { id: 'staff-supporto', nome: 'Ticket di supporto', icona: LifeBuoy, to: '/admin/supporto', area: 'supporto' },
    ];
    const visibili = staff.filter((v) => puoStaff(me.user.staffRole, v.area));
    if (visibili.length > 0) albero.unshift({ id: 'staff', nome: 'Pannello staff', icona: ShieldAlert, voci: visibili });
  }
  return albero;
}

/** La voce attiva è il link più lungo che corrisponde all'indirizzo corrente. */
function attivaPer(albero: Voce[], pathname: string): string | null {
  let migliore: { id: string; len: number } | null = null;
  const visita = (vs: Voce[]) => {
    for (const v of vs) {
      if (v.to && (pathname === v.to || pathname.startsWith(`${v.to}/`)) && (!migliore || v.to.length > migliore.len)) {
        migliore = { id: v.id, len: v.to.length };
      }
      if (v.voci) visita(v.voci);
    }
  };
  visita(albero);
  return (migliore as { id: string } | null)?.id ?? null;
}

function contiene(v: Voce, id: string | null): boolean {
  return !!id && !!v.voci?.some((x) => x.id === id || contiene(x, id));
}

const iniziali = (nome: string) =>
  nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('') || '·';

/**
 * Menu dell'account nella barra del sito: un pulsante con le iniziali che
 * apre un pannello a più livelli (Dashboard, Account, Pannello staff),
 * cartelle che si aprono e chiudono con un'animazione morbida, la voce della
 * pagina corrente evidenziata ed "Esci" in fondo.
 */
export function MenuAccount({ me, onEsci }: { me: MeResponse; onEsci: () => void }) {
  const tr = useT();
  const [aperto, setAperto] = useState(false);
  const pathname = usePercorso();
  const box = useRef<HTMLDivElement>(null);
  const idPannello = useId();

  useEffect(() => setAperto(false), [pathname]);
  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setAperto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAperto(false);
    };
    document.addEventListener('pointerdown', fuori);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fuori);
      document.removeEventListener('keydown', esc);
    };
  }, [aperto]);

  const nome = me.user.name || me.user.email;
  const primoNome = nome.split(/[\s@]/)[0];

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls={idPannello}
        className={cn(
          'flex h-11 items-center gap-2 rounded-pill border py-1 pr-3 pl-1 transition-colors',
          aperto ? 'border-ink bg-canvas-soft' : 'border-line bg-surface hover:border-ink',
        )}
      >
        <span className="flex size-9 items-center justify-center rounded-pill bg-ink text-label font-bold text-yellow-500">
          {iniziali(nome)}
        </span>
        <span className="hidden max-w-[120px] truncate text-[15px] font-semibold text-ink xl:inline">{tr(primoNome)}</span>
        <ChevronDown size={16} className={cn('text-ink transition-transform duration-200', aperto && 'rotate-180')} aria-hidden />
      </button>

      <div
        id={idPannello}
        hidden={!aperto}
        className="absolute top-[calc(100%+10px)] right-0 z-[95] w-[300px] origin-top-right animate-fade-up rounded-[22px] border border-line bg-surface p-1.5 shadow-[0_24px_60px_-24px_rgba(14,15,12,0.35)]"
      >
        <div className="flex items-center gap-3 rounded-[16px] bg-canvas-soft p-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-ink text-body font-bold text-yellow-500">
            {iniziali(nome)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body font-bold text-ink">{tr(nome)}</span>
            <span className="block truncate text-label text-ink-muted">{me.user.email}</span>
          </span>
          {me.entitlements?.planName && (
            <span className="shrink-0 rounded-pill bg-yellow-500 px-2 py-0.5 text-caption font-bold text-ink">{tr(me.entitlements.planName)}</span>
          )}
        </div>
        <AlberoAccount me={me} onEsci={onEsci} className="mt-1.5" />
      </div>
    </div>
  );
}

/** L'albero da solo: nel pannello su computer e nel menu a tendina su telefono. */
export function AlberoAccount({ me, onEsci, className }: { me: MeResponse; onEsci: () => void; className?: string }) {
  const tr = useT();
  const pathname = usePercorso();
  const albero = alberoPer(me);
  const attiva = attivaPer(albero, pathname);

  return (
    <nav aria-label={tr("Account")} className={className}>
      <ul className="flex flex-col gap-0.5">
        {albero.map((v) => (
          <Ramo key={v.id} voce={v} livello={0} attiva={attiva} apertaDiDefault={contiene(v, attiva) || (!attiva && v.id === albero[0]!.id)} />
        ))}
      </ul>
      <div className="mx-2 my-1.5 h-px bg-line" />
      <button
        type="button"
        onClick={onEsci}
        className="flex h-10 w-full items-center gap-2.5 rounded-[12px] px-2.5 text-body font-semibold text-ink transition-colors hover:bg-canvas-soft"
      >
        <LogOut size={16} className="text-ink-muted" aria-hidden />
        {tr("Esci")}
      </button>
    </nav>
  );
}

function Ramo({ voce, livello, attiva, apertaDiDefault }: { voce: Voce; livello: number; attiva: string | null; apertaDiDefault: boolean }) {
  const tr = useT();
  const [aperta, setAperta] = useState(apertaDiDefault);
  const Icona = voce.icona;
  const rientro = { paddingLeft: `${livello * 14 + 10}px` };

  if (!voce.voci) {
    const corrente = voce.id === attiva;
    return (
      <li>
        <Link
          href={voce.to!}
          aria-current={corrente ? 'page' : undefined}
          style={rientro}
          className={cn(
            'group flex h-10 items-center gap-2.5 rounded-[12px] pr-2.5 text-body transition-colors',
            corrente ? 'bg-canvas-soft font-semibold text-ink' : 'text-ink hover:bg-canvas-soft',
          )}
        >
          <Icona size={16} className={cn('shrink-0', corrente ? 'text-ink-deep' : 'text-ink-muted group-hover:text-ink')} aria-hidden />
          <span className="min-w-0 flex-1 truncate">{tr(voce.nome)}</span>
          {corrente && <span className="size-2 shrink-0 rounded-pill bg-yellow-500" aria-hidden />}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={() => setAperta((v) => !v)}
        aria-expanded={aperta}
        style={rientro}
        className={cn(
          'group flex h-10 w-full items-center gap-2.5 rounded-[12px] pr-2.5 text-left text-body transition-colors hover:bg-canvas-soft',
          aperta ? 'font-semibold text-ink' : 'text-ink',
        )}
      >
        <Icona size={16} className="shrink-0 text-ink-muted group-hover:text-ink" aria-hidden />
        <span className="min-w-0 flex-1 truncate">{tr(voce.nome)}</span>
        <ChevronRight size={16} className={cn('shrink-0 text-ink-muted transition-transform duration-200', aperta && 'rotate-90')} aria-hidden />
      </button>
      {/* Altezza animata con le righe della griglia (0fr → 1fr): niente misure in JS. */}
      <Tendina aperta={aperta}>
        <ul className="relative flex flex-col gap-0.5 pt-0.5 before:absolute before:top-1 before:bottom-1 before:left-[var(--rientro)] before:w-px before:bg-line" style={{ ['--rientro' as string]: `${livello * 14 + 18}px` }}>
          {voce.voci.map((f) => (
            <Ramo key={f.id} voce={f} livello={livello + 1} attiva={attiva} apertaDiDefault={contiene(f, attiva)} />
          ))}
        </ul>
      </Tendina>
    </li>
  );
}

function Tendina({ aperta, children }: { aperta: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        aperta ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
      )}
      inert={!aperta}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
