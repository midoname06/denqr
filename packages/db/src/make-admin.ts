/**
 * Promuove (o retrocede) un account a staff della piattaforma.
 *
 *   pnpm --filter @qrv/db run admin -- tua@email.com
 *   pnpm --filter @qrv/db run admin -- tua@email.com --revoca
 *
 * In produzione va lanciato con la DATABASE_URL di Railway, per esempio:
 *   DATABASE_URL="postgresql://..." pnpm --filter @qrv/db run admin -- tua@email.com
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const argomenti = process.argv.slice(2);
  const email = argomenti.find((a) => !a.startsWith('--'))?.trim().toLowerCase();
  const revoca = argomenti.includes('--revoca');

  if (!email) {
    console.error('Uso: pnpm --filter @qrv/db run admin -- tua@email.com [--revoca]');
    process.exit(1);
  }

  const utente = await prisma.user.findUnique({ where: { email } });
  if (!utente) {
    console.error(`❌ Nessun account con l'indirizzo ${email}`);
    process.exit(1);
  }

  const aggiornato = await prisma.user.update({
    where: { email },
    data: { isAdmin: !revoca },
  });

  console.log(
    aggiornato.isAdmin
      ? `✅ ${aggiornato.email} ora è staff: apri /admin sul sito.`
      : `✅ ${aggiornato.email} non è più staff.`,
  );
}

main()
  .catch((error) => {
    console.error('❌ Operazione fallita:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
