import { defineConfig } from 'vitest/config';

/**
 * `config.ts` valida l'ambiente all'import e ferma il processo se manca
 * qualcosa: nei test si passano valori finti ma validi. Nessun test tocca
 * il database o servizi esterni.
 */
export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      AUTH_SECRET: 'segreto-di-test-lungo-almeno-trentadue-caratteri-ok',
      ANALYTICS_SALT: 'sale-di-test-lungo-16',
    },
  },
});
