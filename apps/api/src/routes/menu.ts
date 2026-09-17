import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { cache } from '../adapters/cache.js';
import { config } from '../config.js';
import { authenticate, requireRole, requireVerified } from '../lib/context.js';
import { aiDisponibile, leggiMenu, LINGUE_MENU, traduciMenu } from '../services/menuAiService.js';

/**
 * Strumenti del menu digitale: lettura AI del menu cartaceo, traduzioni e
 * foto stock. Tutti riservati a chi ha la funzione `menu` nel piano.
 *
 * Le chiamate AI costano: un tetto giornaliero per organizzazione tiene
 * il conto in Redis (o in memoria, in sviluppo).
 */

const IMMAGINI = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const MAX_SCAN_GIORNO = 20;
const MAX_TRADUZIONI_GIORNO = 40;

async function contaGiornaliero(orgId: string, cosa: string, max: number): Promise<void> {
  const giorno = new Date().toISOString().slice(0, 10);
  const n = await cache.incr(`menu:${cosa}:${orgId}:${giorno}`, 86_400);
  if (n > max) {
    throw new AppError(ErrorCode.RATE_LIMITED, `Hai raggiunto il limite di ${max} al giorno per questa funzione. Riprova domani.`);
  }
}

export async function menuRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  /** Cosa è attivo su questo server: il builder mostra solo i pulsanti che funzionano. */
  app.get('/strumenti', async (request) => {
    requireRole(request, 'member');
    return {
      ai: aiDisponibile(),
      stock: Boolean(config.UNSPLASH_ACCESS_KEY),
      lingue: LINGUE_MENU,
    };
  });

  /** Foto o PDF del menu → sezioni e piatti. */
  app.post('/scan', async (request) => {
    const context = requireRole(request, 'member');
    if (!(context.entitlements.features as { menu?: boolean }).menu) {
      throw new AppError(ErrorCode.FEATURE_NOT_AVAILABLE, 'Il menu digitale è incluso nei piani a pagamento.');
    }
    const parte = await request.file();
    if (!parte) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Nessun file ricevuto');
    if (!IMMAGINI.has(parte.mimetype)) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Carica una foto (JPG, PNG, WebP) o un PDF del menu.');
    }
    const buffer = await parte.toBuffer();
    if (buffer.byteLength > 12 * 1024 * 1024) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il file supera i 12 MB: riducilo o fotografa una pagina alla volta.');
    }
    await contaGiornaliero(context.orgId, 'scan', MAX_SCAN_GIORNO);
    return leggiMenu({ buffer, mimeType: parte.mimetype });
  });

  /** Testi del menu → traduzioni nelle lingue chieste (id invariati). */
  app.post('/traduci', async (request) => {
    const context = requireRole(request, 'member');
    if (!(context.entitlements.features as { menu?: boolean }).menu) {
      throw new AppError(ErrorCode.FEATURE_NOT_AVAILABLE, 'Il menu digitale è incluso nei piani a pagamento.');
    }
    const body = z
      .object({
        testi: z.unknown(),
        lingue: z.array(z.string().regex(/^[a-z]{2}$/)).min(1).max(6),
      })
      .parse(request.body);
    const lingue = body.lingue.filter((l) => l in LINGUE_MENU);
    if (lingue.length === 0) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Scegli almeno una lingua fra quelle proposte.');
    await contaGiornaliero(context.orgId, 'traduci', MAX_TRADUZIONI_GIORNO);
    return { traduzioni: await traduciMenu(body.testi, lingue) };
  });

  /** Ricerca foto stock (Unsplash). Le miniature si mostrano dal loro CDN. */
  app.get('/stock', async (request) => {
    requireRole(request, 'member');
    if (!config.UNSPLASH_ACCESS_KEY) throw new AppError(ErrorCode.FEATURE_NOT_AVAILABLE, 'Le foto stock non sono attive su questo server.');
    const { q } = z.object({ q: z.string().trim().min(2).max(80) }).parse(request.query);

    const url = new URL('https://api.unsplash.com/search/photos');
    url.searchParams.set('query', `${q} food`);
    url.searchParams.set('per_page', '18');
    url.searchParams.set('orientation', 'squarish');
    url.searchParams.set('content_filter', 'high');
    const res = await fetch(url, {
      headers: { authorization: `Client-ID ${config.UNSPLASH_ACCESS_KEY}`, 'accept-version': 'v1' },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new AppError(ErrorCode.INTERNAL, 'La ricerca delle foto non ha risposto, riprova.');
    const json = (await res.json()) as {
      results: {
        id: string;
        alt_description: string | null;
        urls: { small: string; regular: string };
        user: { name: string; links: { html: string } };
        links: { download_location: string };
      }[];
    };
    return {
      foto: json.results.map((f) => ({
        id: f.id,
        alt: f.alt_description ?? '',
        anteprima: f.urls.small,
        url: `${f.urls.regular.split('?')[0]}?auto=format&fit=crop&w=800&h=800&q=80`,
        autore: f.user.name,
        autoreUrl: `${f.user.links.html}?utm_source=denqr&utm_medium=referral`,
        download: f.links.download_location,
      })),
    };
  });

  /** Foto scelta: Unsplash chiede di segnalare il "download" quando si usa una foto. */
  app.post('/stock/scelta', async (request) => {
    requireRole(request, 'member');
    if (!config.UNSPLASH_ACCESS_KEY) return { ok: false };
    const { download } = z.object({ download: z.string().url().startsWith('https://api.unsplash.com/') }).parse(request.body);
    await fetch(download, {
      headers: { authorization: `Client-ID ${config.UNSPLASH_ACCESS_KEY}` },
      signal: AbortSignal.timeout(5_000),
    }).catch(() => undefined);
    return { ok: true };
  });
}
