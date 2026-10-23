import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { config } from '../config.js';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { authenticate, requireRole, requireVerified } from '../lib/context.js';
import { storage } from '../adapters/storage.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';

/**
 * File caricati dagli utenti: la foto della vCard e il documento del QR
 * "File" (PDF, immagine, Word, Excel…) passano dallo stesso endpoint.
 *
 * Lo storage e il modello `UploadedFile` esistevano già: qui si aggiunge
 * l'anello che mancava, cioè le due rotte HTTP.
 *
 * La lettura è **pubblica**: sia la foto di un biglietto da visita sia il
 * documento di un QR File finiscono su una pagina che chiunque scansiona
 * deve poter vedere, quindi metterla dietro alla sessione la renderebbe
 * invisibile proprio a chi è destinata. La chiave è un id opaco, non
 * indovinabile, e non elenchiamo mai i file di un'organizzazione.
 */

/** Immagini per i renderer nostri, più i formati documento del QR "File". */
const TIPI_AMMESSI = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  // Il tipo "Music": mp3/wav, coi mimetype che i browser riportano davvero.
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/vnd.wave',
  // Il tipo "Video": mp4/webm/mov, i formati che i browser riproducono da soli.
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export async function publicFileRoutes(app: FastifyInstance): Promise<void> {
  app.get('/:id', async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const record = await prisma.uploadedFile.findUnique({ where: { id } });
    if (!record) throw new AppError(ErrorCode.NOT_FOUND, 'File non trovato');

    const body = await storage.get(record.key);

    /* Le pagine ospitate su qr.denqr.com incorporano i PDF in un iframe:
       Helmet manda `X-Frame-Options: SAMEORIGIN` su tutta l'API e il browser
       bloccherebbe l'anteprima. Qui si consente l'incorporamento solo al
       sito e al servizio dei QR. */
    reply.removeHeader('x-frame-options');
    reply.header('content-security-policy', `frame-ancestors 'self' ${new URL(config.REDIRECT_URL).origin} ${new URL(config.APP_URL).origin}`);

    /* `?download=1`: salva il file con il suo nome. L'attributo `download`
       dei link non vale tra domini diversi (pagina su qr.denqr.com, file su
       api.denqr.com), quindi senza questo "Scarica" apriva il file e basta. */
    const { download } = z.object({ download: z.string().optional() }).parse(request.query);
    if (download === '1') {
      const nome = record.originalName.replace(/[\r\n"]/g, '').slice(0, 180) || 'file';
      const ascii = nome.normalize('NFKD').replace(/[^\x20-\x7e]/g, '_');
      reply.header('content-disposition', `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(nome)}`);
    }

    /* Richieste parziali (`Range`): Safari su iPhone non riproduce un
       `<video>` se il server non risponde 206 con `Content-Range`, e lo
       scrubbing di audio/video le usa comunque. Il file è già in memoria,
       quindi basta rispondere con la fetta chiesta. */
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(request.headers.range ?? ''));
    if (range && body.length > 0) {
      const inizio = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
      const fine = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      if (Number.isNaN(inizio) || inizio > fine || inizio >= body.length) {
        return reply.code(416).header('content-range', `bytes */${body.length}`).send();
      }
      return reply
        .code(206)
        .header('content-type', record.mimeType)
        .header('content-range', `bytes ${inizio}-${fine}/${body.length}`)
        .header('content-length', fine - inizio + 1)
        .header('accept-ranges', 'bytes')
        .header('cache-control', 'public, max-age=31536000, immutable')
        .header('cross-origin-resource-policy', 'cross-origin')
        .send(body.subarray(inizio, fine + 1));
    }

    return reply
      .header('content-type', record.mimeType)
      .header('accept-ranges', 'bytes')
      // Immutabile: la chiave cambia a ogni caricamento, quindi il file
      // dietro a un id non cambia mai.
      .header('cache-control', 'public, max-age=31536000, immutable')
      /* Helmet mette `same-origin` su tutta l'API, e col browser va bene
         per le risposte JSON. Questi però sono asset pubblici che vengono
         incorporati da un'altra origine — le pagine ospitate su
         qr.denqr.com mostrano foto, loghi e PDF caricati qui — e con
         `same-origin` il browser li scarta in silenzio (immagine rotta). */
      .header('cross-origin-resource-policy', 'cross-origin')
      .send(body);
  });
}

