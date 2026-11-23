import { NextResponse, type NextRequest } from 'next/server';
import { LINGUA_BASE, dividiPercorso, paginaTradotta } from '@/i18n/lingue';

/**
 * Lingue del sito pubblico.
 *  - denqr.com/prezzi        → pagina interna /it/prezzi (l'indirizzo non cambia)
 *  - denqr.com/it/prezzi     → redirect a /prezzi (l'italiano non ha prefisso)
 *  - denqr.com/en/prezzi     → pagina inglese, se tradotta; altrimenti redirect
 *                              alla versione italiana (mai pagine "a metà")
 * Nessun redirect in base a IP o lingua del browser: lo sceglie Google con
 * gli `hreflang`, e un avviso nella pagina propone la lingua del browser.
 */
export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const { pathname } = url;
  const [, primo] = pathname.split('/');

  if (primo === LINGUA_BASE) {
    url.pathname = pathname.slice(1 + LINGUA_BASE.length) || '/';
    return NextResponse.redirect(url, 308);
  }

  const { lingua, resto } = dividiPercorso(pathname);
  if (lingua !== LINGUA_BASE) {
    if (paginaTradotta(resto, lingua)) {
      /* La lingua serve anche alla 404 globale, che non riceve i parametri. */
      const headers = new Headers(req.headers);
      headers.set('x-denqr-lingua', lingua);
      return NextResponse.next({ request: { headers } });
    }
    url.pathname = resto;
    return NextResponse.redirect(url, 307);
  }

  url.pathname = `/${LINGUA_BASE}${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  /* Fuori: file statici (con un punto), asset di Next, API, dashboard,
     admin, OAuth, pagine ospitate /p e /f, i turni condivisi da Dshift (/dshift)
     e la pagina dell'app SEDU Tracker (/sedu-app), che non hanno versioni per lingua. */
  matcher: ['/((?!_next|api|dashboard|admin|oauth|dshift/|sedu-app|p/|f/|.*\\..*).*)'],
};
