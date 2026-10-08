import { REDIRECT_URL } from '@/lib/api';

export const dynamic = 'force-dynamic';

/** Intestazioni del visitatore che il redirect usa per le statistiche. */
const DA_INOLTRARE = ['user-agent', 'accept-language', 'x-forwarded-for', 'x-real-ip'];

/**
 * DenQr Page: `denqr.com/p/<nome>`. La pagina la costruisce il redirect (ha
 * il database e la cache dei QR); qui la si chiede e la si restituisce,
 * restando sull'indirizzo del sito.
 *
 * Non è un semplice rewrite di Next perché quello non passa l'indirizzo e il
 * dispositivo di chi visita: nelle statistiche ogni visita risultava fatta
 * dal nostro server, nei Paesi Bassi.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const intestazioni = new Headers();
  for (const nome of DA_INOLTRARE) {
    const valore = request.headers.get(nome);
    if (valore) intestazioni.set(nome, valore);
  }
  /* Railway riscrive X-Forwarded-For sulla chiamata da qui al redirect (lì
     diventa l'indirizzo di questo server): l'indirizzo vero del visitatore
     viaggia in un'intestazione nostra, che il redirect legge solo su /p/. */
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip')?.trim();
  if (ip) intestazioni.set('x-denqr-ip', ip);

  let risposta: Response;
  try {
    risposta = await fetch(`${REDIRECT_URL.replace(/\/$/, '')}/p/${encodeURIComponent(slug)}`, {
      headers: intestazioni,
      redirect: 'manual',
      cache: 'no-store',
    });
  } catch {
    return new Response('Pagina momentaneamente non disponibile. Riprova tra poco.', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '30' },
    });
  }

  const uscita = new Headers({
    'content-type': risposta.headers.get('content-type') ?? 'text/html; charset=utf-8',
    'cache-control': 'no-store',
  });
  const destinazione = risposta.headers.get('location');
  if (destinazione) uscita.set('location', destinazione);
  const vuota = risposta.status >= 300 && risposta.status < 400;
  return new Response(vuota ? null : await risposta.text(), { status: risposta.status, headers: uscita });
}
