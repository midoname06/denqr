import { describe, expect, it, vi } from 'vitest';

// Niente file .env locali: il test deve vedere solo le variabili che imposta.
vi.mock('dotenv', () => ({ config: () => ({}) }));

/* La pagina del QR "File" deve puntare all'API pubblica, mai a localhost:
   è successo in produzione perché API_URL mancava sul servizio redirect. */
async function caricaConfig(env: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  process.env.DATABASE_URL ??= 'postgres://test';
  process.env.ANALYTICS_SALT ??= 'sale-di-prova-abbastanza-lungo';
  return import('../src/config.js');
}

describe('link ai file nelle pagine ospitate', () => {
  it('in produzione, senza API_URL, usa l’API pubblica e non localhost', async () => {
    const { config } = await caricaConfig({ NODE_ENV: 'production', API_URL: undefined, APP_URL: undefined, REDIRECT_URL: undefined });
    expect(config.API_URL).toBe('https://api.denqr.com');
  });

  it('riconosce la produzione anche solo da Railway (senza NODE_ENV)', async () => {
    const { config } = await caricaConfig({ NODE_ENV: undefined, RAILWAY_ENVIRONMENT_NAME: 'production', API_URL: undefined });
    expect(config.API_URL).toBe('https://api.denqr.com');
  });

  it('la pagina File mostra il PDF dall’API e il download con ?download=1', async () => {
    await caricaConfig({ NODE_ENV: 'production', API_URL: undefined, APP_URL: undefined, REDIRECT_URL: undefined });
    const { filePage } = await import('../src/pages/hosted/file.js');
    const html = filePage({ fileId: 'abc123', fileName: 'listino.pdf', kind: 'pdf', title: 'Listino', description: '', directDownload: false });
    expect(html).toContain('src="https://api.denqr.com/api/v1/files/abc123#toolbar=0');
    expect(html).toContain('href="https://api.denqr.com/api/v1/files/abc123?download=1"');
    expect(html).not.toContain('localhost');
  });
});
