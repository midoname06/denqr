import { z } from 'zod';
import { prisma } from '@qrv/db';
import { config } from '../config.js';

/**
 * Impostazioni di piattaforma modificabili dallo staff (Admin → Impostazioni),
 * salvate in `PlatformSetting('impostazioni')`. Le chiavi delle integrazioni
 * NON stanno qui: restano variabili d'ambiente su Railway.
 */
export const impostazioniSchema = z.object({
  generali: z
    .object({
      nomePiattaforma: z.string().trim().min(2).max(60).default('DenQr'),
      emailSupporto: z.string().trim().email().default(config.CONTACT_TO),
      urlSito: z.string().trim().url().default(config.APP_URL),
    })
    .default({}),
  limiti: z
    .object({
      /** Soglia oltre cui il monitoraggio segnala lo storage come quasi pieno. */
      storageSogliaGb: z.number().int().min(1).max(10_000).default(50),
      uploadMaxMb: z.number().int().min(1).max(100).default(12),
      registrazioniAperte: z.boolean().default(true),
    })
    .default({}),
  notifiche: z
    .object({
      attive: z.boolean().default(true),
      email: z.string().trim().email().default(config.CONTACT_TO),
      ticketNuovo: z.boolean().default(true),
    })
    .default({}),
  /** Gli account gratuiti scadono: avviso via email, poi eliminazione. */
  pianoGratuito: z
    .object({
      attivo: z.boolean().default(true),
      giorniScadenza: z.number().int().min(30).max(3650).default(365),
      giorniAvviso: z.number().int().min(1).max(90).default(7),
    })
    .default({}),
  /** Email periodica ai piani gratuiti con un coupon per passare a pagamento. */
  campagnaCoupon: z
    .object({
      attiva: z.boolean().default(false),
      /** Codice promozionale Stripe da promuovere (vuoto = campagna ferma). */
      codice: z.string().trim().max(30).default(''),
      cadenzaGiorni: z.number().int().min(7).max(365).default(30),
      /** Non si scrive a chi si è iscritto da meno di questi giorni. */
      minGiorniDaIscrizione: z.number().int().min(0).max(365).default(3),
    })
    .default({}),
});

export type Impostazioni = z.infer<typeof impostazioniSchema>;

const CHIAVE = 'impostazioni';
let cache: { valore: Impostazioni; letto: number } | null = null;

export async function leggiImpostazioni(): Promise<Impostazioni> {
  if (cache && Date.now() - cache.letto < 10_000) return cache.valore;
  const riga = await prisma.platformSetting.findUnique({ where: { key: CHIAVE } });
  const valore = impostazioniSchema.parse(riga?.value ?? {});
  cache = { valore, letto: Date.now() };
  return valore;
}

export async function salvaImpostazioni(patch: unknown): Promise<Impostazioni> {
  const attuale = await leggiImpostazioni();
  const p = (patch ?? {}) as Partial<Record<keyof Impostazioni, object>>;
  const unite = impostazioniSchema.parse({
    generali: { ...attuale.generali, ...(p.generali ?? {}) },
    limiti: { ...attuale.limiti, ...(p.limiti ?? {}) },
    notifiche: { ...attuale.notifiche, ...(p.notifiche ?? {}) },
    pianoGratuito: { ...attuale.pianoGratuito, ...(p.pianoGratuito ?? {}) },
    campagnaCoupon: { ...attuale.campagnaCoupon, ...(p.campagnaCoupon ?? {}) },
  });
  await prisma.platformSetting.upsert({
    where: { key: CHIAVE },
    create: { key: CHIAVE, value: unite },
    update: { value: unite },
  });
  cache = { valore: unite, letto: Date.now() };
  return unite;
}
