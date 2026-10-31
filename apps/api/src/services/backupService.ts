import { gzipSync } from 'node:zlib';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { storage } from '../adapters/storage.js';

/**
 * Backup del database fatto dall'applicazione.
 *
 * Su Railway Hobby non c'è il PITR e nel container manca `pg_dump`: si
 * esporta tabella per tabella in JSON Lines (una riga = un record, prima
 * riga di ogni blocco `{"tabella": …}`), si comprime e si mette sullo
 * storage dei file (R2), in `orgs/_piattaforma/`. Il file è leggibile a
 * occhio e ripristinabile con uno script; il ripristino non è un bottone
 * apposta, è un'operazione da fare con calma.
 */

const ORG_BACKUP = '_piattaforma';
const PAGINA = 5_000;
const AUTOMATICI_DA_TENERE = 14;
const GIORNO_MS = 86_400_000;

type Origine = 'manuale' | 'automatico';

/** Ordine: prima le tabelle da cui dipendono le altre, così un ripristino
    in sequenza non urta le foreign key. */
export const TABELLE: { nome: string; leggi: (skip: number) => Promise<unknown[]> }[] = [
  { nome: 'users', leggi: (skip) => prisma.user.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'oauth_accounts', leggi: (skip) => prisma.oauthAccount.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'plans', leggi: (skip) => prisma.plan.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'organizations', leggi: (skip) => prisma.organization.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'organization_members', leggi: (skip) => prisma.organizationMember.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'invitations', leggi: (skip) => prisma.invitation.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'subscriptions', leggi: (skip) => prisma.subscription.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'invoices', leggi: (skip) => prisma.invoice.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'stripe_events', leggi: (skip) => prisma.stripeEvent.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'usage_counters', leggi: (skip) => prisma.usageCounter.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'folders', leggi: (skip) => prisma.folder.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'templates', leggi: (skip) => prisma.template.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'campaigns', leggi: (skip) => prisma.campaign.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'uploaded_files', leggi: (skip) => prisma.uploadedFile.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'qr_codes', leggi: (skip) => prisma.qrCode.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'qr_destinations', leggi: (skip) => prisma.qrDestination.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'qr_designs', leggi: (skip) => prisma.qrDesign.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'form_submissions', leggi: (skip) => prisma.formSubmission.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'ideas', leggi: (skip) => prisma.idea.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'idea_votes', leggi: (skip) => prisma.ideaVote.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'idea_emails', leggi: (skip) => prisma.ideaEmail.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'quiz_attempts', leggi: (skip) => prisma.quizAttempt.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'lost_messages', leggi: (skip) => prisma.lostMessage.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'vote_ballots', leggi: (skip) => prisma.voteBallot.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'tool_ratings', leggi: (skip) => prisma.toolRating.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'page_events', leggi: (skip) => prisma.pageEvent.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'qr_scan_daily', leggi: (skip) => prisma.qrScanDaily.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'qr_scan_events', leggi: (skip) => prisma.qrScanEvent.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'api_keys', leggi: (skip) => prisma.apiKey.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'webhooks', leggi: (skip) => prisma.webhook.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'oauth_clients', leggi: (skip) => prisma.oauthClient.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'oauth_consents', leggi: (skip) => prisma.oauthConsent.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'custom_domains', leggi: (skip) => prisma.customDomain.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'bulk_jobs', leggi: (skip) => prisma.bulkJob.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'notifications', leggi: (skip) => prisma.notification.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'support_tickets', leggi: (skip) => prisma.supportTicket.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'support_messages', leggi: (skip) => prisma.supportMessage.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'audit_logs', leggi: (skip) => prisma.auditLog.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'newsletter_subscribers', leggi: (skip) => prisma.newsletterSubscriber.findMany({ skip, take: PAGINA, orderBy: { id: 'asc' } }) },
  { nome: 'platform_settings', leggi: (skip) => prisma.platformSetting.findMany({ skip, take: PAGINA, orderBy: { key: 'asc' } }) },
];

/**
 * Tabelle che NON finiscono nel backup, ognuna con il motivo. Ogni modello di
 * `schema.prisma` deve stare in `TABELLE` o qui: `test/backup.test.ts` fallisce
 * se se ne aggiunge uno nuovo senza decidere (è così che ne erano rimaste fuori
 * undici, tra cui le risposte dei moduli).
 */
