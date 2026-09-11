import { prisma } from '@qrv/db';
import { sincronizzaContatto, sincronizzaInBackground } from '../adapters/audience.js';

/**
 * Iscrive un indirizzo alla newsletter (upsert: idempotente, non tocca
 * `unsubscribedAt` di chi si era già disiscritto) e allinea il contatto su
 * Resend in background.
 *
 * Punto unico usato dal modulo contatti del footer, dalla registrazione e
 * dal login/registrazione con Google — così i tre flussi restano coerenti
 * invece di tre copie della stessa logica.
 */
export async function iscriviNewsletter(input: {
  email: string;
  nome?: string;
  /** Da dove arriva l'iscrizione: 'footer' | 'registrazione' | 'google'. */
  source: string;
  ip?: string;
  /**
   * Proprietà del contatto su Resend (es. `piano`, `registrato_il`): usabili
   * come condizioni nelle Automations senza dover inseguire un evento.
   */
  proprieta?: Record<string, string>;
}): Promise<void> {
  const iscritto = await prisma.newsletterSubscriber.upsert({
    where: { email: input.email },
    create: { email: input.email, ip: input.ip, source: input.source },
    update: {},
  });

  sincronizzaInBackground(
    sincronizzaContatto({
      email: iscritto.email,
      nome: input.nome,
      disiscritto: Boolean(iscritto.unsubscribedAt),
      proprieta: input.proprieta,
    }),
  );
}

/**
 * Come `iscriviNewsletter`, ma non deve mai far fallire il flusso che la
 * chiama: un utente che si registra deve ottenere l'account anche se
 * l'iscrizione alla newsletter (o Resend) ha un problema.
 */
export function iscriviNewsletterSenzaBloccare(input: Parameters<typeof iscriviNewsletter>[0]): void {
  iscriviNewsletter(input).catch((error) => {
    console.error('[newsletter] iscrizione automatica fallita:', error);
  });
}
