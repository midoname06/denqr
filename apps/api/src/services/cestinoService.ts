import { CESTINO_GIORNI } from '@qrv/core';
import { prisma, emitEvent } from '@qrv/db';
import { AuditAction, audit } from '../lib/audit.js';
import { invalidateQrCache, qrPerEvento } from './qrService.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

/** QR eliminati per giro: il resto al giro dopo, senza tenere occupato il database. */
const PER_GIRO = 200;

/**
 * Svuota il cestino dei QR spostati lì da più di CESTINO_GIORNI giorni:
 * eliminazione definitiva, come "Elimina per sempre" (scansioni, destinazioni,
 * risposte e idee se ne vanno con il QR, onDelete: Cascade). Gira ogni ora.
 * Conta da `archivedAt`: i QR archiviati dalla moderazione non ce l'hanno e
 * restano dove sono.
 */
export async function svuotaCestinoScaduto(log: Log) {
  try {
    const limite = new Date(Date.now() - CESTINO_GIORNI * 24 * 60 * 60 * 1000);
    const scaduti = await prisma.qrCode.findMany({
      where: { status: 'archived', archivedAt: { not: null, lt: limite } },
      orderBy: { archivedAt: 'asc' },
      take: PER_GIRO,
    });
    for (const qr of scaduti) {
      try {
        /* Ricontrollo nella stessa scrittura: se nel frattempo è stato ripristinato, resta. */
        const { count } = await prisma.qrCode.deleteMany({ where: { id: qr.id, status: 'archived', archivedAt: { lt: limite } } });
        if (count === 0) continue;
        if (qr.shortCode) await invalidateQrCache(qr.shortCode);
        await audit({
          orgId: qr.orgId,
          userId: null,
          action: AuditAction.QR_DELETED,
          targetType: 'qr',
          targetId: qr.id,
          metadata: { name: qr.name, type: qr.type, automatico: true, motivo: `cestino oltre ${CESTINO_GIORNI} giorni` },
        });
        void emitEvent({ orgId: qr.orgId, type: 'qr.deleted', payload: qrPerEvento(qr) }).catch(() => undefined);
      } catch (error) {
        log.error({ error, qrId: qr.id }, 'cestino: eliminazione automatica non riuscita');
      }
    }
    if (scaduti.length) log.info(`cestino: ${scaduti.length} QR eliminati dopo ${CESTINO_GIORNI} giorni`);
  } catch (error) {
    log.error({ error }, 'cestino: controllo fallito');
  }
}
