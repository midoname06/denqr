import { prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';
import { descriviCoupon, trovaCodicePromozionale } from './billingService.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;
/** Tetto per giro: la campagna è un promemoria, non un invio di massa. */
const MAX_PER_GIRO = 200;

/**
 * Campagna coupon per i piani gratuiti. Una volta al giorno scrive a chi è
 * ancora gratuito, si è iscritto da abbastanza tempo, ha l'email verificata
 * e non riceve la promo da almeno `cadenzaGiorni`. Il codice va risolto su
 * Stripe a ogni giro: se è stato spento o è scaduto, la campagna si ferma da
 * sola invece di promettere uno sconto che non esiste.
 */
export async function inviaCampagnaCoupon(log: Log) {
  try {
    const { campagnaCoupon: c } = await leggiImpostazioni();
    if (!c.attiva || !c.codice) return;

    const promo = await trovaCodicePromozionale(c.codice);
    if (!promo) {
      log.error({ codice: c.codice }, 'campagna coupon: codice non valido o spento su Stripe, nessun invio');
      return;
    }
    const sconto = descriviCoupon(promo.coupon);
    const durata =
      promo.coupon.duration === 'repeating'
        ? ` per ${promo.coupon.duration_in_months} mesi`
        : promo.coupon.duration === 'forever'
          ? ' per sempre'
          : ' sul primo pagamento';

    const ora = new Date();
    const candidati = await prisma.subscription.findMany({
      where: {
        plan: { code: 'free' },
        organization: { createdAt: { lte: new Date(ora.getTime() - c.minGiorniDaIscrizione * GIORNO_MS) } },
        OR: [{ promoEmailSentAt: null }, { promoEmailSentAt: { lte: new Date(ora.getTime() - c.cadenzaGiorni * GIORNO_MS) } }],
      },
      include: { organization: { include: { owner: { select: { email: true, name: true, emailVerifiedAt: true } } } } },
      orderBy: { promoEmailSentAt: { sort: 'asc', nulls: 'first' } },
      take: MAX_PER_GIRO,
    });

    let inviate = 0;
    for (const sub of candidati) {
      const { owner } = sub.organization;
      if (!owner.emailVerifiedAt) continue;
      try {
        await emails.couponPromo(owner.email, { nome: owner.name, codice: promo.code, sconto, durata });
        await prisma.subscription.update({ where: { id: sub.id }, data: { promoEmailSentAt: ora } });
        inviate += 1;
      } catch (error) {
        log.error({ error, orgId: sub.orgId }, 'campagna coupon: invio fallito');
      }
    }
    if (inviate > 0) log.info(`campagna coupon: ${inviate} email inviate con il codice ${promo.code}`);
  } catch (error) {
    log.error({ error }, 'campagna coupon: giro fallito');
  }
}
