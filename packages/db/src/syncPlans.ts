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
    const esistente = await prisma.plan.findUnique({ where: { code: plan.code }, select: { features: true } });
    if (!esistente) {
      await prisma.plan.create({ data: { code: plan.code, ...data } });
      continue;
    }
    /* Piano già presente: si aggiungono solo le funzioni NUOVE (chiavi che il
       piano salvato non ha ancora, es. `menu`), senza toccare quelle che lo
       staff ha già impostato dal pannello. */
    const salvate = (esistente.features ?? {}) as Record<string, unknown>;
    const mancanti = Object.fromEntries(
      Object.entries(plan.features).filter(([k]) => !(k in salvate)),
    );
    if (Object.keys(mancanti).length > 0) {
      await prisma.plan.update({
        where: { code: plan.code },
        data: { features: { ...salvate, ...mancanti } as Prisma.InputJsonValue },
      });
    }
  }
  return PLANS.length;
}
