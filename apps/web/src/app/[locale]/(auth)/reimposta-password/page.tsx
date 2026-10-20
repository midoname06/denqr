import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordPage } from '@/views/auth/ResetPasswordPage';

/* Pagina di servizio: niente indicizzazione. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordPage />
    </Suspense>
  );
}
