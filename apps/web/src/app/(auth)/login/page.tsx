import { Suspense } from 'react';
import { LoginPage } from '@/views/auth/LoginPage';

/* `useSearchParams` (per gli errori del callback Google) richiede un
   confine Suspense, altrimenti Next rifiuta il prerender della pagina. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
