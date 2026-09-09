'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, type MeResponse } from '@/services/meService';

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

/**
 * Sessione dell'utente per le pagine protette (dashboard).
 *
 * Interroga `GET /me` al montaggio; se non c'è una sessione valida
 * reindirizza a `/login`. `redirect: false` permette di leggere lo stato
 * senza forzare il redirect (usato dalla navbar pubblica, in futuro).
 */
export function useSession(options: { redirect?: boolean } = {}) {
  const { redirect = true } = options;
  const router = useRouter();
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [me, setMe] = useState<MeResponse | null>(null);

  const refresh = useCallback(async () => {
    const res = await getCurrentUser();
    if (res) {
      setMe(res);
      setStatus('authenticated');
    } else {
      setMe(null);
      setStatus('unauthenticated');
      if (redirect) router.replace('/login');
    }
    return res;
  }, [redirect, router]);

  useEffect(() => {
    let active = true;
    getCurrentUser().then((res) => {
      if (!active) return;
      if (res) {
        setMe(res);
        setStatus('authenticated');
      } else {
        setMe(null);
        setStatus('unauthenticated');
        if (redirect) router.replace('/login');
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montaggio
  }, []);

  return { status, me, refresh };
}
