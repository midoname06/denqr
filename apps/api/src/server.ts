import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import multipart from '@fastify/multipart';
import Fastify, { type FastifyInstance } from 'fastify';
import { config, hasStripe, isProduction } from './config.js';
import { cache } from './adapters/cache.js';
import { storage } from './adapters/storage.js';
import { mailer } from './adapters/mail.js';
import { billing } from './adapters/billing.js';
import { registerErrorHandler } from './lib/http.js';
import { authRoutes } from './routes/auth.js';
import { oauthRoutes } from './routes/oauth.js';
import { meRoutes } from './routes/me.js';
import { publicQrRoutes, qrRoutes } from './routes/qr.js';
import { folderRoutes } from './routes/folders.js';
import { fileRoutes, publicFileRoutes } from './routes/files.js';
import { analyticsRoutes } from './routes/analytics.js';
import { menuRoutes } from './routes/menu.js';
import { developerRoutes } from './routes/developer.js';
import { oauthPublicRoutes, oauthUserRoutes } from './routes/oauthProvider.js';
import { billingRoutes, publicBillingRoutes } from './routes/billing.js';
import { adminRoutes } from './routes/admin.js';
import { publicRoutes } from './routes/public.js';
import { webhookRoutes } from './routes/webhooks.js';
import { bloccoManutenzione, leggiManutenzione } from './lib/manutenzione.js';

export async function buildServer(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: isProduction
      ? { level: 'info' }
      : {
          level: 'info',
          transport: undefined,
          // Log compatto e leggibile in sviluppo
          serializers: {
            req: (r) => ({ method: r.method, url: r.url }),
            res: (r) => ({ statusCode: r.statusCode }),
          },
        },
    trustProxy: true,
    bodyLimit: 25 * 1024 * 1024,
  });

  await app.register(helmet, { contentSecurityPolicy: false });

  await app.register(cors, {
    origin: [config.APP_URL, config.REDIRECT_URL],
    credentials: true,
  });

  await app.register(cookie, { secret: config.AUTH_SECRET });
  /* Serve a `request.file()` nelle rotte di upload. Il tetto qui è una
     rete di sicurezza del trasporto: il limite vero, per piano, lo applica
     la rotta dopo aver letto il file. */
  await app.register(multipart, { limits: { fileSize: 100 * 1024 * 1024, files: 1 } });
  // Il token endpoint OAuth riceve form-urlencoded, come vuole la RFC 6749.
  app.addContentTypeParser('application/x-www-form-urlencoded', { parseAs: 'string' }, (_req, body, done) => {
    try {
      done(null, Object.fromEntries(new URLSearchParams(body as string)));
    } catch (error) {
      done(error as Error, undefined);
    }
  });

  await app.register(rateLimit, {
    max: 300,
    timeWindow: '1 minute',
    // Le rotte di autenticazione hanno un limite più stretto (vedi sotto).
    keyGenerator: (request) => request.ip,
  });

  registerErrorHandler(app);

  /* L'API non è un sito: senza robots.txt Google provava a indicizzare rotte
     come /api/v1/oauth/token e le segnava come pagine 404 in Search Console. */
  app.get('/robots.txt', async (_request, reply) => {
    reply.type('text/plain; charset=utf-8');
    return 'User-agent: *\nDisallow: /\n';
  });

  /* --------------------------------------------------------- diagnostica -- */
  app.get('/health', async () => ({
    status: 'ok',
    version: 'v1',
    drivers: {
      cache: cache.driver,
      storage: storage.driver,
      mail: mailer.driver,
      billing: billing.driver,
    },
    stripe: hasStripe ? 'configurato' : 'modalità locale',
    timestamp: new Date().toISOString(),
  }));

  /* -------------------------------------------------------------- rotte -- */
  await app.register(
    async (api) => {
      // Manutenzione: chiude tutto tranne webhook, staff, sessione e file
      // pubblici (i QR su qr.denqr.com non passano di qui e non si fermano).
      api.addHook('onRequest', bloccoManutenzione);

      api.get('/stato', async () => {
        const m = await leggiManutenzione();
        return { manutenzione: { attiva: m.attiva, messaggio: m.messaggio } };
      });

      await api.register(
        async (auth) => {
          // Brute force: 20 tentativi al minuto per IP sulle rotte di accesso.
          await auth.register(rateLimit, { max: 20, timeWindow: '1 minute' });
          await auth.register(authRoutes);
          await auth.register(oauthRoutes);
        },
        { prefix: '/auth' },
      );

      await api.register(
        async (pub) => {
          // Modulo contatti e newsletter sono aperti a chiunque: 5 invii al
          // minuto per IP bastano a una persona e fermano gli abusi.
          await pub.register(rateLimit, { max: 5, timeWindow: '1 minute' });
          await pub.register(publicRoutes);
        },
        { prefix: '/public' },
      );

      await api.register(meRoutes, { prefix: '/me' });
      await api.register(publicQrRoutes, { prefix: '/qr' });
      await api.register(qrRoutes, { prefix: '/qr' });
      await api.register(folderRoutes, { prefix: '/folders' });
      await api.register(publicFileRoutes, { prefix: '/files' });
      await api.register(fileRoutes, { prefix: '/files' });
      await api.register(analyticsRoutes, { prefix: '/analytics' });
      await api.register(menuRoutes, { prefix: '/menu' });
      await api.register(developerRoutes, { prefix: '/developer' });
      await api.register(
        async (oauth) => {
          await oauth.register(rateLimit, { max: 60, timeWindow: '1 minute' });
          await oauth.register(oauthPublicRoutes);
        },
        { prefix: '/oauth' },
      );
      await api.register(oauthUserRoutes, { prefix: '/oauth' });
      await api.register(publicBillingRoutes, { prefix: '/billing' });
      await api.register(billingRoutes, { prefix: '/billing' });
      await api.register(adminRoutes, { prefix: '/admin' });

      // Scope isolato: qui il body arriva come Buffer grezzo (serve alla
      // verifica della firma Stripe) invece che come JSON già parsificato.
      await api.register(webhookRoutes, { prefix: '/webhooks' });
    },
    { prefix: '/api/v1' },
  );

  return app;
}
