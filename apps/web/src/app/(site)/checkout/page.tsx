import type { Metadata } from 'next';

/* Pagina di servizio: niente indicizzazione. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export { CheckoutPage as default } from '@/views/CheckoutPage';
