import { Prisma } from '@prisma/client';
import { prisma } from './client.js';

/**
 * Modelli isolati per organizzazione: ogni query deve portare l'orgId.
 * Chi non è in questa lista (User, Session, Plan…) è globale per definizione.
 */
const TENANT_MODELS = new Set<string>([
  'OrganizationMember',
  'Invitation',
  'Subscription',
  'Invoice',
  'UsageCounter',
  'QrCode',
  'QrDestination',
  'QrDesign',
  'Folder',
  'Template',
  'Campaign',
  'QrScanEvent',
  'QrScanDaily',
  'UploadedFile',
  'ApiKey',
  'Webhook',
  'ApiEvent',
  'OauthClient',
  'CustomDomain',
  'BulkJob',
  'AuditLog',
  'Notification',
]);

const READ_OPS = new Set([
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
]);

/** Operazioni che richiedono un `where` già esplicito sull'organizzazione. */
const STRICT_WRITE_OPS = new Set(['update', 'delete', 'upsert']);

export class TenantError extends Error {
  override readonly name = 'TenantError';
}

type AnyArgs = Record<string, unknown>;

function mergeWhere(args: AnyArgs, orgId: string): AnyArgs {
  const where = (args.where ?? {}) as Record<string, unknown>;
  return { ...args, where: { ...where, orgId } };
}

/**
 * Restituisce un client Prisma vincolato a una singola organizzazione.
 *
 * - letture: `orgId` viene iniettato nel `where`
 * - `findUnique` diventa `findFirst` (l'orgId non è un campo unico)
 * - `create` / `createMany`: `orgId` viene impostato d'ufficio
 * - `update` / `delete` / `upsert`: il chiamante DEVE passare l'orgId nel
 *   `where`, altrimenti viene sollevato un TenantError. Meglio fallire in modo
 *   rumoroso che scrivere per sbaglio sui dati di un altro tenant.
 */
export function forOrg(orgId: string) {
  if (!orgId) throw new TenantError('orgId mancante: impossibile creare il client');

  return prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (!model || !TENANT_MODELS.has(model)) {
            return query(args);
          }

          const a = (args ?? {}) as AnyArgs;

          if (READ_OPS.has(operation)) {
            return query(mergeWhere(a, orgId));
          }

          if (operation === 'findUnique' || operation === 'findUniqueOrThrow') {
            const next = mergeWhere(a, orgId);
            const delegate = (prisma as unknown as Record<string, any>)[
              lowerFirst(model)
            ];
            return operation === 'findUnique'
              ? delegate.findFirst(next)
              : delegate.findFirstOrThrow(next);
          }

          if (operation === 'create') {
            const data = (a.data ?? {}) as Record<string, unknown>;
            return query({ ...a, data: { ...data, orgId } });
          }

          if (operation === 'createMany' || operation === 'createManyAndReturn') {
            const raw = a.data;
            const rows = Array.isArray(raw) ? raw : [raw];
            return query({
              ...a,
              data: rows.map((row) => ({
                ...(row as Record<string, unknown>),
                orgId,
              })),
            });
          }

          if (operation === 'updateMany' || operation === 'deleteMany') {
            return query(mergeWhere(a, orgId));
          }

          if (STRICT_WRITE_OPS.has(operation)) {
            const where = (a.where ?? {}) as Record<string, unknown>;
            if (where.orgId !== orgId) {
              throw new TenantError(
                `${model}.${operation}: il where deve contenere orgId="${orgId}". ` +
                  'Usa updateMany/deleteMany oppure passa esplicitamente orgId.',
              );
            }
            return query(a);
          }

          return query(a);
        },
      },
    },
  });
}

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

export type TenantClient = ReturnType<typeof forOrg>;

/** Riesporta i tipi Prisma per comodità dei consumatori. */
export type { Prisma };
