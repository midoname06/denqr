import { Suspense } from 'react';
import { RegistratiPage } from '@/views/auth/RegistratiPage';
import { SegnaPassaggioAuth } from '@/components/auth/SegnaPassaggioAuth';

/* `useSearchParams` (per `?next=`) richiede un confine Suspense. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <SegnaPassaggioAuth />
      <RegistratiPage />
    </Suspense>
  );
}
