import { metaPagina } from '@/lib/seo';
import { Suspense } from 'react';
import { RegistratiPage } from '@/views/auth/RegistratiPage';
import { SegnaPassaggioAuth } from '@/components/auth/SegnaPassaggioAuth';

export const generateMetadata = metaPagina({
  path: '/registrati',
  title: 'Crea un account gratis',
  description: 'Registrati gratis a DenQr per salvare i tuoi QR Code, crearne di dinamici e vedere chi li scansiona.',
});

/* `useSearchParams` (per `?next=`) richiede un confine Suspense. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <SegnaPassaggioAuth />
      <RegistratiPage />
    </Suspense>
  );
}
