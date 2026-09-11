import type { Prisma } from '@prisma/client';
import { prisma } from './client.js';
import { PLANS } from './plans.js';

/**
 * Allinea la tabella `plans` a `PLANS` (upsert per `code`).
 *
 * I piani vivono nel codice: cambiare prezzo o limite in `plans.ts` deve
 * bastare, senza ricordarsi di lanciare il seed in produzione. L'API la
 * chiama all'avvio; è idempotente e sono cinque righe.
 */
export async function syncPlans(): Promise<number> {
  for (const plan of PLANS) {
    const data = {
      name: plan.name,
      description: plan.description,
      priceMonthly: plan.priceMonthly,
      priceYearly: plan.priceYearly,
      sortOrder: plan.sortOrder,
      isPublic: plan.isPublic,
      features: plan.features as unknown as Prisma.InputJsonValue,
    };
    await prisma.plan.upsert({
      where: { code: plan.code },
      create: { code: plan.code, ...data },
      update: data,
    });
  }
  return PLANS.length;
}
