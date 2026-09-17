import { buildRedirectServer } from './server.js';
import { config } from './config.js';
import { cache } from './resolver.js';
import { preparaGeoIp } from './geoip.js';
import { initSentry } from './sentry.js';

initSentry();

const app = await buildRedirectServer();

// Il database geografico si scarica in background: il server ascolta subito.
preparaGeoIp();

try {
  await app.listen({ port: config.PORT, host: '0.0.0.0' });
  app.log.info(`Redirect pronto su ${config.REDIRECT_URL}  ·  cache=${cache.driver}`);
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
