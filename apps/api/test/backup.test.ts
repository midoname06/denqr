import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@qrv/db', () => ({ prisma: {} }));
vi.mock('../src/adapters/storage.js', () => ({ storage: {} }));

const { TABELLE, TABELLE_ESCLUSE } = await import('../src/services/backupService.js');

/** Tabelle (nome in database) di ogni `model` dello schema Prisma. */
function tabelleDelloSchema(): string[] {
  const schema = readFileSync(resolve(__dirname, '../../../packages/db/prisma/schema.prisma'), 'utf8');
  const out: string[] = [];
  for (const m of schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)) {
    out.push(/@@map\("(\w+)"\)/.exec(m[2]!)?.[1] ?? m[1]!);
  }
  return out;
}

describe('backup del database', () => {
  const inBackup = new Set(TABELLE.map((t) => t.nome));

  it('ogni tabella dello schema è nel backup oppure esclusa con un motivo', () => {
    const senzaDecisione = tabelleDelloSchema().filter((t) => !inBackup.has(t) && !(t in TABELLE_ESCLUSE));
    expect(senzaDecisione, 'Aggiungi queste tabelle a TABELLE o a TABELLE_ESCLUSE in services/backupService.ts').toEqual([]);
  });

  it('nessuna tabella è insieme nel backup e tra le escluse, né inventata', () => {
    const reali = new Set(tabelleDelloSchema());
    expect([...inBackup].filter((t) => t in TABELLE_ESCLUSE)).toEqual([]);
    expect([...inBackup, ...Object.keys(TABELLE_ESCLUSE)].filter((t) => !reali.has(t))).toEqual([]);
  });

  it('i dati dei clienti ci sono', () => {
    for (const t of ['users', 'qr_codes', 'form_submissions', 'support_tickets', 'webhooks', 'subscriptions']) {
      expect(inBackup.has(t), t).toBe(true);
    }
  });

  it('lo script di ripristino ha lo stesso elenco, nello stesso ordine', () => {
    const script = readFileSync(resolve(__dirname, '../src/scripts/restore-backup.ts'), 'utf8');
    const ordine = /const ORDINE = \[([\s\S]*?)\] as const;/.exec(script)![1]!.match(/'(\w+)'/g)!.map((x) => x.replace(/'/g, ''));
    expect(ordine).toEqual(TABELLE.map((t) => t.nome));
  });
});