export async function fileRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  app.post('/', async (request, reply) => {
    const context = requireRole(request, 'member');

    const parte = await request.file();
    if (!parte) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Nessun file ricevuto');

    if (!TIPI_AMMESSI.has(parte.mimetype)) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        'Formato non supportato: usa PDF, JPG, PNG, Word, Excel, MP3 o WAV.',
      );
    }

    const body = await parte.toBuffer();

    /* Due limiti diversi, entrambi del piano: quanto può pesare un singolo
       file e quanto spazio totale resta all'organizzazione. */
    const maxSingolo = Math.min(
      context.entitlements.features.file_upload_max_bytes,
      (await leggiImpostazioni()).limiti.uploadMaxMb * 1024 * 1024,
    );
    if (body.byteLength > maxSingolo) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        `Il file supera il limite di ${Math.round(maxSingolo / 1024 / 1024)} MB del tuo piano.`,
      );
    }
    /* Free: al massimo `file_count_limit` file (3). Sugli altri piani il
       numero è libero e conta solo lo spazio totale. Un file del piano Free
       libera il posto quando scade (`file_retention_days`). */
    context.entitlements.assertQuota('file_count_limit');
    context.entitlements.assertQuota('storage_bytes', body.byteLength);

    const salvato = await storage.put({
      body,
      contentType: parte.mimetype,
      originalName: parte.filename,
      orgId: context.orgId,
    });

    const record = await prisma.uploadedFile.create({
      data: {
        orgId: context.orgId,
        key: salvato.key,
        originalName: parte.filename,
        mimeType: parte.mimetype,
        size: salvato.size,
        checksum: salvato.checksum,
        uploadedBy: context.userId,
        /* Piano con conservazione limitata (Free): il file ha una data di
           scadenza; passando a pagamento la scadenza sparisce. */
        expiresAt: context.entitlements.features.file_retention_days
          ? new Date(Date.now() + context.entitlements.features.file_retention_days * 24 * 60 * 60 * 1000)
          : null,
      },
    });

    return reply.status(201).send({
      file: {
        id: record.id,
        url: `/api/v1/files/${record.id}`,
        mimeType: record.mimeType,
        size: record.size,
        expiresAt: record.expiresAt,
      },
    });
  });

  /* ------------------------------------------------------- I miei file -- */

  /**
   * Elenco dei file dell'organizzazione, con i QR che li usano. Un file è
   * "in uso" se il suo id compare nella destinazione attiva di un QR (QR
   * File, foto della vCard, immagini di DenQr Page, menu…): si cerca l'id
   * nel JSON, perché ogni tipo lo salva in un campo diverso.
   */
  app.get('/', async (request) => {
    const context = requireRole(request, 'viewer');
    const [file, destinazioni] = await Promise.all([
      prisma.uploadedFile.findMany({
        where: { orgId: context.orgId },
        orderBy: { createdAt: 'desc' },
        select: { id: true, originalName: true, mimeType: true, size: true, createdAt: true, expiresAt: true },
        take: 1000,
      }),
      prisma.qrDestination.findMany({
        where: { orgId: context.orgId, isActive: true, qrCode: { status: { not: 'archived' } } },
        select: { payload: true, qrCode: { select: { id: true, name: true } } },
        take: 5000,
      }),
    ]);
    const testi = destinazioni.map((d) => ({ testo: JSON.stringify(d.payload ?? ''), qr: d.qrCode }));

    return {
      file: file.map((f) => ({
        id: f.id,
        nome: f.originalName,
        mimeType: f.mimeType,
        size: f.size,
        createdAt: f.createdAt,
        expiresAt: f.expiresAt,
        url: `/api/v1/files/${f.id}`,
        usatoDa: testi.filter((t) => t.testo.includes(f.id)).map((t) => t.qr),
      })),
      quota: {
        file: context.entitlements.quota('file_count_limit'),
        spazio: context.entitlements.quota('storage_bytes'),
      },
    };
  });

  /**
   * Elimina un file dell'organizzazione: libera spazio e, sul piano Free, uno
   * dei posti. I QR che lo usavano non lo mostrano più (la UI lo avvisa prima).
   */
  app.delete('/:id', async (request, reply) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const record = await prisma.uploadedFile.findFirst({ where: { id, orgId: context.orgId }, select: { id: true, key: true } });
    if (!record) throw new AppError(ErrorCode.NOT_FOUND, 'File non trovato');
    await storage.delete(record.key).catch(() => undefined);
    await prisma.uploadedFile.delete({ where: { id: record.id } });
    return reply.status(204).send();
  });
}
