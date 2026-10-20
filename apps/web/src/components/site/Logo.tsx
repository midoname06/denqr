'use client';

import Link from '@/components/i18n/Link';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Colori del logo (16 ott 2026, disegno scelto dall'utente). */
export const LOGO_COLORI = {
  tessera: '#82C644',
  segno: '#062312',
  qr: '#5FA82A',
};

/**
 * Marchio DenQr — mirino a quattro angoli spessi attorno a un occhio di
 * finder (quadrato con un punto forato al centro), il disegno scelto
 * dall'utente il 16 ott 2026.
 *
 * Monocromatico: un solo `color` lo rende ricolorabile. `buco` è il colore
 * del forellino al centro (quello del fondo su cui sta). La versione con la
 * tessera verde è `LogoTessera`, ed è quella del favicon e dell'icona app.
 */
export function LogoMark({
  size = 30,
  color = LOGO_COLORI.tessera,
  buco = 'transparent',
  className,
}: {
  size?: number;
  color?: string;
  buco?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={cn('shrink-0', className)} aria-hidden>
      <g fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 37V22h15" />
        <path d="M63 22h15v15" />
        <path d="M22 63v15h15" />
        <path d="M78 63v15H63" />
      </g>
      <rect x="37.5" y="37.5" width="25" height="25" rx="7" fill="none" stroke={color} strokeWidth="8.5" />
      <rect x="46" y="46" width="8" height="8" rx="2" fill={color} />
      <rect x="48.6" y="48.6" width="2.8" height="2.8" rx="0.8" fill={buco} />
    </svg>
  );
}

/** Tessera verde con il mirino scuro: il logo vero e proprio. */
export function LogoTessera({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={cn('shrink-0', className)} aria-hidden>
      <rect width="100" height="100" rx="24" fill={LOGO_COLORI.tessera} />
      <g fill="none" stroke={LOGO_COLORI.segno} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 37V22h15" />
        <path d="M63 22h15v15" />
        <path d="M22 63v15h15" />
        <path d="M78 63v15H63" />
      </g>
      <rect x="37.5" y="37.5" width="25" height="25" rx="7" fill="none" stroke={LOGO_COLORI.segno} strokeWidth="8.5" />
      <rect x="46" y="46" width="8" height="8" rx="2" fill={LOGO_COLORI.segno} />
      <rect x="48.6" y="48.6" width="2.8" height="2.8" rx="0.8" fill={LOGO_COLORI.tessera} />
    </svg>
  );
}

export function Logo({
  tone = 'dark',
  size = 'md',
  className,
}: {
  /** `dark` = su fondo scuro (scritta bianca), `light` = su fondo chiaro. */
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md';
  className?: string;
}) {
  const tr = useT();
  const lato = size === 'md' ? 34 : 30;
  return (
    <Link href="/" aria-label={tr("DenQr — home")} className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoTessera size={lato} />
      {/* Inter 900 stretto, "Den" scuro e "Qr" verde: la parte che dice cosa fa il prodotto. */}
      <span
        className={cn('font-black tracking-[-0.035em] leading-none', size === 'md' ? 'text-[24px]' : 'text-[21px]')}
        style={{ color: tone === 'dark' ? '#FFFFFF' : LOGO_COLORI.segno }}
      >
        {tr("Den")}<span style={{ color: tone === 'dark' ? LOGO_COLORI.tessera : LOGO_COLORI.qr }}>{tr("Qr")}</span>
      </span>
    </Link>
  );
}
