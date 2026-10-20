'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLingua } from '@/i18n/Traduzioni';
import { percorsoInLingua } from '@/i18n/lingue';

/**
 * `next/link` che resta nella lingua della pagina: su /en, href="/prezzi"
 * porta a /en/prezzi. Dashboard, admin, link esterni e ancore non cambiano.
 */
export default function Link({ href, ...resto }: ComponentProps<typeof NextLink>) {
  const lingua = useLingua();
  const destinazione = typeof href === 'string' ? percorsoInLingua(href, lingua) : href;
  return <NextLink href={destinazione} {...resto} />;
}
