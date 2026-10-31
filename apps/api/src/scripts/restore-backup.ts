import { gunzipSync } from 'node:zlib';
import { createReadStream, existsSync } from 'node:fs';
import { prisma } from '@qrv/db';
import { storage } from '../adapters/storage.js';
import { creaBackup } from '../services/backupService.js';

/**
 * Ripristina un backup creato da `creaBackup` (vedi `services/backupService.ts`).
 *
 * Uso, dalla console Railway del servizio `@qrv/api`:
 *
 *   pnpm restore:backup --id <idBackup>          # prova a secco: conta le righe, non tocca nulla
 *   pnpm restore:backup --id <idBackup> --conferma  # ripristina davvero
 *   pnpm restore:backup --file /percorso/backup.jsonl.gz [--conferma]
 *
 * Senza `--conferma` non scrive nel database: serve a controllare cosa
 * conterrebbe il ripristino prima di farlo sul serio.
 *
 * Con `--conferma`, PRIMA di cancellare qualunque cosa crea un backup di
 * emergenza dello stato attuale (così un ripristino sbagliato è comunque
 * recuperabile), poi per ogni tabella presente nel file: cancella tutte le
 * righe attuali e inserisce quelle del backup, tabella per tabella, in una
 * sola transazione.
 *
 * Le tabelle fuori dal backup (sessioni, token monouso, registro dei tentativi
 * di accesso…) sono elencate con il motivo in `TABELLE_ESCLUSE`
 * (`services/backupService.ts`). Attenzione: svuotare `users` elimina a cascata
 * anche `sessions`, quindi dopo un ripristino completo tutti devono riaccedere.
 */

/* Stesso ordine di `backupService.ts`: i genitori prima dei figli, per non
   urtare le foreign key durante l'inserimento. */
const ORDINE = [
  'users',
  'oauth_accounts',
  'plans',
  'organizations',
  'organization_members',
  'invitations',
  'subscriptions',
  'invoices',
  'stripe_events',
  'usage_counters',
  'folders',
  'templates',
  'campaigns',
  'uploaded_files',
  'qr_codes',
  'qr_destinations',
  'qr_designs',
  'form_submissions',
  'ideas',
  'idea_votes',
  'idea_emails',
  'quiz_attempts',
  'lost_messages',
  'vote_ballots',
  'tool_ratings',
  'page_events',
  'qr_scan_daily',
  'qr_scan_events',
  'api_keys',
  'webhooks',
  'oauth_clients',
  'oauth_consents',
  'custom_domains',
  'bulk_jobs',
  'notifications',
  'support_tickets',
  'support_messages',
  'audit_logs',
  'newsletter_subscribers',
  'platform_settings',
] as const;

type NomeTabella = (typeof ORDINE)[number];

