import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

// Le variabili stanno nella root del monorepo: un solo .env per tutte le app.
loadEnv({ path: resolve(process.cwd(), '../../.env') });
loadEnv({ path: resolve(process.cwd(), '.env') });

const bool = (fallback: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? fallback : v === 'true' || v === '1'));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),

  APP_URL: z.string().url().default('http://localhost:3000'),
  API_URL: z.string().url().default('http://localhost:4000'),
  REDIRECT_URL: z.string().url().default('http://localhost:4001'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL è obbligatoria: vedi infra/env.template'),

  REDIS_URL: z.string().optional(),

  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET deve essere lungo almeno 32 caratteri'),
  SESSION_TTL_HOURS: z.coerce.number().default(8),

  // `.trim()`: incollando le chiavi nel pannello di Railway ci scappa uno
  // spazio in testa o in coda, e Google risponde "invalid_client" senza dire
  // perché. Successo davvero, meglio non farlo succedere di nuovo.
  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().optional(),
  GITHUB_CLIENT_ID: z.string().trim().optional(),
  GITHUB_CLIENT_SECRET: z.string().trim().optional(),

  ANALYTICS_SALT: z.string().min(16),
  GEOIP_MMDB_PATH: z.string().optional(),

  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  LOCAL_STORAGE_PATH: z.string().default('./uploads'),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default('us-east-1'),
  S3_BUCKET: z.string().default('denqr'),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_FORCE_PATH_STYLE: bool(true),

  // `resend` usa l'API HTTP (porta 443, mai bloccata dagli host); `smtp` è il
  // fallback generico; `log` stampa in console per lo sviluppo.
  MAIL_DRIVER: z.enum(['log', 'smtp', 'resend']).default('log'),
  RESEND_API_KEY: z.string().optional(),
  /** Template Resend (id o alias, pubblicato) dell'email "piano in regalo". Se l'invio
      col template fallisce si ripiega sull'HTML generato in `lib/emails.ts`. */
  RESEND_TEMPLATE_PIANO_REGALATO: z.string().default('piano-regalato'),
  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_SECURE: bool(false),
  MAIL_FROM: z.string().default('DenQr <no-reply@denqr.com>'),
  /** Casella che riceve i messaggi del modulo contatti del sito pubblico. */
  CONTACT_TO: z.string().email().default('supporto@denqr.com'),
  /** Segreto della firma dei webhook Resend (Svix), per le disiscrizioni. */
  RESEND_WEBHOOK_SECRET: z.string().optional(),

  /** Menu digitale: lettura del menu cartaceo e traduzioni (Claude). Senza chiave i pulsanti AI non compaiono. */
  ANTHROPIC_API_KEY: z.string().trim().optional(),
  AI_MODEL: z.string().trim().default('claude-sonnet-5'),
  /** Foto stock per i piatti del menu (Unsplash, chiave "Access Key" dell'app). */
  UNSPLASH_ACCESS_KEY: z.string().trim().optional(),

  /** Monitoraggio errori: senza DSN Sentry resta spento. */
  SENTRY_DSN: z.string().url().optional(),

  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PUBLISHABLE_KEY: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  console.error(`\n❌ Configurazione non valida:\n${issues}\n`);
  console.error('   Genera il file con:  pnpm setup:env\n');
  process.exit(1);
}

export const config = parsed.data;

export const isProduction = config.NODE_ENV === 'production';
export const isTest = config.NODE_ENV === 'test';

/** Stripe è configurato solo se abbiamo la chiave segreta. */
export const hasStripe = Boolean(config.STRIPE_SECRET_KEY);

/** OAuth attivo per provider. */
export const oauthProviders = {
  google: Boolean(config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET),
  github: Boolean(config.GITHUB_CLIENT_ID && config.GITHUB_CLIENT_SECRET),
};

export type Config = typeof config;
