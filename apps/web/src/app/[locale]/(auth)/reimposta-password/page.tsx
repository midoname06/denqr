import { metaPagina } from '@/lib/seo';
import { Suspense } from 'react';
import { ResetPasswordPage } from '@/views/auth/ResetPasswordPage';

/* Pagina di servizio: niente indicizzazione. */
export const generateMetadata = metaPagina({
  path: '/reimposta-password',
  title: 'Nuova password',
  description: 'Imposta una nuova password per il tuo account DenQr.',
  nascosta: true,
});

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordPage />
    </Suspense>
  );
}
