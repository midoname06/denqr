import { prisma, emitEvent } from '@qrv/db';
import { AuditAction, audit } from '../lib/audit.js';
import { loadEntitlements } from '../lib/context.js';
import { invalidateQrCache, qrPerEvento } from './qrService.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

/**
 * DenQr IdeaLab dopo un cambio a un piano inferiore: se un account ha più
 * spazi attivi di quanti ne consente il piano, quelli in più si archiviano
 * (restano gli spazi creati per primi). Nessun dato si perde: idee, voti e
 * impostazioni restano, e lo spazio si ripristina dal Cestino quando c'è
 * posto (piano superiore, o archiviandone un altro). `archivedAt` resta
 * vuoto apposta: lo svuotamento automatico del Cestino dopo 30 giorni
 * (cestinoService) tocca solo ciò che l'utente ha spostato lì da sé.
 * Gira ogni ora.
 */
export async function allineaIdeaLabAlPiano(log: Log) {
  try {
    const perOrg = await prisma.qrCode.groupBy({
      by: ['orgId'],
      where: { type: 'idealab', status: { not: 'archived' } },
      _count: { _all: true },
    });
    for (const { orgId, _count } of perOrg) {
      try {
        const limite = (await loadEntitlements(orgId)).limit('idealab_limit');
        if (limite === null || _count._all <= limite) continue;
        const inPiu = await prisma.qrCode.findMany({
          where: { orgId, type: 'idealab', status: { not: 'archived' } },
          orderBy: { createdAt: 'asc' },
          skip: limite,
        });
        for (const qr of inPiu) {
          await prisma.qrCode.update({ where: { id: qr.id }, data: { status: 'archived', archivedAt: null } });
          await invalidateQrCache(qr.shortCode);
          await audit({
            orgId,
            userId: null,
            action: AuditAction.QR_ARCHIVED,
            targetType: 'qr',
            targetId: qr.id,
            metadata: { automatico: true, motivo: 'spazi IdeaLab oltre il limite del piano' },
          });
          void emitEvent({ orgId, type: 'qr.archived', payload: qrPerEvento({ ...qr, status: 'archived' }) }).catch(() => undefined);
        }
        log.info(`idealab: ${inPiu.length} spazi archiviati per il piano (org ${orgId}, limite ${limite})`);
      } catch (error) {
        log.error({ error, orgId }, 'idealab: allineamento al piano non riuscito');
      }
    }
  } catch (error) {
    log.error({ error }, 'idealab: controllo dei limiti di piano fallito');
  }
}
