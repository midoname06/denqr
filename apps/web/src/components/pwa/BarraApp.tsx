'use client';

import { useEffect, useState } from 'react';
import Link from '@/components/i18n/Link';
import { usePercorso } from '@/i18n/usePercorso';
import { Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface VoceBarra {
  label: string;
  icon: LucideIcon;
  /** Link della voce; senza, serve `onSelect` (es. "Altro" che apre il menu). */
  to?: string;
  onSelect?: () => void;
  /** Attiva solo sull'indirizzo esatto (la home, la panoramica). */
  end?: boolean;
  /** Indirizzi in più che accendono la voce (es. /login e /registrati per "Accedi"). */
  anche?: string[];
}

const attiva = (v: VoceBarra, path: string) => {
  const radici = [v.to, ...(v.anche ?? [])].filter(Boolean) as string[];
  return radici.some((r) => (v.end ? path === r : path === r || path.startsWith(`${r}/`)));
};

/**
 * Barra di navigazione in basso, come nelle app: solo sotto i 1024 px, dove
 * il pollice arriva. Quattro voci e al centro il pulsante lime per creare un
 * QR, l'azione principale del prodotto. Rispetta la barra Home dell'iPhone
 * (`safe-area-inset-bottom`) e sparisce mentre si scrive in un campo, così
 * la tastiera non se la porta dietro a metà schermo.
 *
 * Lo spazio sotto il contenuto lo riserva chi la usa, con
 * `spazio-barra-app lg:pb-0` (utility in `styles/index.css`).
 */
export function BarraApp({ voci, crea }: { voci: [VoceBarra, VoceBarra, VoceBarra, VoceBarra]; crea: { to: string; label: string } }) {
  const tr = useT();
  const pathname = usePercorso();
  const tastiera = useTastieraAperta();
  const [sinistra, destra] = [voci.slice(0, 2), voci.slice(2)];
  const creaAttivo = pathname === crea.to || pathname.startsWith(`${crea.to}/`);

  return (
    <nav
      aria-label={tr("Navigazione rapida")}
      className={cn(
        'fixed inset-x-0 bottom-0 z-[85] border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none lg:hidden',
        tastiera && 'translate-y-full',
      )}
    >
      <ul className="mx-auto grid h-barra-app max-w-[560px] grid-cols-5 items-stretch px-1">
        {sinistra.map((v) => (
          <Voce key={v.label} voce={v} accesa={attiva(v, pathname)} />
        ))}
        <li className="min-w-0">
          {/* Stessa misura delle altre voci, ma sempre piena di lime: si
              distingue senza sporgere dalla barra. */}
          <Link
            href={crea.to}
            aria-current={creaAttivo ? 'page' : undefined}
            className="group flex h-full w-full flex-col items-center justify-center gap-1 outline-none"
          >
            <span className="flex h-8 w-14 items-center justify-center rounded-pill bg-yellow-500 text-ink shadow-[0_6px_14px_-6px_rgba(22,51,0,0.55)] transition-transform duration-200 group-active:scale-95 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink">
              <Plus size={20} strokeWidth={2.6} aria-hidden />
            </span>
            <span className="text-caption leading-none font-bold tracking-normal text-ink">{tr(crea.label)}</span>
          </Link>
        </li>
        {destra.map((v) => (
          <Voce key={v.label} voce={v} accesa={attiva(v, pathname)} />
        ))}
      </ul>
    </nav>
  );
}

function Voce({ voce, accesa }: { voce: VoceBarra; accesa: boolean }) {
  const tr = useT();
  const Icona = voce.icon;
  const contenuto = (
    <>
      {/* Pillola dietro l'icona della voce attiva, come le schede di Android. */}
      <span
        className={cn(
          'flex h-8 w-14 items-center justify-center rounded-pill transition-colors duration-200',
          accesa ? 'bg-yellow-100 text-ink-deep' : 'text-ink-muted group-hover:bg-canvas-soft',
        )}
      >
        <Icona size={20} strokeWidth={accesa ? 2.4 : 2} aria-hidden />
      </span>
      <span className={cn('max-w-full truncate px-0.5 text-caption leading-none tracking-normal', accesa ? 'font-bold text-ink' : 'font-medium text-ink-muted')}>
        {tr(voce.label)}
      </span>
    </>
  );
  const cls =
    'group flex h-full w-full flex-col items-center justify-center gap-1 outline-none focus-visible:[&>span:first-child]:outline-2 focus-visible:[&>span:first-child]:outline-ink active:[&>span:first-child]:scale-95 [&>span:first-child]:transition-transform';

  return (
    <li className="min-w-0">
      {voce.to ? (
        <Link href={voce.to} aria-current={accesa ? 'page' : undefined} className={cls}>
          {tr(contenuto)}
        </Link>
      ) : (
        <button type="button" onClick={voce.onSelect} className={cls}>
          {tr(contenuto)}
        </button>
      )}
    </li>
  );
}

/** Vero mentre un campo di testo ha il focus (su telefono: tastiera aperta). */
function useTastieraAperta() {
  const [aperta, setAperta] = useState(false);
  useEffect(() => {
    const scrivibile = (el: EventTarget | null) =>
      el instanceof HTMLElement &&
      (el.isContentEditable ||
        el.tagName === 'TEXTAREA' ||
        (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'range', 'color', 'file'].includes((el as HTMLInputElement).type)) ||
        el.tagName === 'SELECT');
    const dentro = (e: FocusEvent) => setAperta(scrivibile(e.target));
    /* Dopo un tick: passando da un campo all'altro il focus è già sul nuovo. */
    const fuori = () => setTimeout(() => setAperta(scrivibile(document.activeElement)), 0);
    document.addEventListener('focusin', dentro);
    document.addEventListener('focusout', fuori);
    return () => {
      document.removeEventListener('focusin', dentro);
      document.removeEventListener('focusout', fuori);
    };
  }, []);
  return aperta;
}
