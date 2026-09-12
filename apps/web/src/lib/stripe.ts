import { loadStripe, type Stripe } from '@stripe/stripe-js';

let promessa: Promise<Stripe | null> | null = null;
let chiaveCaricata: string | null = null;

/** Stripe.js caricato una volta sola per chiave pubblica. */
export function getStripe(publishableKey: string): Promise<Stripe | null> {
  if (!promessa || chiaveCaricata !== publishableKey) {
    chiaveCaricata = publishableKey;
    promessa = loadStripe(publishableKey, { locale: 'it' });
  }
  return promessa;
}
