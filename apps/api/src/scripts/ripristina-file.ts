import { createHash } from 'node:crypto';
import { prisma } from '@qrv/db';
import { storage } from '../adapters/storage.js';

/**
 * Ricrea la riga di file caricati la cui riga è sparita dal database ma il cui
 * oggetto è ancora nello storage (es. account eliminato prima che la
 * cancellazione togliesse anche i file da R2). Gli id restano gli stessi, così
 * i QR che li usano tornano a funzionare senza modificarli.
 *
 * Uso, dalla console Railway del servizio `@qrv/api`:
 *
 *   pnpm ripristina:file --org <orgId> --utente <userId> --file <id>,<chiave>,<mime>,<nome> [--file …]
 *   … stesso comando con --conferma per scrivere davvero
 *
 * Senza `--conferma` controlla soltanto: che l'oggetto esista nello storage e
 * che l'id sia libero. Gli id già presenti non vengono toccati.
 */
async function main() {
  const args = process.argv.slice(2);
  const valore = (nome: string) => {
    const i = args.indexOf(nome);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const orgId = valore('--org');
  const userId = valore('--utente');
  const conferma = args.includes('--conferma');
  const file = args.flatMap((a, i) => (a === '--file' && args[i + 1] ? [args[i + 1]!] : []));
  if (!orgId || !userId || file.length === 0) {
    console.error('Uso: pnpm ripristina:file --org <orgId> --utente <userId> --file <id>,<chiave>,<mime>,<nome> [--conferma]');
    process.exit(1);
  }
  const org = await prisma.organization.findUnique({ where: { id: orgId }, select: { name: true } });
  if (!org) throw new Error(`Organizzazione ${orgId} non trovata`);
  console.log(`Organizzazione: ${org.name}${conferma ? '' : '  (prova a secco: non scrivo nulla)'}`);

  for (const voce of file) {
    const [id, key, mimeType, originalName] = voce.split(',');
    if (!id || !key || !mimeType || !originalName) {
      console.log(`✗ voce non valida: ${voce}`);
      continue;
    }
    if (await prisma.uploadedFile.findUnique({ where: { id }, select: { id: true } })) {
      console.log(`= ${id} esiste già, lo lascio com'è`);
      continue;
    }
    let body: Buffer;
    try {
      body = await storage.get(key);
    } catch (error) {
      console.log(`✗ ${id}: oggetto non trovato nello storage (${(error as Error).message})`);
      continue;
    }
    console.log(`✓ ${id}: trovato nello storage, ${body.length} byte`);
    if (!conferma) continue;
    await prisma.uploadedFile.create({
      data: {
        id,
        orgId,
        key,
        originalName,
        mimeType,
        size: body.length,
        checksum: createHash('sha256').update(body).digest('hex'),
        uploadedBy: userId,
      },
    });
    console.log(`  → ripristinato in "${org.name}"`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect());
