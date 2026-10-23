import { notFound } from 'next/navigation';
import { ProviderTraduzioni } from '@/i18n/Traduzioni';
import { caricaDizionario } from '@/i18n/server';
import { LINGUE, eLingua } from '@/i18n/lingue';
import { AvvisoLingua } from '@/components/i18n/AvvisoLingua';
import { CookieBanner } from '@/components/site/CookieBanner';

/**
 * Pagine pubbliche in tutte le lingue. L'italiano arriva qui come `it` grazie
 * al middleware (denqr.com/prezzi → /it/prezzi interno), le altre lingue con
 * il loro prefisso. Pagine statiche: una versione per lingua.
 */
export function generateStaticParams() {
  return LINGUE.map((locale) => ({ locale }));
}

export default async function LayoutLingua({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!eLingua(locale)) notFound();
  const dizionario = await caricaDizionario(locale);
  return (
    <ProviderTraduzioni lingua={locale} dizionario={dizionario}>
      {/* L'<html> è nel layout radice, comune a dashboard e admin: la lingua
          giusta per lettori di schermo e traduttori la imposta questo script. */}
      {locale !== 'it' && <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(locale)}` }} />}
      {/* Lo script sopra non lo vede chi legge l'HTML senza eseguirlo: Bing
          usa anche questo meta per capire la lingua (React lo sposta in <head>). */}
      {locale !== 'it' && <meta httpEquiv="content-language" content={locale} />}
      {children}
      <AvvisoLingua />
      <CookieBanner />
    </ProviderTraduzioni>
  );
}
