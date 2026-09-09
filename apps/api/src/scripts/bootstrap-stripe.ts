/**
 * Crea (o aggiorna) su Stripe i prodotti e i prezzi corrispondenti ai piani
 * seminati nel database, e salva gli id ottenuti su `plans`.
 *
 *   pnpm stripe:bootstrap
 *
 * Richiede STRIPE_SECRET_KEY in .env. Senza, esce con un messaggio chiaro:
 * il billing continua a funzionare in modalità locale.
 */
import Stripe from 'stripe';
import { prisma } from '@qrv/db';
import { config, hasStripe } from '../config.js';

async function main() {
  if (!hasStripe) {
    console.log('STRIPE_SECRET_KEY non configurata: nessuna azione.');
    console.log('Il billing gira in modalità locale — i piani si cambiano dalla UI.');
    return;
  }

  const stripe = new Stripe(config.STRIPE_SECRET_KEY!, { apiVersion: '2025-02-24.acacia' });
  const plans = await prisma.plan.findMany({ where: { isPublic: true, priceMonthly: { gt: 0 } } });

  for (const plan of plans) {
    console.log(`▸ ${plan.name}`);

    const product =
      (plan.stripeProductId &&
        (await stripe.products.retrieve(plan.stripeProductId).catch(() => null))) ||
      (await stripe.products.create({
        name: `DenQr — ${plan.name}`,
        description: plan.description,
        metadata: { planCode: plan.code },
      }));

    const monthly = await stripe.prices.create({
      product: product.id,
      currency: plan.currency,
      unit_amount: plan.priceMonthly,
      recurring: { interval: 'month' },
      metadata: { planCode: plan.code, interval: 'month' },
    });

    const yearly = await stripe.prices.create({
      product: product.id,
      currency: plan.currency,
      unit_amount: plan.priceYearly,
      recurring: { interval: 'year' },
      metadata: { planCode: plan.code, interval: 'year' },
    });

    await prisma.plan.update({
      where: { id: plan.id },
      data: {
        stripeProductId: product.id,
        stripePriceMonthlyId: monthly.id,
        stripePriceYearlyId: yearly.id,
      },
    });

    console.log(`  ✓ prodotto ${product.id} · mensile ${monthly.id} · annuale ${yearly.id}`);
  }

  console.log('\n✅ Bootstrap Stripe completato.');
  console.log('   Ricorda di configurare il webhook:');
  console.log(`   stripe listen --forward-to ${config.API_URL}/api/v1/webhooks/stripe`);
}

main()
  .catch((error) => {
    console.error('❌ Bootstrap fallito:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
