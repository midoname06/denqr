import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { authenticate, ctx, requireVerified } from '../lib/context.js';

const rangeSchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  qrId: z.string().optional(),
  country: z.string().optional(),
  device: z.string().optional(),
});

function defaultRange(input: { from?: Date; to?: Date }) {
  const to = input.to ?? new Date();
  const from = input.from ?? new Date(to.getTime() - 29 * 86_400_000);
  return { from, to };
}

export async function analyticsRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  /**
   * Panoramica: totali, serie temporale, top paesi/città, ripartizione
   * dispositivi. Legge dal rollup giornaliero per i grafici (veloce anche
   * con molti eventi) e dagli eventi grezzi per le classifiche.
   */
  app.get('/overview', async (request) => {
    const context = ctx(request);
    const q = rangeSchema.parse(request.query);
    const { from, to } = defaultRange(q);

    const qrFilter = q.qrId ? { qrId: q.qrId } : {};

    const [daily, byCountry, byDevice, byOs, byCity, totals, todayCount, weekCount, monthCount] =
      await Promise.all([
        context.db.qrScanDaily.findMany({
          where: { ...qrFilter, day: { gte: from, lte: to } },
          orderBy: { day: 'asc' },
        }),
        context.db.qrScanEvent.groupBy({
          by: ['country', 'countryName'],
          where: { ...qrFilter, ts: { gte: from, lte: to }, country: { not: null } },
          _count: { _all: true },
          orderBy: { _count: { id: 'desc' } },
          take: 10,
        }),
        context.db.qrScanEvent.groupBy({
          by: ['deviceType'],
          where: { ...qrFilter, ts: { gte: from, lte: to }, deviceType: { not: null } },
          _count: { _all: true },
        }),
        context.db.qrScanEvent.groupBy({
          by: ['os'],
          where: { ...qrFilter, ts: { gte: from, lte: to }, os: { not: null } },
          _count: { _all: true },
          orderBy: { _count: { id: 'desc' } },
        }),
        context.db.qrScanEvent.groupBy({
          by: ['city', 'country'],
          where: { ...qrFilter, ts: { gte: from, lte: to }, city: { not: null } },
          _count: { _all: true },
          orderBy: { _count: { id: 'desc' } },
          take: 8,
        }),
        context.db.qrScanEvent.aggregate({
          where: { ...qrFilter, ts: { gte: from, lte: to } },
          _count: { _all: true },
        }),
        context.db.qrScanEvent.count({
          where: { ...qrFilter, ts: { gte: startOfDay(new Date()) } },
        }),
        context.db.qrScanEvent.count({
          where: { ...qrFilter, ts: { gte: new Date(Date.now() - 6 * 86_400_000) } },
        }),
        context.db.qrScanEvent.count({
          where: { ...qrFilter, ts: { gte: new Date(Date.now() - 29 * 86_400_000) } },
        }),
      ]);

    const countryCount = await context.db.qrScanEvent
      .groupBy({
        by: ['country'],
        where: { ...qrFilter, ts: { gte: from, lte: to }, country: { not: null } },
      })
      .then((rows) => rows.length);

    const uniqueTotal = await context.db.qrScanEvent.count({
      where: { ...qrFilter, ts: { gte: from, lte: to }, isUnique: true },
    });

    // Ultime scansioni su tutta l'organizzazione, per il widget della panoramica.
    const recentScans = await context.db.qrScanEvent.findMany({
      where: qrFilter,
      orderBy: { ts: 'desc' },
      take: 10,
      select: {
        id: true,
        ts: true,
        city: true,
        countryName: true,
        deviceType: true,
        os: true,
        qrCode: { select: { id: true, name: true } },
      },
    });

    return {
      recentScans: recentScans.map((s) => ({
        id: s.id,
        qrId: s.qrCode.id,
        qrName: s.qrCode.name,
        city: s.city,
        country: s.countryName,
        device: s.os ?? s.deviceType,
        at: s.ts,
      })),
      range: { from, to },
      totals: {
        scans: totals._count._all,
        uniqueScans: uniqueTotal,
        today: todayCount,
        last7Days: weekCount,
        last30Days: monthCount,
      },
      series: daily.map((d) => ({
        date: d.day.toISOString().slice(0, 10),
        scans: d.scans,
        uniques: d.uniques,
      })),
      topCountries: byCountry.map((c) => ({
        code: c.country,
        name: c.countryName,
        scans: c._count._all,
        share: totals._count._all > 0 ? Math.round((c._count._all / totals._count._all) * 100) : 0,
      })),
      countriesReached: countryCount,
      devices: byDevice.map((d) => ({ type: d.deviceType, scans: d._count._all })),
      operatingSystems: byOs.map((o) => ({ os: o.os, scans: o._count._all })),
      topCities: byCity.map((c) => ({ city: c.city, country: c.country, scans: c._count._all })),
    };
  });

  /** Statistiche di un singolo QR Code. */
  app.get('/qr/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const q = rangeSchema.parse(request.query);
    const { from, to } = defaultRange(q);

    const qr = await context.db.qrCode.findFirst({ where: { id } });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

    const [daily, recent, byCity, byOs] = await Promise.all([
      context.db.qrScanDaily.findMany({
        where: { qrId: qr.id, day: { gte: from, lte: to } },
        orderBy: { day: 'asc' },
      }),
      context.db.qrScanEvent.findMany({
        where: { qrId: qr.id },
        orderBy: { ts: 'desc' },
        take: 20,
        select: {
          ts: true,
          country: true,
          countryName: true,
          city: true,
          deviceType: true,
          os: true,
          browser: true,
        },
      }),
      context.db.qrScanEvent.groupBy({
        by: ['city', 'country'],
        where: { qrId: qr.id, ts: { gte: from, lte: to }, city: { not: null } },
        _count: { _all: true },
        orderBy: { _count: { id: 'desc' } },
        take: 8,
      }),
      context.db.qrScanEvent.groupBy({
        by: ['os'],
        where: { qrId: qr.id, ts: { gte: from, lte: to }, os: { not: null } },
        _count: { _all: true },
      }),
    ]);

    return {
      qr: { id: qr.id, name: qr.name, scans: qr.scanCount, uniqueScans: qr.uniqueCount },
      series: daily.map((d) => ({
        date: d.day.toISOString().slice(0, 10),
        scans: d.scans,
        uniques: d.uniques,
      })),
      recentScans: recent,
      topCities: byCity.map((c) => ({ city: c.city, country: c.country, scans: c._count._all })),
      operatingSystems: byOs.map((o) => ({ os: o.os, scans: o._count._all })),
    };
  });

  /** Esportazione CSV degli eventi grezzi. */
  app.get('/export', async (request, reply) => {
    const context = ctx(request);
    const q = rangeSchema.parse(request.query);
    const { from, to } = defaultRange(q);

    const events = await context.db.qrScanEvent.findMany({
      where: { ...(q.qrId ? { qrId: q.qrId } : {}), ts: { gte: from, lte: to } },
      orderBy: { ts: 'desc' },
      take: 50_000,
      include: { qrCode: { select: { name: true } } },
    });

    const header = 'data,qr,paese,citta,dispositivo,os,browser,lingua\n';
    const rows = events
      .map((e) =>
        [
          e.ts.toISOString(),
          csvSafe(e.qrCode.name),
          e.country ?? '',
          csvSafe(e.city ?? ''),
          e.deviceType ?? '',
          e.os ?? '',
          e.browser ?? '',
          e.language ?? '',
        ].join(','),
      )
      .join('\n');

    return reply
      .header('content-type', 'text/csv; charset=utf-8')
      .header('content-disposition', 'attachment; filename="scansioni.csv"')
      .send(header + rows);
  });
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function csvSafe(value: string): string {
  return /[,"\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}
