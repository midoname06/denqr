import { prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;
/** Quanti giorni prima della fine parte l'avviso "il tuo piano sta per scadere". */
export const GIORNI_AVVISO_PIANO = 7;

/**
 * Avviso una settimana prima della fine di un abbonamento a pagamento.
 *
 * Riguarda gli abbonamenti che SMETTONO davvero: quelli annullati
 * (`cancelAtPeriodEnd`) con la fine del periodo entro 7 giorni. Un
 * abbonamento che si rinnova da solo non scade, quindi non riceve nulla; il
 * piano regalato ha già il suo promemoria (`regaloService`) e il piano
 * gratuito il suo (`scadenzaGratuitoService`).
 *
 * Una sola email per periodo: `expiryReminderFor` ricorda per quale fine è
 * partita. Se l'utente riattiva e poi annulla di nuovo, la data cambia e
 * l'avviso si riarma.
 */
export async function avvisaPianiInScadenza(log: Log) {
  try {
    const ora = new Date();
    const entro = new Date(ora.getTime() + GIORNI_AVVISO_PIANO * GIORNO_MS);
    const candidati = await prisma.subscription.findMany({
      where: {
        status: { in: ['active', 'trialing'] },
        cancelAtPeriodEnd: true,
        giftEndsAt: null,
        plan: { code: { not: 'free' } },
        currentPeriodEnd: { gt: ora, lte: entro },
      },
      select: {
        id: true,
        currentPeriodEnd: true,
        expiryReminderFor: true,
        plan: { select: { name: true } },
        organization: { select: { owner: { select: { email: true, name: true } } } },
      },
      take: 200,
    });

    for (const s of candidati) {
      const fine = s.currentPeriodEnd!;
      if (s.expiryReminderFor && s.expiryReminderFor.getTime() === fine.getTime()) continue;
      try {
        const owner = s.organization.owner;
        const giorni = Math.max(1, Math.ceil((fine.getTime() - ora.getTime()) / GIORNO_MS));
        await emails.planExpiring(owner.email, { nome: owner.name, piano: s.plan.name, scadenza: fine, giorni });
        await prisma.subscription.update({ where: { id: s.id }, data: { expiryReminderFor: fine } });
        log.info(`piano in scadenza: avviso a ${owner.email} (${s.plan.name}, fine ${fine.toISOString().slice(0, 10)})`);
      } catch (error) {
        log.error({ error, subscriptionId: s.id }, 'piano in scadenza: invio avviso fallito');
      }
    }
  } catch (error) {
    log.error({ error }, 'piano in scadenza: controllo fallito');
  }
}
