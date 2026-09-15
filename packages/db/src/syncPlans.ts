import type { Prisma } from '@prisma/client';
import { prisma } from './client.js';
import { PLANS } from './plans.js';

/**
 * Semina la tabella `plans` da `PLANS`: crea i piani che mancano, NON tocca
 * quelli esistenti. Prezzi e limiti si cambiano dal pannello staff
 * (Business → Piani) e devono sopravvivere ai deploy; `plans.ts` è solo il
 * punto di partenza di un'installazione nuova.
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
      update: {},
    });
  }
  return PLANS.length;
}
