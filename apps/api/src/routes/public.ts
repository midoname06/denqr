import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { emails } from '../lib/emails.js';
import { clientIp } from '../lib/http.js';
import { iscriviNewsletter } from '../lib/newsletter.js';
import { creaTicket } from '../services/supportoService.js';
import { prisma } from '@qrv/db';

/**
 * Rotte del sito pubblico: nessuna autenticazione, chiunque può chiamarle.
 * Per questo hanno un rate limit stretto (registrato in `server.ts`) e un
 * campo trappola per i bot.
 */

const contactSchema = z.object({
  nome: z.string().trim().min(2, 'Inserisci il tuo nome').max(80),
  cognome: z.string().trim().max(80).optional().default(''),
  email: z.string().trim().toLowerCase().email('Indirizzo email non valido'),
  telefono: z.string().trim().max(40).optional(),
  oggetto: z.string().trim().min(2, 'Inserisci un oggetto').max(150),
  messaggio: z.string().trim().min(10, 'Scrivi almeno qualche parola').max(5000),
  /**
   * Honeypot: il campo è nascosto, una persona non lo vede e lo lascia vuoto.
   * I bot che compilano tutto ci cascano e li scartiamo in silenzio.
   *
   * Lo schema lo accetta pieno di proposito: rifiutarlo qui direbbe al bot che
   * è stato scoperto, e basterebbe un browser che autocompila il campo per
   * bloccare una persona vera con un errore di validazione incomprensibile.
   */
  website: z.string().max(200).optional(),
});

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Indirizzo email non valido'),
  website: z.string().max(200).optional(),
});

/** Numeri veri della piattaforma, ricalcolati al massimo una volta all'ora. */
let statistiche: { qr: number; scansioni: number; calcolate: number } | null = null;
const STATISTICHE_VALIDE_MS = 60 * 60 * 1000;

export async function publicRoutes(app: FastifyInstance): Promise<void> {
  /**
   * QR Code creati e scansioni registrate, per la fascia "numeri" della home.
   * Il sito li mostra solo sopra una soglia (vedi `NumeriReali` nel web):
   * finché sono pochi non si scrivono.
   */
  app.get('/statistiche', async (_request, reply) => {
    if (!statistiche || Date.now() - statistiche.calcolate > STATISTICHE_VALIDE_MS) {
      const [qr, scansioni] = await Promise.all([
        prisma.qrCode.count({ where: { status: { not: 'archived' } } }),
        prisma.qrCode.aggregate({ _sum: { scanCount: true } }),
      ]);
      statistiche = { qr, scansioni: scansioni._sum.scanCount ?? 0, calcolate: Date.now() };
    }
    void reply.header('Cache-Control', 'public, max-age=3600');
    return { qr: statistiche.qr, scansioni: statistiche.scansioni };
  });

  /** Modulo contatti: recapita il messaggio alla casella dello staff. */
  app.post('/contact', async (request) => {
    const parsed = contactSchema.safeParse(request.body);
    if (!parsed.success) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        parsed.error.issues[0]?.message ?? 'Controlla i campi del modulo',
      );
    }
    const input = parsed.data;

    // Bot: fingiamo che sia andato tutto bene e non inviamo nulla.
    if (input.website) return { ok: true };

    const nome = [input.nome, input.cognome].filter(Boolean).join(' ');

    // Qui l'invio NON è in background: se l'email non parte il messaggio è
    // perso per sempre, quindi chi scrive deve vedere l'errore e riprovare.
    await emails.contactMessage({
      nome,
      email: input.email,
      telefono: input.telefono,
      oggetto: input.oggetto,
      messaggio: input.messaggio,
    });

    // Il messaggio diventa anche un ticket nel pannello staff; se non
    // riesce, l'email è comunque partita e non blocchiamo chi scrive.
    await creaTicket({
      email: input.email,
      nome,
      oggetto: input.oggetto,
      messaggio: input.telefono ? `${input.messaggio}\n\nTelefono: ${input.telefono}` : input.messaggio,
      origine: 'contatti',
    }).catch((error) => request.log.warn({ error }, 'ticket da modulo contatti non creato'));

    return { ok: true };
  });

  /** Iscrizione alla newsletter dal footer. */
  app.post('/newsletter', async (request) => {
    const parsed = newsletterSchema.safeParse(request.body);
    if (!parsed.success) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        parsed.error.issues[0]?.message ?? 'Indirizzo email non valido',
      );
    }
    const { email, website } = parsed.data;

    if (website) return { ok: true };

    await iscriviNewsletter({ email, ip: clientIp(request), source: 'footer' });

    return { ok: true };
  });
}
