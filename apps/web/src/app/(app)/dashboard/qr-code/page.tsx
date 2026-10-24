import { Suspense } from 'react';
import { QrListPage } from '@/views/dashboard/QrListPage';

// `useSearchParams` (?tipo=, ?q=) in Next 15 vuole un confine Suspense.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <QrListPage />
    </Suspense>
  );
}
