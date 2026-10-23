import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

loadEnv({ path: resolve(process.cwd(), '../../.env') });
loadEnv({ path: resolve(process.cwd(), '.env') });

/* In produzione i valori predefiniti sono i domini pubblici: se una variabile
   manca su Railway, meglio un link giusto che uno a localhost. */
const prod = process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4001),
  APP_URL: z.string().url().default(prod ? 'https://denqr.com' : 'http://localhost:3000'),
  /** Serve alle pagine ospitate per i link ai file caricati (foto, PDF, audio).
      Prima il default era localhost anche in produzione, e tutti i file
      delle pagine ospitate puntavano lì. */
  API_URL: z
    .string()
    .url()
    .default(prod ? 'https://api.denqr.com' : 'http://localhost:4000'),
  REDIRECT_URL: z.string().url().default(prod ? 'https://qr.denqr.com' : 'http://localhost:4001'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional(),
  ANALYTICS_SALT: z.string().min(16),
  /** Database MaxMind proprio (es. GeoLite2-City). Se manca, vedi GEOIP_AUTO_DOWNLOAD. */
  GEOIP_MMDB_PATH: z.string().optional(),
  /** `0` per non scaricare DB-IP Lite all'avvio (default: lo scarica). */
  GEOIP_AUTO_DOWNLOAD: z.string().optional(),
  /** Monitoraggio errori: senza DSN Sentry resta spento. */
  SENTRY_DSN: z.string().url().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('\n❌ Configurazione non valida in apps/redirect:');
  for (const issue of parsed.error.issues) console.error(`  • ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const config = parsed.data;

if (prod && /localhost|127\.0\.0\.1/.test(config.API_URL)) {
  console.warn(`⚠️  API_URL punta a ${config.API_URL}: i file nelle pagine ospitate non si apriranno.`);
}
