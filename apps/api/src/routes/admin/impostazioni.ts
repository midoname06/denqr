import type { FastifyInstance } from 'fastify';
import { prisma } from '@qrv/db';
import { config, hasStripe } from '../../config.js';
import { mailer } from '../../adapters/mail.js';
import { storage } from '../../adapters/storage.js';
import { AuditAction, audit } from '../../lib/audit.js';
import { ctx, requireArea } from '../../lib/context.js';
import { leggiImpostazioni, salvaImpostazioni } from '../../lib/impostazioni.js';

/**
 * Admin → Impostazioni. Le integrazioni si mostrano in sola lettura: le
 * chiavi vivono su Railway, qui si vede solo se ci sono e se funzionano.
 */
export async function impostazioniRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('impostazioni'));

  app.get('/', async () => {
    const [impostazioni, ultimoStripe, ultimoBackup] = await Promise.all([
      leggiImpostazioni(),
      prisma.stripeEvent.findFirst({ orderBy: { createdAt: 'desc' } }),
      prisma.platformBackup.findFirst({ orderBy: { createdAt: 'desc' } }),
    ]);
    return {
      impostazioni,
      integrazioni: {
        stripe: {
          configurato: hasStripe,
          modalita: config.STRIPE_SECRET_KEY?.startsWith('sk_live_') ? 'live' : hasStripe ? 'test' : null,
          webhook: Boolean(config.STRIPE_WEBHOOK_SECRET),
          chiavePubblica: Boolean(config.STRIPE_PUBLISHABLE_KEY),
          ultimoEvento: ultimoStripe?.createdAt.toISOString() ?? null,
        },
        email: { driver: mailer.driver, mittente: config.MAIL_FROM, resend: Boolean(config.RESEND_API_KEY) },
        storage: { driver: storage.driver, bucket: storage.driver === 's3' ? config.S3_BUCKET : null },
        google: Boolean(config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET),
        domini: { sito: config.APP_URL, api: config.API_URL, redirect: config.REDIRECT_URL },
        backup: { ultimo: ultimoBackup?.createdAt.toISOString() ?? null },
      },
    };
  });

  app.put('/', async (request) => {
    const context = ctx(request);
    const salvate = await salvaImpostazioni(request.body);
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.SETTINGS_CHANGED,
      metadata: JSON.parse(JSON.stringify(salvate)),
    });
    return { impostazioni: salvate };
  });
}
