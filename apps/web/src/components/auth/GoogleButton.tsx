'use client';

import { API_URL } from '@/lib/api';
import { useLingua, useT } from '@/i18n/Traduzioni';

/** Logo "G" ufficiale di Google, inline per non dipendere da asset esterni. */
function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.2l6.8-6.8C35.8 2.2 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.7 24c0-1.6.3-3.1.8-4.6l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.3 0 11.7-2.1 15.6-5.7l-7.7-6c-2.1 1.4-4.8 2.3-7.9 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

/**
 * "Continua con Google": è un link, non un bottone JS. Il browser segue il
 * redirect dell'API verso Google e torna sul callback con la sessione già
 * impostata via cookie.
 */
export function GoogleButton({
  label = 'Continua con Google',
  next,
  newsletter,
}: {
  label?: string;
  next?: string | null;
  /** Casella "novità" spuntata nella registrazione: l'API iscrive solo con questo. */
  newsletter?: boolean;
}) {
  const tr = useT();
  // `next`: dove tornare dopo il giro su Google (l'API lo tiene in un cookie).
  /* La lingua del sito: per gli account nuovi e per chi accede, così la
     dashboard si apre nella lingua da cui si è entrati. */
  const lingua = useLingua();
  const parametri = new URLSearchParams({
    ...(next ? { next } : {}),
    lingua,
    ...(newsletter ? { newsletter: '1' } : {}),
  }).toString();
  const href = `${API_URL}/api/v1/auth/google${parametri ? `?${parametri}` : ''}`;
  return (
    <a
      href={href}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-input border border-line-strong bg-white text-body font-semibold text-ink transition-colors hover:border-ink-subtle hover:bg-canvas focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:outline-none"
    >
      <GoogleG />
      {tr(label)}
    </a>
  );
}
