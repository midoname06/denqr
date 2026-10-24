import { Navbar } from '@/components/site/Navbar';
import { Footer } from '@/components/site/Footer';
import { NotFoundPage } from '@/views/NotFoundPage';

/** 404 delle pagine del sito che chiamano `notFound()` (es. una guida che non esiste): è dentro il layout della lingua. */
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
