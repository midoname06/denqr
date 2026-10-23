import { metaPagina } from '@/lib/seo';
import { Suspense } from 'react';
import { LoginPage } from '@/views/auth/LoginPage';

export const generateMetadata = metaPagina({
  path: '/login',
  title: 'Accedi',
  description: 'Accedi a DenQr per gestire i tuoi QR Code, i menu digitali, le pagine e i moduli.',
  /* Chi cerca "DenQr" deve arrivare alla home, non al modulo di accesso. */
  nascosta: true,
});

/* `useSearchParams` (per gli errori del callback Google) richiede un
   confine Suspense, altrimenti Next rifiuta il prerender della pagina. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
