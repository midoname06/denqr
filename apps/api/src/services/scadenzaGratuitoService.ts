import { prisma } from '@qrv/db';
import { storage } from '../adapters/storage.js';
import { emails } from '../lib/emails.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;
const giorniDaOra = (n: number) => new Date(Date.now() + n * GIORNO_MS);

/**
 * Scadenza degli account sul piano gratuito. Gira una volta al giorno:
 *
 * 1. allinea i campi allo stato del piano: chi è passato a pagamento perde la
 *    scadenza, chi è (tornato) gratuito ne riceve una nuova da oggi;
 * 2. a `giorniAvviso` dalla scadenza manda l'email di avviso al proprietario;
 * 3. alla scadenza elimina l'organizzazione con i suoi file nello storage (e
 *    il proprietario, se non ha più nulla) — ma solo se l'avviso è partito da almeno `giorniAvviso` giorni:
 *    nessuno viene eliminato senza essere stato avvertito per tempo.
 */
export async function gestisciScadenzaPianoGratuito(log: Log) {
  try {
    const { pianoGratuito } = await leggiImpostazioni();
    if (!pianoGratuito.attivo) return;
    const { giorniScadenza, giorniAvviso } = pianoGratuito;
    const ora = new Date();

    await prisma.subscription.updateMany({
      where: {
        plan: { code: { not: 'free' } },
        OR: [{ freeExpiresAt: { not: null } }, { freeWarningSentAt: { not: null } }],
      },
      data: { freeExpiresAt: null, freeWarningSentAt: null },
    });
    await prisma.subscription.updateMany({
      where: { plan: { code: 'free' }, freeExpiresAt: null },
      data: { freeExpiresAt: giorniDaOra(giorniScadenza) },
    });

    const daAvvisare = await prisma.subscription.findMany({
      where: {
        plan: { code: 'free' },
        freeWarningSentAt: null,
        freeExpiresAt: { lte: giorniDaOra(giorniAvviso) },
      },
      include: { organization: { include: { owner: { select: { email: true, name: true } } } } },
    });
    for (const sub of daAvvisare) {
      const scadenza = sub.freeExpiresAt!;
      const giorni = Math.max(1, Math.ceil((scadenza.getTime() - ora.getTime()) / GIORNO_MS));
      try {
        await emails.freeAccountExpiring(sub.organization.owner.email, {
          nome: sub.organization.owner.name,
          giorni,
          scadenza,
        });
        await prisma.subscription.update({ where: { id: sub.id }, data: { freeWarningSentAt: ora } });
        log.info(`piano gratuito: avviso di scadenza a ${sub.organization.owner.email} (${giorni} giorni)`);
      } catch (error) {
        log.error({ error, orgId: sub.orgId }, 'piano gratuito: invio avviso fallito');
      }
    }

    const daEliminare = await prisma.subscription.findMany({
      where: {
        plan: { code: 'free' },
        freeExpiresAt: { lte: ora },
        freeWarningSentAt: { lte: giorniDaOra(-giorniAvviso) },
      },
      include: { organization: { select: { id: true, name: true, ownerId: true } } },
    });
    for (const sub of daEliminare) {
      const { id: orgId, name, ownerId } = sub.organization;
      try {
        /* I file caricati stanno nello storage, fuori dal database: si
           cancellano prima, altrimenti resterebbero lì senza proprietario. */
        const file = await prisma.uploadedFile.findMany({ where: { orgId }, select: { key: true } });
        for (const f of file) await storage.delete(f.key).catch(() => undefined);
        await prisma.$transaction(async (tx) => {
          await tx.organization.delete({ where: { id: orgId } });
          const altro = await tx.user.findUnique({
            where: { id: ownerId },
            select: { isAdmin: true, _count: { select: { ownedOrgs: true, memberships: true } } },
          });
          if (altro && !altro.isAdmin && altro._count.ownedOrgs === 0 && altro._count.memberships === 0) {
            await tx.user.delete({ where: { id: ownerId } });
          }
        });
        log.info(`piano gratuito: eliminata "${name}" (${orgId}) per scadenza`);
      } catch (error) {
        log.error({ error, orgId }, 'piano gratuito: eliminazione fallita');
      }
    }
  } catch (error) {
    log.error({ error }, 'piano gratuito: controllo scadenze fallito');
  }
}
