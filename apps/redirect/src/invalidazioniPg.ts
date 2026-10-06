import pg from 'pg';
import { config } from './config.js';

/**
 * Invalidazioni della cache dei QR attraverso Postgres (`LISTEN`/`NOTIFY`).
 *
 * In produzione non c'è Redis: la cache del redirect vive nella memoria del
 * suo processo, e l'avviso "questo QR è cambiato" che l'API pubblicava sulla
 * cache non arrivava mai qui. Risultato: un QR eliminato, messo in pausa o con
 * una nuova destinazione restava servito dalla memoria fino alla scadenza.
 *
 * API e redirect condividono però lo stesso database, che ha già un canale di
 * avvisi tra processi: l'API fa `pg_notify('qr_invalidate', shortCode)` e qui
 * una connessione dedicata resta in ascolto. Se la connessione cade si
 * ricollega da sola; nel frattempo vale comunque la scadenza breve della cache.
 */
export const CANALE_PG = 'qr_invalidate';

export function ascoltaInvalidazioniPg(onShortCode: (shortCode: string) => void): void {
  let attesa = 1000;

  const connetti = async () => {
    const client = new pg.Client({ connectionString: config.DATABASE_URL });
    const riprova = () => {
      client.removeAllListeners();
      client.end().catch(() => undefined);
      setTimeout(() => void connetti(), attesa).unref();
      attesa = Math.min(attesa * 2, 60_000);
    };
    client.on('error', (error) => {
      console.warn('[invalidazioni] connessione Postgres persa:', error.message);
      riprova();
    });
    client.on('notification', (msg) => {
      if (msg.channel === CANALE_PG && msg.payload) onShortCode(msg.payload);
    });
    try {
      await client.connect();
      await client.query(`LISTEN ${CANALE_PG}`);
      attesa = 1000;
      console.log('[invalidazioni] in ascolto su Postgres');
    } catch (error) {
      console.warn('[invalidazioni] impossibile ascoltare Postgres:', (error as Error).message);
      riprova();
    }
  };

  void connetti();
}