export const TABELLE_ESCLUSE: Record<string, string> = {
  sessions: 'si rifanno con un nuovo accesso; un ripristino non deve riportare in vita sessioni vecchie',
  verification_tokens: 'link monouso a scadenza breve',
  login_attempts: 'registro di sicurezza ad alto volume, non serve per ripartire',
  api_events: 'coda degli eventi dei webhook, si svuota da sola dopo 30 giorni',
  webhook_deliveries: 'tentativi di consegna dei webhook, transitori',
  oauth_authorization_codes: 'codici monouso di pochi minuti',
  oauth_tokens: 'le app collegate chiedono un nuovo accesso',
  platform_backups: 'è l\'indice dei backup stessi',
  vote_codes: 'codici di verifica DenQr Vote monouso di 30 minuti, si eliminano dopo un giorno',
};

/* `JSON.stringify` non sa serializzare i BigInt (es. dimensioni file). */
function riga(record: unknown): string {
  return JSON.stringify(record, (_k, v) => (typeof v === 'bigint' ? v.toString() : v));
}

export async function creaBackup(origine: Origine, createdById?: string) {
  const inizio = new Date();
  const pezzi: string[] = [riga({ backup: 'denqr', versione: 1, creato: inizio.toISOString(), origine })];
  const tabelle: Record<string, number> = {};

  for (const t of TABELLE) {
    let skip = 0;
    let totale = 0;
    for (;;) {
      const righe = await t.leggi(skip);
      if (righe.length === 0) break;
      if (totale === 0) pezzi.push(riga({ tabella: t.nome }));
      for (const r of righe) pezzi.push(riga(r));
      totale += righe.length;
      skip += righe.length;
      if (righe.length < PAGINA) break;
    }
    tabelle[t.nome] = totale;
  }

  const corpo = gzipSync(Buffer.from(pezzi.join('\n') + '\n', 'utf8'), { level: 6 });
  const nome = `denqr-backup-${inizio.toISOString().replace(/[:.]/g, '-')}.jsonl.gz`;
  const salvato = await storage.put({
    body: corpo,
    contentType: 'application/gzip',
    originalName: nome,
    orgId: ORG_BACKUP,
  });

  return prisma.platformBackup.create({
    data: {
      storageKey: salvato.key,
      sizeBytes: salvato.size,
      tabelle,
      origine,
      createdById: createdById ?? null,
    },
  });
}

export function listaBackup() {
  return prisma.platformBackup.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
}

export async function urlDownloadBackup(id: string): Promise<string> {
  const b = await prisma.platformBackup.findUnique({ where: { id } });
  if (!b) throw new AppError(ErrorCode.NOT_FOUND, 'Backup non trovato');
  return storage.signedUrl(b.storageKey, 900);
}

export async function eliminaBackup(id: string): Promise<void> {
  const b = await prisma.platformBackup.findUnique({ where: { id } });
  if (!b) throw new AppError(ErrorCode.NOT_FOUND, 'Backup non trovato');
  await storage.delete(b.storageKey).catch(() => undefined);
  await prisma.platformBackup.delete({ where: { id } });
}

/**
 * Backup automatico: uno al giorno, tenendo gli ultimi 14. I manuali non si
 * toccano mai. Chiamato all'avvio e poi ogni ora: fa qualcosa solo se
 * l'ultimo automatico ha più di 24 ore.
 */
export async function backupAutomaticoSeServe(log: { info: (m: string) => void; error: (o: unknown, m: string) => void }) {
  try {
    const ultimo = await prisma.platformBackup.findFirst({
      where: { origine: 'automatico' },
      orderBy: { createdAt: 'desc' },
    });
    if (ultimo && Date.now() - ultimo.createdAt.getTime() < GIORNO_MS) return;

    const fatto = await creaBackup('automatico');
    log.info(`backup automatico creato (${Math.round(fatto.sizeBytes / 1024)} KB)`);

    const vecchi = await prisma.platformBackup.findMany({
      where: { origine: 'automatico' },
      orderBy: { createdAt: 'desc' },
      skip: AUTOMATICI_DA_TENERE,
    });
    for (const v of vecchi) await eliminaBackup(v.id);
  } catch (error) {
    log.error({ error }, 'backup automatico fallito');
  }
}
