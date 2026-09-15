import { Suspense } from 'react';
import { AdminSupportoPage } from '@/views/admin/AdminSupportoPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminSupportoPage />
    </Suspense>
  );
}
