import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';
import { AuditAction, audit } from '../lib/audit.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;
/** Quanti giorni prima della fine parte il promemoria "il regalo sta per finire". */
export const GIORNI_PROMEMORIA = 3;

/**
 * Piano regalato dallo staff a un'organizzazione per un periodo.
 *
 * L'abbonamento passa subito al piano scelto in stato `active` (lo stato è
 * quello che l'app guarda: con `incomplete` o `canceled` l'utente
 * resterebbe Free anche col piano giusto), con `giftEndsAt` come scadenza.
 * Alla scadenza `gestisciRegali` lo riporta al Free; se nel frattempo
 * l'utente paga, `applyPlanChange` cancella il regalo.
 *
 * Un'org che ha già un abbonamento Stripe attivo non può ricevere un regalo:
 * il pagamento successivo di Stripe sovrascriverebbe il piano e l'utente
 * pagherebbe comunque. Va prima annullato da Stripe.
 */
export async function regalaPiano(input: {
  orgId: string;
  planCode: string;
  giorni: number;
  staff: { id: string; name: string; orgId: string };
}) {
  const [org, piano] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: input.orgId },
      include: { owner: { select: { email: true, name: true } }, subscription: { include: { plan: true } } },
    }),
    prisma.plan.findUnique({ where: { code: input.planCode } }),
  ]);
  if (!org) throw new AppError(ErrorCode.NOT_FOUND, 'Organizzazione non trovata');
  if (!piano) throw new AppError(ErrorCode.NOT_FOUND, 'Piano non trovato');
  if (piano.code === 'free') throw new AppError(ErrorCode.VALIDATION_FAILED, 'Scegli un piano a pagamento da regalare');

  const sub = org.subscription;
  const pagatoConStripe =
    sub?.stripeSubscriptionId &&
    ['active', 'trialing', 'past_due'].includes(sub.status) &&
    sub.plan.code !== 'free' &&
    !sub.giftEndsAt;
  if (pagatoConStripe) {
    throw new AppError(
      ErrorCode.CONFLICT,
      `Questa organizzazione paga già il piano ${sub.plan.name} con Stripe: annulla prima l'abbonamento, poi regala il piano.`,
    );
  }

  const ora = new Date();
  const fine = new Date(ora.getTime() + input.giorni * GIORNO_MS);
  const dati = {
    planId: piano.id,
    status: 'active' as const,
    currentPeriodStart: ora,
    currentPeriodEnd: fine,
    cancelAtPeriodEnd: true,
    canceledAt: null,
    // Un vecchio abbonamento Stripe chiuso non deve più toccare questa riga:
    // un suo webhook tardivo riporterebbe l'org al Free durante il regalo.
    stripeSubscriptionId: null,
    freeExpiresAt: null,
    freeWarningSentAt: null,
    giftEndsAt: fine,
    giftedById: input.staff.id,
    giftedByName: input.staff.name,
    giftReminderSentAt: null,
  };
  await prisma.subscription.upsert({
    where: { orgId: org.id },
    create: { orgId: org.id, ...dati },
    update: dati,
  });

  await audit({
    orgId: org.id,
    userId: input.staff.id,
    action: AuditAction.SUBSCRIPTION_GIFTED,
    metadata: { planCode: piano.code, giorni: input.giorni, fine: fine.toISOString() },
  });
  // Anche nel registro dello staff, come le altre azioni del pannello.
  if (input.staff.orgId !== org.id) {
    await audit({
      orgId: input.staff.orgId,
      userId: input.staff.id,
      action: AuditAction.SUBSCRIPTION_GIFTED,
      targetType: 'organization',
      targetId: org.id,
      metadata: { planCode: piano.code, giorni: input.giorni, email: org.owner.email },
    });
  }

  let emailInviata = true;
  try {
    await emails.planGifted(org.owner.email, {
      nome: org.owner.name || 'ciao',
      piano: piano.name,
      scadenza: fine,
      daChi: input.staff.name,
      giorni: input.giorni,
    });
  } catch (error) {
    emailInviata = false;
    console.error('[regalo] email non inviata:', (error as Error).message);
  }

  return {
    piano: { code: piano.code, name: piano.name, status: 'active', giftEndsAt: fine.toISOString() },
    email: org.owner.email,
    emailInviata,
  };
}

/** Toglie il regalo prima della scadenza: l'org torna subito al Free, senza email. */
export async function revocaRegalo(orgId: string, staff: { id: string; orgId: string }) {
  const sub = await prisma.subscription.findUnique({ where: { orgId } });
  if (!sub?.giftEndsAt) throw new AppError(ErrorCode.NOT_FOUND, 'Nessun piano in regalo su questa organizzazione');
  await tornaAlFree(sub.id);
  await audit({
    orgId: staff.orgId,
    userId: staff.id,
    action: AuditAction.SUBSCRIPTION_GIFT_REVOKED,
    targetType: 'organization',
    targetId: orgId,
  });
}

async function tornaAlFree(subscriptionId: string) {
  const free = await prisma.plan.findUnique({ where: { code: 'free' } });
  if (!free) throw new AppError(ErrorCode.INTERNAL, 'Piano Free mancante');
  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: {
      planId: free.id,
      status: 'active',
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      giftEndsAt: null,
      giftedById: null,
      giftedByName: null,
      giftReminderSentAt: null,
    },
  });
}

/**
 * Job periodico: promemoria qualche giorno prima della fine, poi ritorno al
 * Free con l'email "il regalo è terminato". Idempotente: si può lanciare
 * quante volte si vuole.
 */
export async function gestisciRegali(log: Log) {
  try {
    const ora = new Date();

    const daAvvisare = await prisma.subscription.findMany({
      where: {
        giftEndsAt: { gt: ora, lte: new Date(ora.getTime() + GIORNI_PROMEMORIA * GIORNO_MS) },
        giftReminderSentAt: null,
      },
      include: { plan: true, organization: { include: { owner: { select: { email: true, name: true } } } } },
    });
    for (const sub of daAvvisare) {
      const giorni = Math.max(1, Math.ceil((sub.giftEndsAt!.getTime() - ora.getTime()) / GIORNO_MS));
      try {
        await emails.giftEndingSoon(sub.organization.owner.email, {
          nome: sub.organization.owner.name || 'ciao',
          piano: sub.plan.name,
          scadenza: sub.giftEndsAt!,
          giorni,
        });
        await prisma.subscription.update({ where: { id: sub.id }, data: { giftReminderSentAt: ora } });
        log.info(`regalo: promemoria a ${sub.organization.owner.email} (${giorni} giorni)`);
      } catch (error) {
        log.error({ error, orgId: sub.orgId }, 'regalo: promemoria non inviato');
      }
    }

    const scaduti = await prisma.subscription.findMany({
      where: { giftEndsAt: { lte: ora } },
      include: { plan: true, organization: { include: { owner: { select: { email: true, name: true } } } } },
    });
    for (const sub of scaduti) {
      try {
        await tornaAlFree(sub.id);
        log.info(`regalo: ${sub.organization.owner.email} torna al Free (era ${sub.plan.code})`);
      } catch (error) {
        log.error({ error, orgId: sub.orgId }, 'regalo: ritorno al Free non riuscito');
        continue;
      }
      try {
        await emails.giftEnded(sub.organization.owner.email, {
          nome: sub.organization.owner.name || 'ciao',
          piano: sub.plan.name,
        });
      } catch (error) {
        log.error({ error, orgId: sub.orgId }, 'regalo: email di fine non inviata');
      }
    }
  } catch (error) {
    log.error({ error }, 'regalo: job non riuscito');
  }
}