function argomento(nome: string): string | undefined {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function leggiRighe(buf: Buffer): Promise<Map<NomeTabella, unknown[]>> {
  const testo = gunzipSync(buf).toString('utf8');
  const tabelle = new Map<NomeTabella, unknown[]>();
  let corrente: NomeTabella | null = null;

  for (const linea of testo.split('\n')) {
    if (!linea.trim()) continue;
    const record = JSON.parse(linea) as Record<string, unknown>;
    if (typeof record.tabella === 'string') {
      corrente = ORDINE.includes(record.tabella as NomeTabella) ? (record.tabella as NomeTabella) : null;
      if (corrente && !tabelle.has(corrente)) tabelle.set(corrente, []);
      continue;
    }
    if (record.backup === 'denqr') continue; // riga di intestazione
    if (corrente) tabelle.get(corrente)!.push(record);
  }
  return tabelle;
}

async function main() {
  const id = argomento('id');
  const file = argomento('file');
  const conferma = process.argv.includes('--conferma');

  if (!id && !file) {
    console.error('Uso: pnpm restore:backup --id <idBackup> | --file <percorso.jsonl.gz> [--conferma]');
    process.exit(1);
  }

  let buf: Buffer;
  if (file) {
    if (!existsSync(file)) {
      console.error(`File non trovato: ${file}`);
      process.exit(1);
    }
    buf = await new Promise((resolve, reject) => {
      const pezzi: Buffer[] = [];
      createReadStream(file).on('data', (p) => pezzi.push(p as Buffer)).on('end', () => resolve(Buffer.concat(pezzi))).on('error', reject);
    });
  } else {
    const b = await prisma.platformBackup.findUnique({ where: { id: id! } });
    if (!b) {
      console.error(`Backup non trovato: ${id}`);
      process.exit(1);
    }
    buf = await storage.get(b.storageKey);
  }

  const tabelle = await leggiRighe(buf);

  console.log('Contenuto del backup:');
  for (const nome of ORDINE) {
    const n = tabelle.get(nome)?.length ?? 0;
    if (n > 0) console.log(`  ${nome}: ${n} righe`);
  }

  if (!conferma) {
    console.log('\nProva a secco: nessuna modifica scritta. Rilancia con --conferma per ripristinare davvero.');
    process.exit(0);
  }

  console.log('\nCreo un backup di emergenza dello stato attuale prima di procedere…');
  const emergenza = await creaBackup('manuale');
  console.log(`Backup di emergenza: ${emergenza.id} (${Math.round(emergenza.sizeBytes / 1024)} KB)`);

  type Delegato = { deleteMany: () => Promise<unknown>; createMany: (a: { data: unknown[] }) => Promise<unknown> };
  const delegato = (client: unknown, nome: NomeTabella): Delegato =>
    (client as Record<string, Delegato | undefined>)[mappaDelegato(nome)]!;

  console.log('\nRipristino in corso…');
  await prisma.$transaction(
    async (tx) => {
      const inversa = [...ORDINE].reverse();
      for (const nome of inversa) {
        if (!tabelle.has(nome)) continue;
        await delegato(tx, nome).deleteMany();
      }
      for (const nome of ORDINE) {
        const righe = tabelle.get(nome);
        if (!righe || righe.length === 0) continue;
        await delegato(tx, nome).createMany({ data: righe });
        console.log(`  ${nome}: ${righe.length} righe ripristinate`);
      }
    },
    { timeout: 120_000 },
  );

  console.log('\nRipristino completato.');
  process.exit(0);
}

/* Nome del delegato Prisma (camelCase) a partire dal nome tabella (snake_case). */
function mappaDelegato(nome: NomeTabella): string {
  const mappa: Record<NomeTabella, string> = {
    users: 'user',
    oauth_accounts: 'oauthAccount',
    plans: 'plan',
    organizations: 'organization',
    organization_members: 'organizationMember',
    invitations: 'invitation',
    subscriptions: 'subscription',
    invoices: 'invoice',
    stripe_events: 'stripeEvent',
    usage_counters: 'usageCounter',
    folders: 'folder',
    templates: 'template',
    campaigns: 'campaign',
    uploaded_files: 'uploadedFile',
    qr_codes: 'qrCode',
    qr_destinations: 'qrDestination',
    qr_designs: 'qrDesign',
    form_submissions: 'formSubmission',
    ideas: 'idea',
    idea_votes: 'ideaVote',
    idea_emails: 'ideaEmail',
    quiz_attempts: 'quizAttempt',
    lost_messages: 'lostMessage',
    vote_ballots: 'voteBallot',
    tool_ratings: 'toolRating',
    page_events: 'pageEvent',
    qr_scan_daily: 'qrScanDaily',
    qr_scan_events: 'qrScanEvent',
    api_keys: 'apiKey',
    webhooks: 'webhook',
    oauth_clients: 'oauthClient',
    oauth_consents: 'oauthConsent',
    custom_domains: 'customDomain',
    bulk_jobs: 'bulkJob',
    notifications: 'notification',
    support_tickets: 'supportTicket',
    support_messages: 'supportMessage',
    audit_logs: 'auditLog',
    newsletter_subscribers: 'newsletterSubscriber',
    platform_settings: 'platformSetting',
  };
  return mappa[nome];
}

main().catch((error) => {
  console.error('Ripristino fallito:', error);
  process.exit(1);
});
