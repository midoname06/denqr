import { Suspense } from 'react';
import { AdminPagamentiPage } from '@/views/admin/AdminPagamentiPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminPagamentiPage />
    </Suspense>
  );
}
