import { describe, expect, it, vi } from 'vitest';

/* Un QR che usa file di un'altra organizzazione li riceve in copia nella
   propria al salvataggio: se l'altro account sparisce, il QR resta integro. */
const ESTERNO = 'cmu5k1d2c000dqh11t6loh0gd';
const MIO = 'cmmio0000000000000000000a';
const COPIA = 'cmcopia00000000000000000b';

const create = vi.fn(async () => ({ id: COPIA }));
vi.mock('@qrv/db', () => ({
  prisma: {
    uploadedFile: {
      findMany: vi.fn(async ({ where }: { where: { id: { in: string[] } } }) =>
        where.id.in.includes(ESTERNO)
          ? [{ id: ESTERNO, orgId: 'altra', key: 'orgs/altra/x.jpg', originalName: 'logo.jpg', mimeType: 'image/jpeg', scanStatus: 'clean' }]
          : [],
      ),
      create,
    },
  },
}));
vi.mock('../src/adapters/storage.js', () => ({
  storage: {
    get: vi.fn(async () => Buffer.from('img')),
    put: vi.fn(async () => ({ key: 'orgs/mia/y.jpg', size: 3, checksum: 'c' })),
  },
}));

const context = { orgId: 'mia', userId: 'u1', entitlements: { features: {} } } as never;

describe('file di altre organizzazioni nei QR', async () => {
  const { adottaFileEsterni } = await import('../src/services/fileEsterniService.js');

  it('copia il file esterno e aggiorna indirizzi e campi id', async () => {
    const payload = {
      logo: `https://api.denqr.com/api/v1/files/${ESTERNO}`,
      sections: [{ items: [{ photo: `https://api.denqr.com/api/v1/files/${ESTERNO}`, name: 'Fritto' }] }],
      logoFileId: ESTERNO,
      banner: `https://api.denqr.com/api/v1/files/${MIO}`,
    };
    const r = await adottaFileEsterni(context, payload);
    expect(r.logo).toBe(`https://api.denqr.com/api/v1/files/${COPIA}`);
    expect(r.sections[0]!.items[0]!.photo).toBe(`https://api.denqr.com/api/v1/files/${COPIA}`);
    expect(r.logoFileId).toBe(COPIA);
    expect(r.banner).toBe(`https://api.denqr.com/api/v1/files/${MIO}`);
    expect(r.sections[0]!.items[0]!.name).toBe('Fritto');
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('lascia invariato un payload senza file', async () => {
    const payload = { url: 'https://esempio.it', n: 3, vuoto: null };
    expect(await adottaFileEsterni(context, payload)).toBe(payload);
  });
});
