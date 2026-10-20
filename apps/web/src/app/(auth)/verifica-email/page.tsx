import type { Metadata } from 'next';
import { Suspense } from 'react';
import { VerificaEmailPage } from '@/views/auth/VerificaEmailPage';

/* Pagina di servizio: niente indicizzazione. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VerificaEmailPage />
    </Suspense>
  );
}
