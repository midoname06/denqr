export * from '@prisma/client';
export { prisma, createPrismaClient } from './client.js';
export { forOrg, TenantError } from './tenant.js';
export type { TenantClient } from './tenant.js';

export { PLANS } from './plans.js';
export { syncPlans } from './syncPlans.js';
export { emitEvent, TIPI_EVENTO } from './eventi.js';
export type { TipoEvento } from './eventi.js';
