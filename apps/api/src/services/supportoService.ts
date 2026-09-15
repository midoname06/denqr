import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';

/**
 * Ticket di supporto. Nascono dal modulo Contatti (anche senza account) o
 * dalla dashboard del cliente; lo staff li lavora dal pannello.
 */

export const CATEGORIE = ['generale', 'qr', 'pagamento', 'account'] as const;
export const PRIORITA = ['urgente', 'alta', 'normale', 'bassa'] as const;
export const STATI = ['aperto', 'in_lavorazione', 'in_attesa_cliente', 'risolto'] as const;

export type Categoria = (typeof CATEGORIE)[number];
export type Priorita = (typeof PRIORITA)[number];
export type Stato = (typeof STATI)[number];

const INCLUDE_LISTA = {
  organization: { select: { id: true, name: true } },
  assegnato: { select: { id: true, name: true, email: true } },
  _count: { select: { messaggi: true } },
} as const;

export async function creaTicket(input: {
  email: string;
  nome: string;
  oggetto: string;
  messaggio: string;
  categoria?: Categoria;
  origine: 'contatti' | 'dashboard';
  orgId?: string | null;
  userId?: string | null;
}) {
  // Modulo Contatti: se l'email è di un utente registrato, il ticket finisce
  // nella sua dashboard.
  let orgId = input.orgId ?? null;
  let userId = input.userId ?? null;
  if (!userId) {
    const utente = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: { memberships: { take: 1 } },
    });
    if (utente) {
      userId = utente.id;
      orgId = orgId ?? utente.memberships[0]?.orgId ?? null;
    }
  }

  const ticket = await prisma.supportTicket.create({
    data: {
      email: input.email.toLowerCase(),
      nome: input.nome,
      oggetto: input.oggetto,
      categoria: input.categoria ?? 'generale',
      origine: input.origine,
      orgId,
      userId,
      messaggi: {
        create: { testo: input.messaggio, daStaff: false, autoreId: userId },
      },
    },
  });

  emails.ticketCreato(input.email, input.nome, ticket.numero, input.oggetto).catch(() => undefined);
  leggiImpostazioni()
    .then((imp) =>
      imp.notifiche.attive && imp.notifiche.ticketNuovo
        ? emails.ticketNuovoStaff(imp.notifiche.email, ticket.numero, input.oggetto, `${input.nome} <${input.email}>`, input.messaggio, ticket.id)
        : undefined,
    )
    .catch(() => undefined);
  return ticket;
}

export function listaTicketStaff(q: {
  page: number;
  perPage: number;
  stato?: string;
  priorita?: string;
  assegnatoA?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = {};
  if (q.stato && q.stato !== 'tutti') {
    where.stato = q.stato === 'aperti' ? { in: ['aperto', 'in_lavorazione', 'in_attesa_cliente'] } : q.stato;
  }
  if (q.priorita && q.priorita !== 'tutte') where.priorita = q.priorita;
  if (q.assegnatoA === 'nessuno') where.assegnatoA = null;
  else if (q.assegnatoA && q.assegnatoA !== 'tutti') where.assegnatoA = q.assegnatoA;
  if (q.search) {
    const n = Number(q.search.replace('#', ''));
    where.OR = [
      { oggetto: { contains: q.search, mode: 'insensitive' } },
      { email: { contains: q.search, mode: 'insensitive' } },
      { nome: { contains: q.search, mode: 'insensitive' } },
      ...(Number.isInteger(n) ? [{ numero: n }] : []),
    ];
  }
  return Promise.all([
    prisma.supportTicket.count({ where }),
    prisma.supportTicket.findMany({
      where,
      orderBy: [{ stato: 'asc' }, { updatedAt: 'desc' }],
      skip: (q.page - 1) * q.perPage,
      take: q.perPage,
      include: INCLUDE_LISTA,
    }),
    contatoriTicket(),
  ]);
}

export async function contatoriTicket() {
  const [perStato, perPriorita, nonAssegnati] = await Promise.all([
    prisma.supportTicket.groupBy({ by: ['stato'], _count: { _all: true } }),
    prisma.supportTicket.groupBy({
      by: ['priorita'],
      where: { stato: { not: 'risolto' } },
      _count: { _all: true },
    }),
    prisma.supportTicket.count({ where: { stato: { not: 'risolto' }, assegnatoA: null } }),
  ]);
  const conta = (arr: { _count: { _all: number } }[], f: (x: never) => boolean) =>
    arr.filter((x) => f(x as never)).reduce((a, x) => a + x._count._all, 0);
  return {
    aperti: conta(perStato, (x: { stato: string }) => x.stato !== 'risolto'),
    perStato: Object.fromEntries(perStato.map((s) => [s.stato, s._count._all])),
    perPriorita: Object.fromEntries(perPriorita.map((p) => [p.priorita, p._count._all])),
    nonAssegnati,
  };
}

export async function dettaglioTicket(id: string, filtro?: { userId?: string; orgId?: string }) {
  const t = await prisma.supportTicket.findFirst({
    where: {
      id,
      ...(filtro ? { OR: [{ userId: filtro.userId }, { orgId: filtro.orgId ?? '__nessuna__' }] } : {}),
    },
    include: {
      ...INCLUDE_LISTA,
      utente: { select: { id: true, name: true, email: true } },
      messaggi: {
        orderBy: { createdAt: 'asc' },
        include: { autore: { select: { id: true, name: true } } },
        // Il cliente non vede le note interne dello staff.
        ...(filtro ? { where: { interno: false } } : {}),
      },
    },
  });
  if (!t) throw new AppError(ErrorCode.NOT_FOUND, 'Ticket non trovato');
  return t;
}

export async function rispondiTicket(input: {
  ticketId: string;
  autoreId: string;
  testo: string;
  daStaff: boolean;
  interno?: boolean;
  filtroCliente?: { userId: string; orgId: string };
}) {
  const t = await dettaglioTicket(input.ticketId, input.filtroCliente);
  const msg = await prisma.supportMessage.create({
    data: {
      ticketId: t.id,
      autoreId: input.autoreId,
      daStaff: input.daStaff,
      interno: Boolean(input.interno),
      testo: input.testo,
    },
  });

  // Chi scrive sposta lo stato: la risposta dello staff aspetta il cliente,
  // quella del cliente rimette il ticket nella coda dello staff.
  if (!input.interno) {
    const stato: Stato = input.daStaff ? 'in_attesa_cliente' : t.stato === 'risolto' ? 'aperto' : 'in_lavorazione';
    await prisma.supportTicket.update({
      where: { id: t.id },
      data: { stato, risoltoAt: null, ...(input.daStaff && !t.assegnatoA ? { assegnatoA: input.autoreId } : {}) },
    });
    if (input.daStaff) {
      emails.ticketRisposta(t.email, t.nome, t.numero, t.oggetto, input.testo, t.id).catch(() => undefined);
    }
  }
  return msg;
}

export async function aggiornaTicket(
  id: string,
  data: { stato?: Stato; priorita?: Priorita; categoria?: Categoria; assegnatoA?: string | null },
) {
  const patch: Record<string, unknown> = { ...data };
  if (data.stato === 'risolto') patch.risoltoAt = new Date();
  else if (data.stato) patch.risoltoAt = null;
  return prisma.supportTicket.update({ where: { id }, data: patch, include: INCLUDE_LISTA });
}
