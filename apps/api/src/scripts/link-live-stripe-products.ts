/**
 * Collega ai piani nel DB i prodotti/prezzi LIVE che esistono già su Stripe
 * (creati in un bootstrap precedente), invece di farne creare di nuovi da
 * `bootstrap-stripe.ts` — che con `STRIPE_SECRET_KEY` live e uno
 * `stripeProductId` di test nel DB fallirebbe il retrieve e ne creerebbe
 * di duplicati.
 *
 * Uso (Railway console, da /app/apps/api, con STRIPE_SECRET_KEY già live):
 *   npx tsx src/scripts/link-live-stripe-products.ts
 *
 * Non richiede altro input: legge gli ID prodotto noti (trovati a mano sul
 * pannello Stripe) e recupera i prezzi mensile/annuale dall'API, così non
 * c'è rischio di scambiarli.
 */
import Stripe from 'stripe';
import { prisma } from '@qrv/db';
import { config, hasStripe } from '../config.js';

/** Prodotti live già esistenti su Stripe (dashboard.stripe.com/products), creati il 12 set 2026. */
const PRODOTTI_LIVE: Record<string, string> = {
  starter: 'prod_VF73QeK44Zcecq',
  pro: 'prod_VF73ZSXnl6EyUK',
};

async function main() {
  if (!hasStripe) {
    console.log('STRIPE_SECRET_KEY non configurata: niente da fare.');
    return;
  }
  const stripe = new Stripe(config.STRIPE_SECRET_KEY!, { apiVersion: '2025-02-24.acacia' });

  for (const [code, productId] of Object.entries(PRODOTTI_LIVE)) {
    const plan = await prisma.plan.findUnique({ where: { code } });
    if (!plan) {
      console.log(`✗ piano "${code}" non trovato nel DB, salto.`);
      continue;
    }

    const product = await stripe.products.retrieve(productId);
    const prices = await stripe.prices.list({ product: productId, active: true, limit: 10 });
    const monthly = prices.data.find((p) => p.recurring?.interval === 'month');
    const yearly = prices.data.find((p) => p.recurring?.interval === 'year');
    if (!monthly || !yearly) {
      console.log(`✗ ${code}: prezzo mensile o annuale mancante su ${productId}, salto.`);
      continue;
    }
    if (monthly.unit_amount !== plan.priceMonthly || yearly.unit_amount !== plan.priceYearly) {
      console.log(
        `⚠ ${code}: importi diversi da quelli nel DB (Stripe: ${monthly.unit_amount}/${yearly.unit_amount}, DB: ${plan.priceMonthly}/${plan.priceYearly}). Collego comunque gli ID, ma controlla.`,
      );
    }

    await prisma.plan.update({
      where: { id: plan.id },
      data: {
        stripeProductId: product.id,
        stripePriceMonthlyId: monthly.id,
        stripePriceYearlyId: yearly.id,
      },
    });
    console.log(`✓ ${code} → prodotto ${product.id} · mensile ${monthly.id} · annuale ${yearly.id}`);
  }

  console.log('\nFatto. Verifica su /admin/piani che i prezzi combacino.');
}

main()
  .catch((error) => {
    console.error('❌ Collegamento fallito:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
