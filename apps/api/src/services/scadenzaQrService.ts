import { planFeaturesSchema } from '@qrv/core';
import { prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';
import { invalidateQrCache } from './qrService.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;
/** Avviso via email quando mancano al massimo questi giorni alla scadenza. */
const GIORNI_AVVISO = 7;
/** Tra l'avviso e la scadenza passano almeno questi giorni, anche se l'avviso è partito tardi. */
const GIORNI_MINIMI_DOPO_AVVISO = 3;

/**
 * Scadenza dei QR dinamici sui piani a tempo (Free: 6 mesi,
 * `dynamic_qr_retention_days` nelle funzioni del piano). Gira ogni ora:
 *
 * 1. allinea al piano attuale: chi è passato a un piano senza limite perde la
 *    scadenza e i QR scaduti per il piano tornano attivi (i codici stampati
 *    riprendono a funzionare, niente da ristampare); chi è su un piano a tempo
 *    e ha QR dinamici senza scadenza la riceve da oggi;
 * 2. a 7 giorni dalla scadenza manda un'email al proprietario, una per
 *    organizzazione, con quanti QR e quando;
 * 3. alla scadenza mette i QR in stato "scaduto" (chi li inquadra vede la
 *    pagina "QR scaduto"), ma solo se l'avviso è partito da almeno 3 giorni.
 *    Il QR non si cancella: resta nella dashboard con le sue statistiche.
 *
 * La scadenza per il piano vive in `pianoScadeIl`, separata da `expiresAt`
 * (quella che l'utente sceglie a mano sui piani a pagamento): così tornando
 * a un piano senza limite si toglie solo la nostra, non la sua.
 */
export async function gestisciScadenzaQr(log: Log) {
  try {
    const ora = new Date();
    const piani = await prisma.plan.findMany({ select: { id: true, features: true } });
    const aTempo = piani
      .map((p) => ({ id: p.id, giorni: planFeaturesSchema.partial().safeParse(p.features).data?.dynamic_qr_retention_days ?? null }))
      .filter((p): p is { id: string; giorni: number } => typeof p.giorni === 'number' && p.giorni > 0);
    const idATempo = aTempo.map((p) => p.id);
    const senzaLimite = { organization: { subscription: { planId: { notIn: idATempo } } } };

    /* 1a. Passati a un piano senza limite: i QR scaduti per il piano tornano attivi. */
    const daRiattivare = await prisma.qrCode.findMany({
      where: { ...senzaLimite, status: 'expired', pianoScadeIl: { not: null, lte: ora } },
      select: { id: true, shortCode: true },
    });
    if (daRiattivare.length > 0) {
      await prisma.qrCode.updateMany({
        where: { id: { in: daRiattivare.map((q) => q.id) } },
        data: { status: 'active' },
      });
      for (const q of daRiattivare) await invalidateQrCache(q.shortCode);
      log.info(`QR dinamici: ${daRiattivare.length} riattivati dopo il cambio di piano`);
    }
    await prisma.qrCode.updateMany({
      where: { ...senzaLimite, OR: [{ pianoScadeIl: { not: null } }, { pianoAvvisoIl: { not: null } }] },
      data: { pianoScadeIl: null, pianoAvvisoIl: null },
    });

    /* 1b. Piani a tempo: ogni QR dinamico senza scadenza la riceve da oggi. */
    for (const piano of aTempo) {
      await prisma.qrCode.updateMany({
        where: {
          mode: 'dynamic',
          status: { not: 'archived' },
          pianoScadeIl: null,
          organization: { subscription: { planId: piano.id } },
        },
        data: { pianoScadeIl: new Date(ora.getTime() + piano.giorni * GIORNO_MS) },
      });
    }

    /* 2. Avvisi, uno per organizzazione. */
    const inScadenza = await prisma.qrCode.findMany({
      where: {
        pianoAvvisoIl: null,
        status: { in: ['active', 'paused'] },
        pianoScadeIl: { not: null, lte: new Date(ora.getTime() + GIORNI_AVVISO * GIORNO_MS) },
      },
      select: { id: true, orgId: true, pianoScadeIl: true },
    });
    const perOrg = new Map<string, { ids: string[]; prima: Date }>();
    for (const q of inScadenza) {
      const voce = perOrg.get(q.orgId) ?? { ids: [], prima: q.pianoScadeIl! };
      voce.ids.push(q.id);
      if (q.pianoScadeIl! < voce.prima) voce.prima = q.pianoScadeIl!;
      perOrg.set(q.orgId, voce);
    }
    for (const [orgId, voce] of perOrg) {
      try {
        const org = await prisma.organization.findUnique({
          where: { id: orgId },
          select: { owner: { select: { email: true, name: true } } },
        });
        if (!org) continue;
        /* Mai meno di 3 giorni tra l'email e la scadenza. */
        const minima = new Date(ora.getTime() + GIORNI_MINIMI_DOPO_AVVISO * GIORNO_MS);
        const scadenza = voce.prima < minima ? minima : voce.prima;
        await emails.dynamicQrExpiring(org.owner.email, { nome: org.owner.name, quanti: voce.ids.length, scadenza });
        await prisma.qrCode.updateMany({
          where: { id: { in: voce.ids } },
          data: { pianoAvvisoIl: ora, pianoScadeIl: scadenza },
        });
        log.info(`QR dinamici in scadenza: avviso a ${org.owner.email} (${voce.ids.length} QR)`);
      } catch (error) {
        log.error({ error, orgId }, 'QR dinamici in scadenza: invio avviso fallito');
      }
    }

    /* 3. Scadenza dei QR già annunciati. Solo quelli attivi: uno in pausa
       resta in pausa, e se viene riattivato scade al giro successivo. */
    const scaduti = await prisma.qrCode.findMany({
      where: { status: 'active', pianoScadeIl: { lte: ora }, pianoAvvisoIl: { not: null } },
      select: { id: true, shortCode: true },
      take: 1000,
    });
    if (scaduti.length > 0) {
      await prisma.qrCode.updateMany({
        where: { id: { in: scaduti.map((q) => q.id) } },
        data: { status: 'expired' },
      });
      for (const q of scaduti) await invalidateQrCache(q.shortCode);
      log.info(`QR dinamici scaduti per il piano: ${scaduti.length}`);
    }
  } catch (error) {
    log.error({ error }, 'QR dinamici in scadenza: controllo fallito');
  }
}
