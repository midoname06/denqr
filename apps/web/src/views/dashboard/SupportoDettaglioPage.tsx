'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/EmptyState';
import { Textarea } from '@/components/ui/Field';
import { getMyTicket, replyMyTicket, type MeTicketDetail } from '@/services/meService';
import { friendlyError } from '@/lib/api';
import { CATEGORIA_TICKET, STATO_TICKET } from '@/lib/ticket';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Una richiesta di supporto vista dal cliente: la conversazione e la casella per rispondere. */
export function SupportoDettaglioPage({ id }: { id: string }) {
  const tr = useT();
  const [ticket, setTicket] = useState<MeTicketDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testo, setTesto] = useState('');
  const [invio, setInvio] = useState(false);

  const carica = useCallback(() => {
    return getMyTicket(id)
      .then((t) => {
        setTicket(t);
        setError(null);
      })
      .catch((err) => setError(friendlyError(err, 'Richiesta non trovata.')));
  }, [id]);

  useEffect(() => {
    void carica();
  }, [carica]);

  async function invia() {
    if (!testo.trim()) return;
    setInvio(true);
    setError(null);
    try {
      await replyMyTicket(id, testo.trim());
      setTesto('');
      await carica();
    } catch (err) {
      setError(friendlyError(err, 'Invio non riuscito.'));
    } finally {
      setInvio(false);
    }
  }

  if (!ticket) {
    return (
      <>
        <PageHeader title={tr("Richiesta")} />
        {error ? (
          <Alert tone="error">
            {tr(error)}{' '}
            <Link href="/dashboard/supporto" className="font-semibold underline">
              {tr("Torna al supporto")}
            </Link>
          </Alert>
        ) : (
          <Skeleton className="h-40 w-full" />
        )}
      </>
    );
  }

  const stato = STATO_TICKET[ticket.stato] ?? { label: ticket.stato, tone: 'neutral' as const };
  const risolto = ticket.stato === 'risolto';

  return (
    <>
      <PageHeader
        title={`#${ticket.numero} · ${ticket.oggetto}`}
        description={tr("{v1} · aperta {v2}", { v1: CATEGORIA_TICKET[ticket.categoria] ?? ticket.categoria, v2: formatDateTime(ticket.createdAt) })}
        actions={
          <ButtonLink href="/dashboard/supporto" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
            {tr("Tutte le richieste")}
          </ButtonLink>
        }
      />

      <div className="mb-4">
        <Badge tone={stato.tone}>{tr(stato.label)}</Badge>
      </div>

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}

      <div className="mx-auto max-w-3xl space-y-4">
        <Card padding="none">
          <ul className="divide-y divide-line">
            {ticket.messaggi.map((m) => (
              <li key={m.id} className={cn('px-5 py-4', m.daStaff && 'bg-canvas')}>
                <div className="mb-1.5 flex flex-wrap items-center gap-2 text-label">
                  <span className="font-semibold text-ink">{m.autore}</span>
                  {m.daStaff && <Badge tone="yellow">{tr("Assistenza")}</Badge>}
                  <span className="text-ink-subtle">{formatDateTime(m.createdAt)}</span>
                </div>
                <p className="text-body leading-relaxed whitespace-pre-wrap text-ink">{tr(m.testo)}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md">
          {risolto && (
            <Alert tone="success" className="mb-4">
              {tr("Questa richiesta è stata segnata come risolta. Se il problema si ripresenta, scrivi qui sotto e la riapriamo.")}
            </Alert>
          )}
          <Textarea
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            rows={4}
            maxLength={5000}
            placeholder={tr("Scrivi la tua risposta…")}
          />
          <div className="mt-3 flex justify-end">
            <Button variant="primary" onClick={invia} loading={invio} disabled={!testo.trim()} iconLeft={<Send size={14} />}>
              {tr("Invia")}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
