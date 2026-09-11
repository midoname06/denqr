import { Suspense } from 'react';
import { AnalyticsPage } from '@/views/dashboard/AnalyticsPage';

// `useSearchParams` in Next 15 vuole un confine Suspense nella pagina.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <AnalyticsPage />
    </Suspense>
  );
}
