/**
 * Seed di sviluppo: piani, organizzazione demo, QR statici e dinamici,
 * eventi di scansione realistici su 60 giorni e rollup giornalieri.
 *
 *   pnpm db:seed
 */
import argon2 from 'argon2';
import { PrismaClient, type Prisma } from '@prisma/client';
import { PLANS } from './plans.js';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@denqr.it';
const DEMO_PASSWORD = 'Password123!';

const COUNTRIES = [
  { code: 'IT', name: 'Italia', cities: ['Milano', 'Roma', 'Torino', 'Bologna', 'Napoli'], weight: 74 },
  { code: 'CH', name: 'Svizzera', cities: ['Lugano', 'Zurigo'], weight: 9 },
  { code: 'DE', name: 'Germania', cities: ['Berlino', 'Monaco'], weight: 7 },
  { code: 'FR', name: 'Francia', cities: ['Parigi', 'Lione'], weight: 5 },
  { code: 'ES', name: 'Spagna', cities: ['Madrid', 'Barcellona'], weight: 5 },
];
const DEVICES = [
  { type: 'mobile', os: 'iOS', browser: 'Safari', weight: 46 },
  { type: 'mobile', os: 'Android', browser: 'Chrome', weight: 30 },
  { type: 'desktop', os: 'macOS', browser: 'Chrome', weight: 10 },
  { type: 'desktop', os: 'Windows', browser: 'Edge', weight: 8 },
  { type: 'tablet', os: 'iPadOS', browser: 'Safari', weight: 6 },
];

function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1]!;
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

