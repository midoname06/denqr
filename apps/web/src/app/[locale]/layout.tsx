import { notFound } from 'next/navigation';
import { ProviderTraduzioni } from '@/i18n/Traduzioni';
import { caricaDizionario } from '@/i18n/server';
import { LINGUE, OG_LOCALE, eLingua } from '@/i18n/lingue';
import { Radice, metadataRadice, viewportRadice } from '@/components/radice/Radice';
import { AvvisoLingua } from '@/components/i18n/AvvisoLingua';
import { CookieBanner } from '@/components/site/CookieBanner';

/**
 * Pagine pubbliche in tutte le lingue. L'italiano arriva qui come `it` grazie
 * al middleware (denqr.com/prezzi → /it/prezzi interno), le altre lingue con
 * il loro prefisso. Pagine statiche: una versione per lingua. È il layout
 * radice del sito (l'altro è `app/(app)/layout.tsx`).
 */
export function generateStaticParams() {
  return LINGUE.map((locale) => ({ locale }));
}

export const viewport = viewportRadice;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const og = eLingua(locale) ? OG_LOCALE[locale] : OG_LOCALE.it;
  return { ...metadataRadice, openGraph: { ...metadataRadice.openGraph, locale: og } };
}

export default async function LayoutLingua({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!eLingua(locale)) notFound();
  const dizionario = await caricaDizionario(locale);
  /* Layout radice del sito: `<html lang>` è la lingua della pagina già
     nell'HTML statico, come la leggono Google, Bing e i lettori di schermo. */
  return (
    <Radice lang={locale} cookieBanner={false}>
      <ProviderTraduzioni lingua={locale} dizionario={dizionario} sito>
        {children}
        <AvvisoLingua />
        <CookieBanner />
      </ProviderTraduzioni>
    </Radice>
  );
}
