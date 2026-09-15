import { Suspense } from 'react';
import { RegistratiPage } from '@/views/auth/RegistratiPage';

/* `useSearchParams` (per `?next=`) richiede un confine Suspense. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <RegistratiPage />
    </Suspense>
  );
}
