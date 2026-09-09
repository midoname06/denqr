import { buildServer } from './server.js';
import { config } from './config.js';
import { cache } from './adapters/cache.js';
import { storage } from './adapters/storage.js';
import { mailer } from './adapters/mail.js';
import { billing } from './adapters/billing.js';

const app = await buildServer();

try {
  await app.listen({ port: config.PORT, host: '0.0.0.0' });
  app.log.info(
    `API pronta su ${config.API_URL}  ·  cache=${cache.driver} storage=${storage.driver} mail=${mailer.driver} billing=${billing.driver}`,
  );
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    app.log.info('arresto in corso…');
    await app.close();
    await cache.close();
    process.exit(0);
  });
}
