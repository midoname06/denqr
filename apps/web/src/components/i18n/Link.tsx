'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLingua, useSitoPubblico } from '@/i18n/Traduzioni';
import { percorsoInLingua, versoDashboard } from '@/i18n/lingue';

/**
 * `next/link` che resta nella lingua della pagina: su /en, href="/prezzi"
 * porta a /en/prezzi. Dashboard, admin, link esterni e ancore non cambiano;
 * dal sito, i link alla dashboard portano la lingua (`?lingua=de`).
 */
export default function Link({ href, ...resto }: ComponentProps<typeof NextLink>) {
  const lingua = useLingua();
  const sito = useSitoPubblico();
  const destinazione = typeof href === 'string' ? (sito ? versoDashboard(percorsoInLingua(href, lingua), lingua) : percorsoInLingua(href, lingua)) : href;
  return <NextLink href={destinazione} {...resto} />;
}
