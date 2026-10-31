import { metaPagina } from '@/lib/seo';

/* Pagina di servizio: niente indicizzazione. */
export const generateMetadata = metaPagina({
  path: '/password-dimenticata',
  title: 'Password dimenticata',
  description: 'Recupera l’accesso al tuo account DenQr.',
  nascosta: true,
});

export { PasswordDimenticataPage as default } from '@/views/auth/PasswordDimenticataPage';
