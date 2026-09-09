#!/usr/bin/env node
/**
 * Crea il file `.env` nella root a partire da `infra/env.template`,
 * generando i segreti casuali. Non sovrascrive un `.env` esistente.
 *
 *   pnpm setup:env            crea .env se manca
 *   pnpm setup:env --force    rigenera i segreti (mantiene gli altri valori)
 */
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const templatePath = resolve(root, 'infra/env.template');
const envPath = resolve(root, '.env');
const force = process.argv.includes('--force');

if (existsSync(envPath) && !force) {
  console.log('• .env esiste già — nessuna modifica (usa --force per rigenerare i segreti)');
  process.exit(0);
}

const secret = (bytes) => randomBytes(bytes).toString('hex');

let content = readFileSync(templatePath, 'utf8')
  .replace(/^AUTH_SECRET=.*$/m, `AUTH_SECRET=${secret(32)}`)
  .replace(/^ANALYTICS_SALT=.*$/m, `ANALYTICS_SALT=${secret(24)}`);

// In modalità --force conserva i valori già personalizzati (chiavi Stripe, OAuth…)
if (existsSync(envPath)) {
  const previous = Object.fromEntries(
    readFileSync(envPath, 'utf8')
      .split('\n')
      .filter((line) => line.includes('=') && !line.trimStart().startsWith('#'))
      .map((line) => {
        const index = line.indexOf('=');
        return [line.slice(0, index).trim(), line.slice(index + 1)];
      }),
  );
  const keep = [
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'STRIPE_PUBLISHABLE_KEY',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GITHUB_CLIENT_ID',
    'GITHUB_CLIENT_SECRET',
    'GEOIP_MMDB_PATH',
    'DATABASE_URL',
    'REDIS_URL',
    'STORAGE_DRIVER',
  ];
  for (const key of keep) {
    if (previous[key]) {
      content = content.replace(
        new RegExp(`^${key}=.*$`, 'm'),
        `${key}=${previous[key]}`,
      );
    }
  }
}

writeFileSync(envPath, content, 'utf8');
console.log('✓ .env creato con segreti generati');
console.log('  Rivedi DATABASE_URL e REDIS_URL se non usi Docker Compose.');
