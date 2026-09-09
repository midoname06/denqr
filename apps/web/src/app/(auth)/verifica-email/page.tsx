import { Suspense } from 'react';
import { VerificaEmailPage } from '@/views/auth/VerificaEmailPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VerificaEmailPage />
    </Suspense>
  );
}
