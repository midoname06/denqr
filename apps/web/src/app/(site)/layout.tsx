import { Navbar } from '@/components/site/Navbar';
import { Footer } from '@/components/site/Footer';

/**
 * Layout delle pagine pubbliche: navbar navy sticky + contenuto + footer.
 * Server Component: Navbar/Footer sono Client Component, ma il wrapper non
 * ha bisogno di stato proprio (Next.js gestisce già lo scroll-to-top alla
 * navigazione, a differenza della SPA con React Router della FASE 1).
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="spazio-barra-app flex min-h-screen flex-col lg:pb-0">
      <a
        href="#contenuto"
        className="sr-only rounded-input bg-yellow-500 px-4 py-2 text-body font-bold text-navy-900 focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-100"
      >
        Vai al contenuto principale
      </a>
      <Navbar />
      <main id="contenuto" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
