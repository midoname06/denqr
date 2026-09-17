import type { Prisma } from '@prisma/client';
import { prisma } from './client.js';

/** Tipi di evento che un'organizzazione può ricevere via webhook. */
export const TIPI_EVENTO = [
  'qr.created',
  'qr.updated',
  'qr.destination_changed',
  'qr.archived',
  'qr.deleted',
  'qr.scanned',
] as const;
export type TipoEvento = (typeof TIPI_EVENTO)[number];

/**
 * Registra un evento e prepara una consegna per ogni webhook attivo che lo
 * ascolta. Solo scritture su DB: la consegna vera la fa il job dell'API
 * (`consegnaWebhook`), così questa funzione può girare anche nel redirect
 * senza rallentare la risposta.
 *
 * Se l'organizzazione non ha webhook e il tipo non serve al log, l'evento
 * viene comunque salvato: il log eventi in dashboard è anche uno strumento
 * di debug per chi sta integrando l'API.
 */
export async function emitEvent(input: { orgId: string; type: TipoEvento; payload: Prisma.InputJsonValue }): Promise<void> {
  const hooks = await prisma.webhook.findMany({
    where: { orgId: input.orgId, active: true, events: { has: input.type } },
    select: { id: true },
  });
  await prisma.apiEvent.create({
    data: {
      orgId: input.orgId,
      type: input.type,
      payload: input.payload,
      ...(hooks.length > 0
        ? { deliveries: { createMany: { data: hooks.map((h) => ({ webhookId: h.id })) } } }
        : {}),
    },
  });
}
