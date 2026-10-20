import { headers } from 'next/headers';
import { Navbar } from '@/components/site/Navbar';
import { Footer } from '@/components/site/Footer';
import { NotFoundPage } from '@/views/NotFoundPage';
import { ProviderTraduzioni } from '@/i18n/Traduzioni';
import { caricaDizionario } from '@/i18n/server';
import { LINGUA_BASE, eLingua } from '@/i18n/lingue';

/**
 * 404 globale. Non eredita il layout di `(site)` (i route group di
 * Next.js non catturano i percorsi non corrispondenti), quindi qui
 * ricomponiamo Navbar + contenuto + Footer per lo stesso risultato visivo
 * di quando, nella FASE 1, la rotta jolly viveva dentro SiteLayout.
 * La lingua arriva dal middleware (`x-denqr-lingua`) per le pagine /en, /es…
 */
export default async function NotFound() {
  const intestazione = (await headers()).get('x-denqr-lingua') ?? LINGUA_BASE;
  const lingua = eLingua(intestazione) ? intestazione : LINGUA_BASE;
  const dizionario = await caricaDizionario(lingua);
  return (
    <ProviderTraduzioni lingua={lingua} dizionario={dizionario}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <NotFoundPage />
        </main>
        <Footer />
      </div>
    </ProviderTraduzioni>
  );
}
