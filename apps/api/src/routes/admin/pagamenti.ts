import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@qrv/db';
import { stripeClient } from '../../adapters/billing.js';
import { requireArea } from '../../lib/context.js';

const GIORNO = 86_400_000;

/**
 * Business → Pagamenti: fatture, ricavi (MRR, LTV), rimborsi ed eventi
 * webhook Stripe con esito. Le fatture vengono dal DB (webhook `invoice.paid`
 * / `payment_failed`); i rimborsi si chiedono a Stripe al volo.
 */
export async function pagamentiRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('pagamenti'));

  app.get('/', async (request) => {
    const q = z
      .object({
        page: z.coerce.number().int().min(1).default(1),
        perPage: z.coerce.number().int().min(1).max(100).default(25),
        stato: z.enum(['tutti', 'paid', 'open', 'uncollectible', 'void', 'draft']).default('tutti'),
        search: z.string().trim().optional(),
      })
      .parse(request.query);

    const where: Record<string, unknown> = {};
    if (q.stato !== 'tutti') where.status = q.stato;
    if (q.search) {
      where.OR = [
        { number: { contains: q.search, mode: 'insensitive' } },
        { organization: { owner: { email: { contains: q.search, mode: 'insensitive' } } } },
        { organization: { name: { contains: q.search, mode: 'insensitive' } } },
      ];
    }

    const [totale, righe] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        orderBy: { issuedAt: 'desc' },
        skip: (q.page - 1) * q.perPage,
        take: q.perPage,
        include: {
          organization: { select: { id: true, name: true, owner: { select: { email: true, name: true } } } },
        },
      }),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      righe: righe.map((f) => ({
        id: f.id,
        numero: f.number,
        stripeInvoiceId: f.stripeInvoiceId,
        org: { id: f.organization.id, name: f.organization.name },
        cliente: f.organization.owner,
        amountDue: f.amountDue,
        amountPaid: f.amountPaid,
        currency: f.currency,
        status: f.status,
        hostedInvoiceUrl: f.hostedInvoiceUrl,
        pdfUrl: f.pdfUrl,
        issuedAt: f.issuedAt.toISOString(),
      })),
    };
  });

  app.get('/riepilogo', async () => {
    const ora = new Date();
    const da30 = new Date(ora.getTime() - 30 * GIORNO);
    const da12m = new Date(ora.getFullYear(), ora.getMonth() - 11, 1);

    const [riuscite, fallite, totaleIncassato, incassato30, paganti, attivi, fatture12m] = await Promise.all([
      prisma.invoice.count({ where: { status: 'paid' } }),
      prisma.invoice.count({ where: { status: { in: ['open', 'uncollectible'] } } }),
      prisma.invoice.aggregate({ _sum: { amountPaid: true }, where: { status: 'paid' } }),
      prisma.invoice.aggregate({ _sum: { amountPaid: true }, where: { status: 'paid', issuedAt: { gte: da30 } } }),
      prisma.invoice.findMany({ where: { status: 'paid' }, distinct: ['orgId'], select: { orgId: true } }),
      prisma.subscription.findMany({
        where: { status: { in: ['active', 'trialing'] } },
        select: { interval: true, plan: { select: { priceMonthly: true, priceYearly: true } } },
      }),
      prisma.invoice.findMany({
        where: { status: 'paid', issuedAt: { gte: da12m } },
        select: { amountPaid: true, issuedAt: true },
      }),
    ]);

    const mrr = attivi.reduce(
      (acc, s) => acc + (s.interval === 'year' ? Math.round(s.plan.priceYearly / 12) : s.plan.priceMonthly),
      0,
    );
    const totale = totaleIncassato._sum.amountPaid ?? 0;
    const ltv = paganti.length ? Math.round(totale / paganti.length) : 0;

    const mesi: { mese: string; importo: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(ora.getFullYear(), ora.getMonth() - i, 1);
      mesi.push({ mese: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, importo: 0 });
    }
    for (const f of fatture12m) {
      const k = `${f.issuedAt.getFullYear()}-${String(f.issuedAt.getMonth() + 1).padStart(2, '0')}`;
      const m = mesi.find((x) => x.mese === k);
      if (m) m.importo += f.amountPaid;
    }

    let rimborsi: { totale: number; importo: number; ultimi: { id: string; importo: number; stato: string; data: string }[] } = {
      totale: 0,
      importo: 0,
      ultimi: [],
    };
    if (stripeClient) {
      try {
        const r = await stripeClient.refunds.list({ limit: 100 });
        rimborsi = {
          totale: r.data.length,
          importo: r.data.reduce((a, x) => a + x.amount, 0),
          ultimi: r.data.slice(0, 10).map((x) => ({
            id: x.id,
            importo: x.amount,
            stato: x.status ?? 'unknown',
            data: new Date(x.created * 1000).toISOString(),
          })),
        };
      } catch {
        // Stripe irraggiungibile: la pagina mostra comunque il resto.
      }
    }

    return {
      riuscite,
      fallite,
      totaleIncassato: totale,
      incassato30: incassato30._sum.amountPaid ?? 0,
      mrr,
      arr: mrr * 12,
      ltv,
      clientiPaganti: paganti.length,
      serieMensile: mesi,
      rimborsi,
      stripeConfigurato: Boolean(stripeClient),
    };
  });

  app.get('/stripe-events', async (request) => {
    const q = z
      .object({ esito: z.enum(['tutti', 'ok', 'errore']).default('tutti') })
      .parse(request.query);
    const eventi = await prisma.stripeEvent.findMany({
      where: q.esito === 'tutti' ? {} : { esito: q.esito },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return {
      eventi: eventi.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() })),
      errori24h: await prisma.stripeEvent.count({
        where: { esito: 'errore', createdAt: { gte: new Date(Date.now() - GIORNO) } },
      }),
    };
  });
}
