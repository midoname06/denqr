import type { FastifyInstance } from 'fastify';
import { requireArea } from '../../lib/context.js';
import { controllaDestinazioniQr, statoMonitoraggio } from '../../services/monitoraggioService.js';

/** System → Monitoraggio: stato dei servizi e alert. */
export async function monitoraggioRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('monitoraggio'));

  app.get('/', async () => statoMonitoraggio());

  /** Rilancia subito il controllo delle destinazioni QR (di norma ogni 6 ore). */
  app.post('/controlla-qr', async (request) => {
    await controllaDestinazioniQr(request.log);
    return statoMonitoraggio();
  });
}