/** Codice breve leggibile, senza caratteri ambigui. */
function shortCode(length = 7): string {
  const alphabet = '23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

const DESIGN_BASE = {
  foreground: '#0C1B29',
  background: '#FFFFFF',
  gradient: null,
  gradientDirection: 'linear',
  pattern: 'square',
  eyeStyle: 'square',
  eyeColor: null,
  logo: null,
  frame: 'scan',
  frameText: 'SCANSIONA QUI',
  frameColor: '#FD292C',
  errorCorrection: 'medium',
} satisfies Record<string, unknown>;

async function main() {
  console.log('▸ Seed in corso…');

  // ------------------------------------------------------------- piani --
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      create: {
        code: plan.code,
        name: plan.name,
        description: plan.description,
        priceMonthly: plan.priceMonthly,
        priceYearly: plan.priceYearly,
        sortOrder: plan.sortOrder,
        isPublic: plan.isPublic,
        features: plan.features as unknown as Prisma.InputJsonValue,
      },
      update: {
        name: plan.name,
        description: plan.description,
        priceMonthly: plan.priceMonthly,
        priceYearly: plan.priceYearly,
        sortOrder: plan.sortOrder,
        isPublic: plan.isPublic,
        features: plan.features as unknown as Prisma.InputJsonValue,
      },
    });
  }
  console.log(`  ✓ ${PLANS.length} piani`);

  // In produzione vogliamo solo i piani, non i dati demo (QR finti, eventi, ecc.).
  if (process.env.SEED_PLANS_ONLY === '1' || process.env.SEED_PLANS_ONLY === 'true') {
    console.log('\n✅ Seed piani completato (SEED_PLANS_ONLY)');
    return;
  }

  // ------------------------------------------------------------ utente --
  const passwordHash = await argon2.hash(DEMO_PASSWORD, { type: argon2.argon2id });

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    create: {
      email: DEMO_EMAIL,
      name: 'Mario Rossi',
      passwordHash,
      emailVerifiedAt: new Date(),
      // In sviluppo l'utente demo è anche staff, così /admin è subito visitabile.
      isAdmin: true,
    },
    update: { passwordHash, emailVerifiedAt: new Date(), isAdmin: true },
  });

  const teammate = await prisma.user.upsert({
    where: { email: 'anna@denqr.it' },
    create: {
      email: 'anna@denqr.it',
      name: 'Anna Bianchi',
      passwordHash,
      emailVerifiedAt: new Date(),
    },
    update: {},
  });

  // ------------------------------------------------------ organizzazione --
  const org = await prisma.organization.upsert({
    where: { slug: 'denqr-demo' },
    create: { name: 'DenQr Demo', slug: 'denqr-demo', ownerId: user.id },
    update: {},
  });

  await prisma.organizationMember.upsert({
    where: { orgId_userId: { orgId: org.id, userId: user.id } },
    create: { orgId: org.id, userId: user.id, role: 'owner' },
    update: { role: 'owner' },
  });
  await prisma.organizationMember.upsert({
    where: { orgId_userId: { orgId: org.id, userId: teammate.id } },
    create: { orgId: org.id, userId: teammate.id, role: 'admin' },
    update: {},
  });

  // seconda org, serve ai test di isolamento tenant
  const otherOwner = await prisma.user.upsert({
    where: { email: 'altro@example.com' },
    create: { email: 'altro@example.com', name: 'Altro Utente', passwordHash, emailVerifiedAt: new Date() },
    update: {},
  });
  const otherOrg = await prisma.organization.upsert({
    where: { slug: 'altra-azienda' },
    create: { name: 'Altra Azienda', slug: 'altra-azienda', ownerId: otherOwner.id },
    update: {},
  });
  await prisma.organizationMember.upsert({
    where: { orgId_userId: { orgId: otherOrg.id, userId: otherOwner.id } },
    create: { orgId: otherOrg.id, userId: otherOwner.id, role: 'owner' },
    update: {},
  });

  // ------------------------------------------------------ sottoscrizioni --
  const proPlan = await prisma.plan.findUniqueOrThrow({ where: { code: 'pro' } });
  const freePlan = await prisma.plan.findUniqueOrThrow({ where: { code: 'free' } });

  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await prisma.subscription.upsert({
    where: { orgId: org.id },
    create: {
      orgId: org.id,
      planId: proPlan.id,
      status: 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: periodEnd,
    },
    update: { planId: proPlan.id, status: 'active', currentPeriodEnd: periodEnd },
  });
  await prisma.subscription.upsert({
    where: { orgId: otherOrg.id },
    create: { orgId: otherOrg.id, planId: freePlan.id, status: 'active' },
    update: {},
  });

  // --------------------------------------------------------- pulizia QR --
  await prisma.qrScanEvent.deleteMany({ where: { orgId: org.id } });
  await prisma.qrScanDaily.deleteMany({ where: { orgId: org.id } });
  await prisma.qrCode.deleteMany({ where: { orgId: org.id } });
  await prisma.folder.deleteMany({ where: { orgId: org.id } });

  // ---------------------------------------------------------- cartelle --
  const folderSeeds = [
    { name: 'Marketing', color: '#FD292C' },
    { name: 'Eventi 2026', color: '#FDB312' },
    { name: 'Punti vendita', color: '#3D5DF9' },
    { name: 'Social', color: '#22C55E' },
  ];
  const folders = [];
  for (const f of folderSeeds) {
    folders.push(
      await prisma.folder.create({ data: { ...f, orgId: org.id } }),
    );
  }
  console.log(`  ✓ ${folders.length} cartelle`);

  // ---------------------------------------------------------------- QR --
  type QrSeed = {
    name: string;
    type: string;
    mode: 'static' | 'dynamic';
    payload: Prisma.InputJsonValue;
    folder?: number;
    design?: Record<string, unknown>;
    scans: number;
    status?: 'active' | 'paused' | 'expired';
  };

  const qrSeeds: QrSeed[] = [
    { name: 'Menu Trattoria Roma', type: 'menu', mode: 'dynamic', payload: { url: 'https://trattoriaroma.it/menu' }, folder: 2, design: { foreground: '#FDB312' }, scans: 840 },
    { name: 'Campagna Instagram estate', type: 'instagram', mode: 'dynamic', payload: { url: 'https://instagram.com/denqr' }, folder: 3, design: { foreground: '#E1306C', pattern: 'dots' }, scans: 520 },
    { name: 'WiFi Ufficio Milano', type: 'wifi', mode: 'static', payload: { ssid: 'Ufficio_Principale', security: 'wpa', password: 'Benvenuti2026', hidden: false }, folder: 2, design: { foreground: '#3D5DF9' }, scans: 0 },
    { name: 'vCard Mario Rossi', type: 'vcard', mode: 'dynamic', payload: { firstName: 'Mario', lastName: 'Rossi', role: 'Marketing Manager', company: 'DenQr Srl', phone: '+39 345 678 9012', email: 'mario.rossi@denqr.it', website: 'https://www.denqr.it' }, design: { foreground: '#7C3AED', eyeStyle: 'rounded' }, scans: 96 },
    { name: 'Volantino fiera Bologna', type: 'pdf', mode: 'dynamic', payload: { url: 'https://cdn.denqr.it/catalogo-2026.pdf' }, folder: 1, design: { foreground: '#EF4444' }, scans: 235, status: 'paused' },
    { name: 'Recensioni Google Bar Centrale', type: 'review', mode: 'dynamic', payload: { placeUrl: 'https://g.page/r/bar-centrale' }, folder: 0, design: { foreground: '#22C55E' }, scans: 438 },
    { name: 'Landing Black Friday', type: 'url', mode: 'dynamic', payload: { url: 'https://www.esempio.it/black-friday' }, folder: 0, scans: 1245, status: 'expired' },
    { name: 'WhatsApp assistenza clienti', type: 'whatsapp', mode: 'dynamic', payload: { phone: '+393311234567', message: 'Ciao! Vorrei informazioni.' }, folder: 0, design: { foreground: '#22C55E', eyeStyle: 'circle' }, scans: 314 },
    { name: 'Posizione showroom', type: 'location', mode: 'static', payload: { address: 'Via Roma 10, Milano', lat: 45.4642, lng: 9.19 }, folder: 2, design: { foreground: '#D946EF' }, scans: 0 },
    { name: 'Link Social Olivia Bennett', type: 'linkinbio', mode: 'dynamic', payload: { title: 'Il mio Link', subtitle: 'Product Designer', links: [{ label: 'Instagram', url: 'https://instagram.com/olivia' }, { label: 'LinkedIn', url: 'https://linkedin.com/in/olivia' }] }, folder: 3, design: { foreground: '#3D5DF9', gradient: '#E1306C', pattern: 'rounded' }, scans: 2480 },
    { name: 'Biglietto da visita statico', type: 'vcard', mode: 'static', payload: { firstName: 'Anna', lastName: 'Bianchi', company: 'DenQr Srl', email: 'anna@denqr.it' }, scans: 0 },
    { name: 'Email supporto', type: 'email', mode: 'static', payload: { to: 'supporto@denqr.it', subject: 'Richiesta informazioni' }, scans: 0 },
    { name: 'SMS promozione', type: 'sms', mode: 'static', payload: { phone: '+393331234567', message: 'PROMO2026' }, folder: 0, scans: 0 },
    { name: 'Evento Open Day', type: 'event', mode: 'dynamic', payload: { title: 'Open Day 2026', start: '2026-10-12T10:00:00Z', end: '2026-10-12T18:00:00Z', place: 'Via Roma 10, Milano' }, folder: 1, scans: 172 },
    { name: 'Canale YouTube', type: 'youtube', mode: 'dynamic', payload: { url: 'https://youtube.com/@denqr' }, folder: 3, design: { foreground: '#FF0000' }, scans: 268 },
  ];

  const created = [];
  for (const seed of qrSeeds) {
    const qr = await prisma.qrCode.create({
      data: {
        orgId: org.id,
        name: seed.name,
        type: seed.type,
        mode: seed.mode,
        status: seed.status ?? 'active',
        shortCode: seed.mode === 'dynamic' ? shortCode() : null,
        folderId: seed.folder !== undefined ? folders[seed.folder]!.id : null,
        createdBy: user.id,
        expiresAt: seed.status === 'expired' ? new Date('2025-12-01T23:59:59Z') : null,
        destinations: {
          create: {
            orgId: org.id,
            payload: seed.payload,
            isActive: true,
            createdBy: user.id,
          },
        },
        design: {
          create: {
            orgId: org.id,
            design: { ...DESIGN_BASE, ...(seed.design ?? {}) } as unknown as Prisma.InputJsonValue,
          },
        },
      },
    });
    created.push({ qr, scans: seed.scans });
  }
  console.log(`  ✓ ${created.length} QR Code`);

  // -------------------------------------------------- eventi di scansione --
  const now = Date.now();
  const DAYS = 60;
  let eventCount = 0;

  for (const { qr, scans } of created) {
    if (scans === 0) continue;

    const events: Prisma.QrScanEventCreateManyInput[] = [];
    const daily = new Map<string, { scans: number; uniques: number }>();

    for (let i = 0; i < scans; i++) {
      // più scansioni nei giorni recenti
      const dayOffset = Math.floor(DAYS * Math.pow(Math.random(), 1.7));
      const ts = new Date(now - dayOffset * 86_400_000 - Math.random() * 86_400_000);
      const country = pickWeighted(COUNTRIES);
      const device = pickWeighted(DEVICES);
      const isUnique = Math.random() < 0.72;

      events.push({
        qrId: qr.id,
        orgId: org.id,
        ts,
        country: country.code,
        countryName: country.name,
        city: pick(country.cities),
        deviceType: device.type,
        os: device.os,
        browser: device.browser,
        language: country.code === 'IT' ? 'it-IT' : 'en-US',
        visitorHash: `seed_${Math.floor(Math.random() * 900)}`,
        isUnique,
      });

      const key = ts.toISOString().slice(0, 10);
      const bucket = daily.get(key) ?? { scans: 0, uniques: 0 };
      bucket.scans += 1;
      if (isUnique) bucket.uniques += 1;
      daily.set(key, bucket);
    }

    await prisma.qrScanEvent.createMany({ data: events });
    await prisma.qrScanDaily.createMany({
      data: [...daily.entries()].map(([day, v]) => ({
        qrId: qr.id,
        orgId: org.id,
        day: new Date(day),
        scans: v.scans,
        uniques: v.uniques,
      })),
    });
    await prisma.qrCode.update({
      where: { id: qr.id },
      data: {
        scanCount: scans,
        uniqueCount: events.filter((e) => e.isUnique).length,
      },
    });
    eventCount += scans;
  }
  console.log(`  ✓ ${eventCount} eventi di scansione`);

  // ------------------------------------------------------------- quote --
  const dynamicUsed = created.filter((c) => c.qr.mode === 'dynamic').length;
  await prisma.usageCounter.upsert({
    where: { orgId_metric_period: { orgId: org.id, metric: 'dynamic_qr', period: 'all' } },
    create: { orgId: org.id, metric: 'dynamic_qr', period: 'all', value: dynamicUsed },
    update: { value: dynamicUsed },
  });

  console.log('\n✅ Seed completato');
  console.log(`   Accedi con  ${DEMO_EMAIL}  /  ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('❌ Seed fallito:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
