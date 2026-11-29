/**
 * Testi dei piani, condivisi tra la pagina Prezzi e il Checkout: cosa si
 * guadagna passando a quel piano, scritto una volta sola.
 *
 * `features` dell'API è un contratto tecnico, non testo: le due cose
 * restano separate di proposito.
 */
export const PUNTI: Record<string, string[]> = {
  free: [
    'QR Code statici illimitati',
    '3 QR dinamici, 500 scansioni ciascuno',
    'QR dinamici attivi 6 mesi',
    'Account attivo 12 mesi',
    'Logo, colori e cornici personalizzati',
    'Fino a 3 file da 5 MB, online 30 giorni',
    'Statistiche di base, 30 giorni',
    'Download PNG e SVG',
  ],
  starter: [
    'Tutto del piano Free, e in più:',
    '12 QR dinamici, scansioni illimitate, senza scadenza',
    '5 pagine DenQr Page',
    '1 modulo DenQr Form con QR e risposte',
    'Scadenza programmata sui codici',
    'Bulk QR: fino a 100 codici alla volta',
    'Statistiche avanzate, 90 giorni',
    'API e webhook: 500 richieste al mese',
    'File fino a 10 MB, quanti ne vuoi, per sempre',
    'Download anche in PDF · 2 GB di spazio',
  ],
  pro: [
    'Tutto del piano Starter, e in più:',
    '100 QR dinamici',
    '10 pagine DenQr Page',
    '5 moduli DenQr Form',
    'File fino a 20 MB · protezione con password',
    'Regole per paese e città (Smart URL)',
    'API e webhook: 3.000 richieste al mese',
    'Bulk fino a 1.000 · 10 GB · supporto prioritario',
  ],
};

/** Frase breve sotto il nome del piano, per chi è pensato. */
export const PER_CHI: Record<string, string> = {
  starter: 'Per chi stampa davvero: negozi, ristoranti, eventi.',
  pro: 'Per attività e professionisti che tracciano tante campagne.',
};

export function euro(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}
