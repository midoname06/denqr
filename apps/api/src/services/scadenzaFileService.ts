import { planFeaturesSchema } from '@qrv/core';
import { prisma } from '@qrv/db';
import { storage } from '../adapters/storage.js';
import { emails } from '../lib/emails.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;
/** Avviso via email quando mancano al massimo questi giorni alla scadenza. */
const GIORNI_AVVISO = 7;
/** Tra l'avviso e l'eliminazione passano almeno questi giorni, anche se l'avviso è partito tardi. */
const GIORNI_MINIMI_DOPO_AVVISO = 3;

/**
 * Scadenza dei file caricati sui piani con conservazione limitata (Free: 30
 * giorni, `file_retention_days` nelle funzioni del piano). Gira ogni ora:
 *
 * 1. allinea le scadenze al piano attuale: chi è passato a un piano senza
 *    limite perde la scadenza (i file restano), chi è su un piano con limite
 *    e ha file senza scadenza la riceve da oggi (anche i file caricati prima
 *    di questa regola: hanno tutto il periodo davanti, non spariscono subito);
 * 2. a 7 giorni dalla scadenza manda un'email al proprietario, una per
 *    organizzazione, con quanti file e quando;
 * 3. elimina i file scaduti, ma solo se l'avviso è partito da almeno 3 giorni:
 *    nessun file sparisce senza che il proprietario sia stato avvertito.
 */
export async function gestisciScadenzaFile(log: Log) {
  try {
    const ora = new Date();
    const piani = await prisma.plan.findMany({ select: { id: true, features: true } });
    const conLimite = piani
      .map((p) => ({ id: p.id, giorni: planFeaturesSchema.partial().safeParse(p.features).data?.file_retention_days ?? null }))
      .filter((p): p is { id: string; giorni: number } => typeof p.giorni === 'number' && p.giorni > 0);
    const idConLimite = conLimite.map((p) => p.id);

    /* 1. Allineamento al piano attuale. */
    await prisma.uploadedFile.updateMany({
      where: {
        OR: [{ expiresAt: { not: null } }, { expiryWarnedAt: { not: null } }],
        organization: { subscription: { planId: { notIn: idConLimite } } },
      },
      data: { expiresAt: null, expiryWarnedAt: null },
    });
    for (const piano of conLimite) {
      await prisma.uploadedFile.updateMany({
        where: { expiresAt: null, organization: { subscription: { planId: piano.id } } },
        data: { expiresAt: new Date(ora.getTime() + piano.giorni * GIORNO_MS) },
      });
    }

    /* 2. Avvisi, uno per organizzazione. */
    const inScadenza = await prisma.uploadedFile.findMany({
      where: { expiryWarnedAt: null, expiresAt: { not: null, lte: new Date(ora.getTime() + GIORNI_AVVISO * GIORNO_MS) } },
      select: { id: true, orgId: true, expiresAt: true },
    });
    const perOrg = new Map<string, { ids: string[]; prima: Date }>();
    for (const f of inScadenza) {
      const voce = perOrg.get(f.orgId) ?? { ids: [], prima: f.expiresAt! };
      voce.ids.push(f.id);
      if (f.expiresAt! < voce.prima) voce.prima = f.expiresAt!;
      perOrg.set(f.orgId, voce);
    }
    for (const [orgId, voce] of perOrg) {
      try {
        const org = await prisma.organization.findUnique({
          where: { id: orgId },
          select: { owner: { select: { email: true, name: true } } },
        });
        if (!org) continue;
        /* Mai meno di 3 giorni tra l'email e l'eliminazione. */
        const minima = new Date(ora.getTime() + GIORNI_MINIMI_DOPO_AVVISO * GIORNO_MS);
        const scadenza = voce.prima < minima ? minima : voce.prima;
        await emails.filesExpiring(org.owner.email, { nome: org.owner.name, quanti: voce.ids.length, scadenza });
        await prisma.uploadedFile.updateMany({
          where: { id: { in: voce.ids } },
          data: { expiryWarnedAt: ora, expiresAt: scadenza },
        });
        log.info(`file in scadenza: avviso a ${org.owner.email} (${voce.ids.length} file)`);
      } catch (error) {
        log.error({ error, orgId }, 'file in scadenza: invio avviso fallito');
      }
    }

    /* 3. Eliminazione dei file scaduti e già annunciati. */
    const scaduti = await prisma.uploadedFile.findMany({
      where: { expiresAt: { lte: ora }, expiryWarnedAt: { not: null } },
      select: { id: true, key: true, orgId: true },
      take: 500,
    });
    for (const f of scaduti) {
      try {
        await storage.delete(f.key).catch(() => undefined);
        await prisma.uploadedFile.delete({ where: { id: f.id } });
      } catch (error) {
        log.error({ error, fileId: f.id }, 'file scaduto: eliminazione fallita');
      }
    }
    if (scaduti.length > 0) log.info(`file scaduti eliminati: ${scaduti.length}`);
  } catch (error) {
    log.error({ error }, 'file in scadenza: controllo fallito');
  }
}
