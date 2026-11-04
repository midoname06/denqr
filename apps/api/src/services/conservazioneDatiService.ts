import { prisma } from '@qrv/db';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO = 24 * 60 * 60 * 1000;

/**
 * Tempi di conservazione promessi nella Privacy Policy (§ "Per quanto tempo
 * li conserviamo"). Se cambi un numero qui, cambia anche il testo della
 * policy in tutte le lingue (`views/PrivacyPage.tsx`, `content/legal`).
 */
export const CONSERVAZIONE = {
  /** Tentativi di accesso (email, IP, browser): servono contro gli attacchi. */
  tentativiAccessoGiorni: 90,
  /** Sessioni già scadute: dopo, IP e browser della sessione spariscono. */
  sessioniScaduteGiorni: 30,
  /** Registro attività: resta, ma l'IP viene cancellato dopo un anno. */
  ipRegistroGiorni: 365,
  /** Richieste di assistenza chiuse (messaggi compresi). */
  ticketChiusiGiorni: 730,
} as const;

/**
 * Applica i tempi di conservazione: gira una volta al giorno. Ogni pulizia è
 * indipendente, così un errore in una non blocca le altre.
 */
export async function applicaConservazioneDati(log: Log) {
  const ora = Date.now();
  const passi: [string, () => Promise<{ count: number }>][] = [
    ['tentativi di accesso', () =>
      prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(ora - CONSERVAZIONE.tentativiAccessoGiorni * GIORNO) } } })],
    ['sessioni scadute', () =>
      prisma.session.deleteMany({ where: { expiresAt: { lt: new Date(ora - CONSERVAZIONE.sessioniScaduteGiorni * GIORNO) } } })],
    ['IP del registro attività', () =>
      prisma.auditLog.updateMany({
        where: { ip: { not: null }, createdAt: { lt: new Date(ora - CONSERVAZIONE.ipRegistroGiorni * GIORNO) } },
        data: { ip: null },
      })],
    ['richieste di assistenza chiuse', () =>
      prisma.supportTicket.deleteMany({
        where: { risoltoAt: { not: null, lt: new Date(ora - CONSERVAZIONE.ticketChiusiGiorni * GIORNO) } },
      })],
  ];
  for (const [nome, passo] of passi) {
    try {
      const { count } = await passo();
      if (count) log.info(`conservazione dati: ${count} ${nome} eliminati o anonimizzati`);
    } catch (error) {
      log.error({ error }, `conservazione dati: pulizia "${nome}" non riuscita`);
    }
  }
}
