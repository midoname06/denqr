import { Suspense } from 'react';
import { AdminStaffPage } from '@/views/admin/AdminStaffPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminStaffPage />
    </Suspense>
  );
}
