import { idealabImpostazioni, parsePayload, type IdeaLabData } from '@qrv/core';
import { prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';
import { METRICA_EMAIL_IDEE, loadEntitlements, periodoCorrente } from '../lib/context.js';
import { LINGUE, type Lingua } from '../lib/lingua.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

/** Oltre questo tempo un'email in coda non si manda più: arriverebbe fuori contesto. */
const ETA_MASSIMA_MS = 48 * 60 * 60 * 1000;
/** Approvazione e rifiuto aspettano un minuto: se il proprietario ci ripensa, non parte nulla. */
const ATTESA_ESITO_MS = 60 * 1000;
const TENTATIVI_MAX = 3;

/**
 * DenQr IdeaLab: email al partecipante (ricevuta, approvata, rifiutata).
 * Gira ogni minuto. Il redirect e l'API accodano una riga in `idea_emails`
 * (una per idea e tipo: niente doppioni); qui si "prenota" la riga
 * (`in_coda` → `invio`, così due istanze non mandano due volte), si
 * ricontrolla che l'invio abbia ancora senso e si registra l'esito:
 * `inviata`, oppure l'errore e un nuovo tentativo, fino a TENTATIVI_MAX.
 */
export async function notificaIdee(log: Log) {
  try {
    const ora = Date.now();
    /* Rimaste in coda troppo a lungo, o a metà invio (istanza riavviata: forse
       è partita, quindi non si ritenta per non mandarla due volte). */
    await prisma.ideaEmail.updateMany({
      where: { status: { in: ['in_coda', 'invio'] }, createdAt: { lt: new Date(ora - ETA_MASSIMA_MS) } },
      data: { status: 'errore', error: 'Non inviata entro 48 ore.' },
    });

    const daMandare = await prisma.ideaEmail.findMany({
      where: {
        status: 'in_coda',
        OR: [{ kind: 'ricevuta' }, { createdAt: { lt: new Date(ora - ATTESA_ESITO_MS) } }],
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
      select: {
        id: true,
        kind: true,
        attempts: true,
        idea: {
          select: {
            orgId: true,
            title: true,
            status: true,
            lang: true,
            email: true,
            anonymous: true,
            wantsUpdates: true,
            qrCode: {
              select: {
                name: true,
                destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } },
              },
            },
          },
        },
      },
    });

    /* Email ai partecipanti del mese per organizzazione, con il limite del piano (letto una volta per giro). */
    const periodo = periodoCorrente();
    const quote = new Map<string, { limite: number | null; usate: number }>();
    const quotaDi = async (orgId: string) => {
      let q = quote.get(orgId);
      if (!q) {
        const e = await loadEntitlements(orgId);
        q = { limite: e.limit('idealab_emails_per_month'), usate: e.used('idealab_emails_per_month') };
        quote.set(orgId, q);
      }
      return q;
    };

    for (const riga of daMandare) {
      const { count } = await prisma.ideaEmail.updateMany({ where: { id: riga.id, status: 'in_coda' }, data: { status: 'invio', attempts: { increment: 1 } } });
      if (count === 0) continue; // l'ha presa un'altra istanza
      const { idea } = riga;
      const dati = parsePayload('idealab', idea.qrCode.destinations[0]?.payload ?? {}) as unknown as IdeaLabData;
      const imp = idealabImpostazioni(dati);
      const attiva = riga.kind === 'ricevuta' ? imp.confirmEmail : riga.kind === 'approvata' ? imp.approvalEmail : imp.rejectionEmail;

      /* L'idea non è più in quello stato (il proprietario ci ha ripensato):
         la riga si toglie, così se torna approvata l'email si potrà accodare. */
      if (riga.kind !== 'ricevuta' && idea.status !== riga.kind) {
        await prisma.ideaEmail.delete({ where: { id: riga.id } }).catch(() => undefined);
        continue;
      }
      if (!idea.email || idea.anonymous || !idea.wantsUpdates || !attiva) {
        await prisma.ideaEmail.update({ where: { id: riga.id }, data: { status: 'errore', error: 'Non inviata: consenso, email o impostazione non più presenti.' } });
        continue;
      }
      const quota = await quotaDi(idea.orgId);
      if (quota.limite !== null && quota.usate >= quota.limite) {
        await prisma.ideaEmail.update({
          where: { id: riga.id },
          data: { status: 'errore', error: quota.limite === 0 ? 'Non inviata: il piano non include le email ai partecipanti.' : 'Non inviata: raggiunto il limite mensile di email del piano.' },
        });
        continue;
      }

      try {
        /* La lingua della pagina che il partecipante ha visto; per le idee più vecchie quella del laboratorio. */
        const scelta = idea.lang ?? dati.lang ?? '';
        const lingua: Lingua = (LINGUE as readonly string[]).includes(scelta) ? (scelta as Lingua) : 'it';
        await emails.ideaPartecipante(idea.email, {
          tipo: riga.kind as 'ricevuta' | 'approvata' | 'rifiutata',
          laboratorio: dati.title?.trim() || idea.qrCode.name,
          idea: idea.title,
          lingua,
        });
        await prisma.ideaEmail.update({ where: { id: riga.id }, data: { status: 'inviata', sentAt: new Date(), error: null } });
        quota.usate += 1;
        await prisma.usageCounter.upsert({
          where: { orgId_metric_period: { orgId: idea.orgId, metric: METRICA_EMAIL_IDEE, period: periodo } },
          create: { orgId: idea.orgId, metric: METRICA_EMAIL_IDEE, period: periodo, value: 1 },
          update: { value: { increment: 1 } },
        });
        log.info(`idealab: email "${riga.kind}" inviata (${riga.id})`);
      } catch (error) {
        const messaggio = (error instanceof Error ? error.message : String(error)).slice(0, 500);
        const ancora = riga.attempts + 1 < TENTATIVI_MAX;
        await prisma.ideaEmail
          .update({ where: { id: riga.id }, data: { status: ancora ? 'in_coda' : 'errore', error: messaggio } })
          .catch(() => undefined);
        log.error({ error, ideaEmail: riga.id }, 'idealab: email al partecipante non inviata');
      }
    }
  } catch (error) {
    log.error({ error }, 'idealab: controllo email fallito');
  }
}
