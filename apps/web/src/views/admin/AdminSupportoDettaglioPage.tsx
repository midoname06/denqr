'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, Send } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Select, Textarea } from '@/components/ui/Field';
import { Checkbox } from '@/components/ui/RadioCard';
import {
  getAdminTicket,
  listAdminTickets,
  replyAdminTicket,
  updateAdminTicket,
  type AdminStaffLite,
  type AdminTicketDetail,
  type TicketCategoria,
  type TicketPriorita,
  type TicketStato,
} from '@/services/adminService';
import { useSession } from '@/hooks/useSession';
import { friendlyError } from '@/lib/api';
import { puoStaff } from '@/lib/staff';
import { CATEGORIA_TICKET, OPZIONI_CATEGORIA, OPZIONI_PRIORITA, OPZIONI_STATO, PRIORITA_TICKET, STATO_TICKET } from '@/lib/ticket';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';

/** Un ticket: la conversazione a sinistra, stato/priorità/assegnazione a destra. */
export function AdminSupportoDettaglioPage({ id }: { id: string }) {
  const { me } = useSession({ redirect: false });
  const puoScrivere = puoStaff(me?.user.staffRole, 'supporto.scrivi');
  const [ticket, setTicket] = useState<AdminTicketDetail | null>(null);
  const [staff, setStaff] = useState<AdminStaffLite[]>([]);
  const [errore, setErrore] = useState<string | null>(null);
  const [testo, setTesto] = useState('');
  const [interno, setInterno] = useState(false);
  const [invio, setInvio] = useState(false);
  const [salvo, setSalvo] = useState(false);

  const carica = useCallback(() => {
    return getAdminTicket(id)
      .then((t) => {
        setTicket(t);
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Ticket non trovato.')));
  }, [id]);

  useEffect(() => {
    void carica();
    listAdminTickets({ perPage: 1 })
      .then((res) => setStaff(res.staff))
      .catch(() => {});
  }, [carica]);

  async function invia() {
    if (!testo.trim()) return;
    setInvio(true);
    setErrore(null);
    try {
      await replyAdminTicket(id, testo.trim(), interno);
      setTesto('');
      setInterno(false);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Invio non riuscito.'));
    } finally {
      setInvio(false);
    }
  }

  async function aggiorna(patch: { stato?: TicketStato; priorita?: TicketPriorita; categoria?: TicketCategoria; assegnatoA?: string | null }) {
    setSalvo(true);
    setErrore(null);
    try {
      await updateAdminTicket(id, patch);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Aggiornamento non riuscito.'));
    } finally {
      setSalvo(false);
    }
  }

  if (!ticket) {
    return (
      <>
        <PageHeader title="Ticket" />
        {errore ? (
          <Alert tone="error">
            {errore}{' '}
            <Link href="/admin/supporto" className="font-semibold underline">
              Torna alla coda
            </Link>
          </Alert>
        ) : (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}
      </>
    );
  }

  const stato = STATO_TICKET[ticket.stato] ?? { label: ticket.stato, tone: 'neutral' as const };
  const priorita = PRIORITA_TICKET[ticket.priorita] ?? { label: ticket.priorita, tone: 'neutral' as const };

  return (
    <>
      <PageHeader
        title={`#${ticket.numero} · ${ticket.oggetto}`}
        description={`Aperto ${formatDateTime(ticket.createdAt)} da ${ticket.nome} (${ticket.email}) · ${ticket.origine === 'contatti' ? 'modulo contatti' : 'dashboard cliente'}`}
        actions={
          <ButtonLink href="/admin/supporto" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
            Tutti i ticket
          </ButtonLink>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={stato.tone}>{stato.label}</Badge>
        <Badge tone={priorita.tone}>{priorita.label}</Badge>
        {ticket.assegnato && <span className="text-[12.5px] text-ink-muted">Assegnato a {ticket.assegnato.name}</span>}
      </div>

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card padding="none">
            <ul className="divide-y divide-line">
              {ticket.messaggi.map((m) => (
                <li
                  key={m.id}
                  className={cn('px-5 py-4', m.interno && 'bg-yellow-50', !m.interno && m.daStaff && 'bg-canvas')}
                >
                  <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="font-semibold text-ink">
                      {m.daStaff ? (m.autore?.name ?? 'Staff') : ticket.nome}
                    </span>
                    {m.daStaff && <Badge tone="dark">Staff</Badge>}
                    {m.interno && (
                      <Badge tone="yellow">
                        <Lock size={10} className="mr-1 inline" aria-hidden />
                        Nota interna
                      </Badge>
                    )}
                    <span className="text-ink-subtle">{formatDateTime(m.createdAt)}</span>
                  </div>
                  <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap text-ink">{m.testo}</p>
                </li>
              ))}
            </ul>
          </Card>

          {puoScrivere ? (
            <Card padding="md">
              <CardHeader
                title={interno ? 'Nota interna' : 'Rispondi al cliente'}
                subtitle={interno ? 'Solo lo staff la vede. Il cliente non riceve nulla.' : `Il cliente riceve la risposta via email a ${ticket.email}.`}
              />
              <Textarea
                value={testo}
                onChange={(e) => setTesto(e.target.value)}
                rows={5}
                maxLength={5000}
                placeholder={interno ? 'Appunto per i colleghi…' : 'Ciao, grazie per averci scritto…'}
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Checkbox checked={interno} onChange={setInterno} label="Nota interna (non inviare al cliente)" />
                <Button variant={interno ? 'dark' : 'primary'} onClick={invia} loading={invio} disabled={!testo.trim()} iconLeft={<Send size={14} />}>
                  {interno ? 'Salva nota' : 'Invia risposta'}
                </Button>
              </div>
            </Card>
          ) : (
            <Alert tone="info">Il tuo ruolo può leggere i ticket ma non rispondere.</Alert>
          )}
        </div>

        <div className="space-y-4">
          <Card padding="md">
            <CardHeader title="Gestione" />
            <div className={cn('space-y-3', salvo && 'opacity-60')}>
              <Select
                label="Stato"
                value={ticket.stato}
                options={OPZIONI_STATO}
                disabled={!puoScrivere}
                onChange={(e) => aggiorna({ stato: e.target.value as TicketStato })}
              />
              <Select
                label="Priorità"
                value={ticket.priorita}
                options={OPZIONI_PRIORITA}
                disabled={!puoScrivere}
                onChange={(e) => aggiorna({ priorita: e.target.value as TicketPriorita })}
              />
              <Select
                label="Categoria"
                value={ticket.categoria}
                options={OPZIONI_CATEGORIA}
                disabled={!puoScrivere}
                onChange={(e) => aggiorna({ categoria: e.target.value as TicketCategoria })}
              />
              <Select
                label="Assegnato a"
                value={ticket.assegnato?.id ?? ''}
                options={[{ value: '', label: 'Nessuno' }, ...staff.map((s) => ({ value: s.id, label: s.name }))]}
                disabled={!puoScrivere}
                onChange={(e) => aggiorna({ assegnatoA: e.target.value || null })}
              />
              {puoScrivere && me && !ticket.assegnato && (
                <Button variant="outline" size="sm" onClick={() => aggiorna({ assegnatoA: me.user.id })} className="w-full">
                  Prendi in carico
                </Button>
              )}
            </div>
          </Card>

          <Card padding="md">
            <CardHeader title="Cliente" />
            <dl className="space-y-2 text-[13px]">
              <div>
                <dt className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">Nome</dt>
                <dd className="text-ink">{ticket.nome}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">Email</dt>
                <dd className="text-ink">
                  <a href={`mailto:${ticket.email}`} className="hover:underline">{ticket.email}</a>
                </dd>
              </div>
              {ticket.utente && (
                <div>
                  <dt className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">Account</dt>
                  <dd>
                    <Link href={`/admin/utenti/${ticket.utente.id}`} className="font-semibold text-indigo-500 hover:underline">
                      {ticket.utente.name}
                    </Link>
                  </dd>
                </div>
              )}
              {ticket.organization && (
                <div>
                  <dt className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">Organizzazione</dt>
                  <dd className="text-ink">{ticket.organization.name}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">Categoria</dt>
                <dd className="text-ink">{CATEGORIA_TICKET[ticket.categoria] ?? ticket.categoria}</dd>
              </div>
              {ticket.risoltoAt && (
                <div>
                  <dt className="text-[11px] font-bold tracking-[0.06em] text-ink-subtle uppercase">Risolto</dt>
                  <dd className="text-ink">{formatDateTime(ticket.risoltoAt)}</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
