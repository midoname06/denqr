import { headers } from 'next/headers';
import { Navbar } from '@/components/site/Navbar';
import { Footer } from '@/components/site/Footer';
import { NotFoundPage } from '@/views/NotFoundPage';
import { ProviderTraduzioni } from '@/i18n/Traduzioni';
import { caricaDizionario } from '@/i18n/server';
import { LINGUA_BASE, eLingua } from '@/i18n/lingue';
import { Radice, viewportRadice } from '@/components/radice/Radice';
import { CookieBanner } from '@/components/site/CookieBanner';

export const viewport = viewportRadice;
export const metadata = { title: 'Pagina non trovata — DenQr', robots: { index: false } };

/**
 * 404 globale (`global-not-found`): con due layout radice nessuno dei due
 * avvolge gli indirizzi che non esistono, quindi la pagina disegna da sé
 * `<html>` (con la lingua giusta), Navbar, contenuto e Footer.
 * La lingua arriva dal middleware (`x-denqr-lingua`) per le pagine /en, /es…
 */
export default async function NotFound() {
  const intestazione = (await headers()).get('x-denqr-lingua') ?? LINGUA_BASE;
  const lingua = eLingua(intestazione) ? intestazione : LINGUA_BASE;
  const dizionario = await caricaDizionario(lingua);
  return (
    <Radice lang={lingua} cookieBanner={false}>
      <ProviderTraduzioni lingua={lingua} dizionario={dizionario} sito>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <NotFoundPage />
          </main>
          <Footer />
        </div>
        <CookieBanner />
      </ProviderTraduzioni>
    </Radice>
  );
}
