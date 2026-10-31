import { metaPagina } from '@/lib/seo';
import { Suspense } from 'react';
import { VerificaEmailPage } from '@/views/auth/VerificaEmailPage';

/* Pagina di servizio: niente indicizzazione. */
export const generateMetadata = metaPagina({
  path: '/verifica-email',
  title: 'Verifica email',
  description: 'Conferma il tuo indirizzo email su DenQr.',
  nascosta: true,
});

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VerificaEmailPage />
    </Suspense>
  );
}
