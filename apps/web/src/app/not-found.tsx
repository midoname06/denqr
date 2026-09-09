import { Navbar } from '@/components/site/Navbar';
import { Footer } from '@/components/site/Footer';
import { NotFoundPage } from '@/views/NotFoundPage';

/**
 * 404 globale. Non eredita il layout di `(site)` (i route group di
 * Next.js non catturano i percorsi non corrispondenti), quindi qui
 * ricomponiamo Navbar + contenuto + Footer per lo stesso risultato visivo
 * di quando, nella FASE 1, la rotta jolly viveva dentro SiteLayout.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <NotFoundPage />
      </main>
      <Footer />
    </div>
  );
}
