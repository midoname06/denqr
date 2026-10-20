import { prisma } from '@qrv/db';
import { emails, type RigaReport } from '../lib/emails.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const GIORNO_MS = 24 * 60 * 60 * 1000;

/** Sotto queste scansioni in un giorno non è un picco, qualunque sia la media. */
const PICCO_MINIMO = 25;
/** Quante volte la media dei giorni precedenti serve per parlare di picco. */
const PICCO_MOLTIPLICATORE = 3;
/** Giorni su cui si calcola la media "normale" del QR. */
const GIORNI_MEDIA = 14;

/** Stesso giorno che usa il redirect quando scrive `qr_scan_daily`. */
function inizioGiorno(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Impostazioni → Notifiche → "Picchi di scansioni".
 *
 * Ogni ora guarda i QR che oggi hanno almeno `PICCO_MINIMO` scansioni e le
 * confronta con la media degli ultimi 14 giorni: se sono almeno il triplo,
 * avvisa proprietario e admin dell'organizzazione che hanno l'avviso acceso.
 * Un solo avviso al giorno per QR (`avvisoPiccoIl`).
 */
export async function avvisaPicchiScansioni(log: Log) {
  try {
    const oggi = inizioGiorno(new Date());
    const righe = await prisma.qrScanDaily.findMany({
      where: { day: oggi, scans: { gte: PICCO_MINIMO } },
      select: {
        qrId: true,
        scans: true,
        qrCode: { select: { name: true, orgId: true, status: true, avvisoPiccoIl: true } },
      },
      take: 500,
    });
    const candidati = righe.filter(
      (r) => r.qrCode.status === 'active' && (!r.qrCode.avvisoPiccoIl || r.qrCode.avvisoPiccoIl < oggi),
    );
    if (!candidati.length) return;

    const da = new Date(oggi.getTime() - GIORNI_MEDIA * GIORNO_MS);
    const storico = await prisma.qrScanDaily.groupBy({
      by: ['qrId'],
      where: { qrId: { in: candidati.map((r) => r.qrId) }, day: { gte: da, lt: oggi } },
      _sum: { scans: true },
    });
    const totali = new Map(storico.map((s) => [s.qrId, s._sum.scans ?? 0]));

    for (const r of candidati) {
      const media = (totali.get(r.qrId) ?? 0) / GIORNI_MEDIA;
      if (r.scans < Math.max(PICCO_MINIMO, media * PICCO_MOLTIPLICATORE)) continue;
      try {
        const destinatari = await prisma.organizationMember.findMany({
          where: {
            orgId: r.qrCode.orgId,
            role: { in: ['owner', 'admin'] },
            user: { notificaPicchi: true, suspendedAt: null, emailVerifiedAt: { not: null } },
          },
          select: { user: { select: { email: true } } },
        });
        for (const d of destinatari) {
          await emails.scanSpike(d.user.email, {
            qrId: r.qrId,
            nomeQr: r.qrCode.name,
            oggi: r.scans,
            media: Math.round(media),
          });
        }
        await prisma.qrCode.update({ where: { id: r.qrId }, data: { avvisoPiccoIl: oggi } });
        if (destinatari.length) log.info(`picco scansioni: "${r.qrCode.name}" ${r.scans} oggi, avvisati ${destinatari.length}`);
      } catch (error) {
        log.error({ error, qrId: r.qrId }, 'picco scansioni: invio avviso fallito');
      }
    }
  } catch (error) {
    log.error({ error }, 'picco scansioni: controllo fallito');
  }
}

/** Giorno della settimana e ora a Roma, a prescindere dal fuso del server. */
function oraDiRoma(d: Date): { giorno: string; ora: number } {
  const parti = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome',
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(d);
  return {
    giorno: parti.find((p) => p.type === 'weekday')?.value ?? '',
    ora: Number(parti.find((p) => p.type === 'hour')?.value ?? 0),
  };
}

/**
 * Impostazioni → Notifiche → "Report settimanale".
 *
 * Il lunedì dalle 8 (ora di Roma) manda a chi l'ha acceso il riepilogo degli
 * ultimi 7 giorni: scansioni totali, confronto con la settimana prima e i QR
 * più scansionati, per ogni organizzazione con almeno un QR. `reportInviatoIl`
 * evita doppioni se il job gira più volte nella stessa mattina.
 */
export async function inviaReportSettimanali(log: Log) {
  try {
    const ora = new Date();
    const { giorno, ora: h } = oraDiRoma(ora);
    if (giorno !== 'Mon' || h < 8) return;

    const utenti = await prisma.user.findMany({
      where: {
        notificaReport: true,
        suspendedAt: null,
        emailVerifiedAt: { not: null },
        OR: [{ reportInviatoIl: null }, { reportInviatoIl: { lt: new Date(ora.getTime() - 6 * GIORNO_MS) } }],
      },
      select: {
        id: true,
        email: true,
        name: true,
        memberships: { select: { organization: { select: { id: true, name: true } } } },
      },
      take: 200,
    });

    const oggi = inizioGiorno(ora);
    const inizio = new Date(oggi.getTime() - 7 * GIORNO_MS);
    const inizioPrima = new Date(oggi.getTime() - 14 * GIORNO_MS);

    for (const u of utenti) {
      try {
        const sezioni: RigaReport[] = [];
        for (const { organization: org } of u.memberships) {
          const quantiQr = await prisma.qrCode.count({ where: { orgId: org.id, status: { not: 'archived' } } });
          if (!quantiQr) continue;
          const [settimana, prima, migliori] = await Promise.all([
            prisma.qrScanDaily.aggregate({ where: { orgId: org.id, day: { gte: inizio, lt: oggi } }, _sum: { scans: true } }),
            prisma.qrScanDaily.aggregate({
              where: { orgId: org.id, day: { gte: inizioPrima, lt: inizio } },
              _sum: { scans: true },
            }),
            prisma.qrScanDaily.groupBy({
              by: ['qrId'],
              where: { orgId: org.id, day: { gte: inizio, lt: oggi } },
              _sum: { scans: true },
              orderBy: { _sum: { scans: 'desc' } },
              take: 3,
            }),
          ]);
          const nomi = await prisma.qrCode.findMany({
            where: { id: { in: migliori.map((m) => m.qrId) } },
            select: { id: true, name: true },
          });
          sezioni.push({
            organizzazione: org.name,
            scansioni: settimana._sum.scans ?? 0,
            settimanaPrima: prima._sum.scans ?? 0,
            migliori: migliori
              .filter((m) => (m._sum.scans ?? 0) > 0)
              .map((m) => ({ nome: nomi.find((n) => n.id === m.qrId)?.name ?? '—', scansioni: m._sum.scans ?? 0 })),
          });
        }
        if (sezioni.length) {
          await emails.weeklyReport(u.email, { nome: u.name, sezioni, dal: inizio, al: new Date(oggi.getTime() - GIORNO_MS) });
          log.info(`report settimanale inviato a ${u.email}`);
        }
        await prisma.user.update({ where: { id: u.id }, data: { reportInviatoIl: ora } });
      } catch (error) {
        log.error({ error, userId: u.id }, 'report settimanale: invio fallito');
      }
    }
  } catch (error) {
    log.error({ error }, 'report settimanale: controllo fallito');
  }
}
