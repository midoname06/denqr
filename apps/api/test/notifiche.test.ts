import { beforeEach, describe, expect, it, vi } from 'vitest';

const inviate: { to: string; subject: string; html: string }[] = [];

const db = {
  qrScanDaily: { findMany: vi.fn(), groupBy: vi.fn(), aggregate: vi.fn() },
  organizationMember: { findMany: vi.fn() },
  qrCode: { update: vi.fn(), count: vi.fn(), findMany: vi.fn() },
  user: { findMany: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
};

vi.mock('@qrv/db', () => ({ prisma: db }));
vi.mock('../src/adapters/mail.js', () => ({
  mailer: { send: vi.fn(async (m: { to: string; subject: string; html: string }) => void inviate.push(m)) },
}));

const { avvisaPicchiScansioni, inviaReportSettimanali } = await import('../src/services/notificheService.js');

const log = { info: vi.fn(), error: vi.fn() };
const oggi = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

beforeEach(() => {
  inviate.length = 0;
  vi.clearAllMocks();
  db.user.findUnique.mockResolvedValue({ locale: 'it' });
  db.organizationMember.findMany.mockResolvedValue([{ user: { email: 'titolare@example.com' } }]);
});

describe('picchi di scansioni', () => {
  it('avvisa quando oggi è almeno il triplo della media, una volta sola', async () => {
    db.qrScanDaily.findMany.mockResolvedValue([
      { qrId: 'q1', scans: 120, qrCode: { name: 'Menu estivo', orgId: 'o1', status: 'active', avvisoPiccoIl: null } },
      { qrId: 'q2', scans: 40, qrCode: { name: 'Normale', orgId: 'o1', status: 'active', avvisoPiccoIl: null } },
      { qrId: 'q3', scans: 300, qrCode: { name: 'Già avvisato', orgId: 'o1', status: 'active', avvisoPiccoIl: oggi() } },
    ]);
    // q1: 14 giorni × 10 = media 10 → 120 è picco. q2: media 20 → 40 non basta (serve 60).
    db.qrScanDaily.groupBy.mockResolvedValue([
      { qrId: 'q1', _sum: { scans: 140 } },
      { qrId: 'q2', _sum: { scans: 280 } },
    ]);

    await avvisaPicchiScansioni(log);

    expect(inviate).toHaveLength(1);
    expect(inviate[0]!.subject).toBe('"Menu estivo" sta andando forte oggi');
    expect(inviate[0]!.html).toContain('<b>120</b>');
    expect(inviate[0]!.html).toContain('<b>10</b>');
    expect(db.qrCode.update).toHaveBeenCalledWith({ where: { id: 'q1' }, data: { avvisoPiccoIl: oggi() } });
    expect(db.organizationMember.findMany.mock.calls[0]![0].where.user.notificaPicchi).toBe(true);
  });

  it('esce nella lingua del destinatario', async () => {
    db.user.findUnique.mockResolvedValue({ locale: 'de' });
    db.qrScanDaily.findMany.mockResolvedValue([
      { qrId: 'q1', scans: 50, qrCode: { name: 'Speisekarte', orgId: 'o1', status: 'active', avvisoPiccoIl: null } },
    ]);
    db.qrScanDaily.groupBy.mockResolvedValue([]);
    await avvisaPicchiScansioni(log);
    expect(inviate[0]!.subject).toBe('„Speisekarte“ läuft heute richtig gut');
    expect(inviate[0]!.html).toContain('In den letzten Tagen hatte er kaum Scans.');
  });
});

describe('report settimanale', () => {
  it('parte solo il lunedì dalle 8 di Roma', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-20T09:00:00Z')); // martedì
    await inviaReportSettimanali(log);
    vi.setSystemTime(new Date('2026-10-19T05:00:00Z')); // lunedì, 7:00 a Roma
    await inviaReportSettimanali(log);
    expect(db.user.findMany).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('riassume la settimana con confronto e QR migliori', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-19T07:30:00Z')); // lunedì, 9:30 a Roma
    db.user.findMany.mockResolvedValue([
      { id: 'u1', email: 'giulia@example.com', name: 'Giulia Bianchi', memberships: [{ organization: { id: 'o1', name: 'Bar Centrale' } }] },
    ]);
    db.qrCode.count.mockResolvedValue(4);
    db.qrScanDaily.aggregate
      .mockResolvedValueOnce({ _sum: { scans: 1250 } })
      .mockResolvedValueOnce({ _sum: { scans: 1000 } });
    db.qrScanDaily.groupBy.mockResolvedValue([
      { qrId: 'a', _sum: { scans: 800 } },
      { qrId: 'b', _sum: { scans: 300 } },
    ]);
    db.qrCode.findMany.mockResolvedValue([
      { id: 'a', name: 'Menu' },
      { id: 'b', name: 'Wi-Fi' },
    ]);

    await inviaReportSettimanali(log);
    vi.useRealTimers();

    expect(inviate).toHaveLength(1);
    expect(inviate[0]!.subject).toBe('La tua settimana su DenQr: 1250 scansioni');
    expect(inviate[0]!.html).toContain('+25% rispetto alla settimana prima');
    expect(inviate[0]!.html).toContain('Menu');
    expect(inviate[0]!.html).toContain('Ciao Giulia');
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { reportInviatoIl: expect.any(Date) } });
    if (process.env.EMAIL_DIR) {
      const fs = await import('node:fs');
      fs.writeFileSync(`${process.env.EMAIL_DIR}/report.html`, inviate[0]!.html);
    }
  });
});
