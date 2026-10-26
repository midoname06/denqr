'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { LifeBuoy, MessageSquare, Plus } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { createMyTicket, listMyTickets, type MeTicketRow } from '@/services/meService';
import { friendlyError } from '@/lib/api';
import { CATEGORIA_TICKET, OPZIONI_CATEGORIA, STATO_TICKET } from '@/lib/ticket';
import { formatDateTime } from '@/utils/format';
import { useT } from '@/i18n/Traduzioni';

/** Supporto cliente: le richieste aperte e un modulo per aprirne una nuova. */
export function SupportoPage() {
  const tr = useT();
  const [rows, setRows] = useState<MeTicketRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const [avviso, setAvviso] = useState<string | null>(null);

  const carica = useCallback(() => {
    return listMyTickets()
      .then((res) => setRows(res.tickets))
      .catch((err) => setError(friendlyError(err, 'Impossibile caricare le richieste.')));
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  return (
    <>
      <PageHeader
        title={tr("Supporto")}
        description={tr("Scrivici da qui: ti rispondiamo nella conversazione e via email.")}
        actions={
          <Button variant="primary" size="sm" iconLeft={<Plus size={14} />} onClick={() => setNuovo(true)}>
            {tr("Nuova richiesta")}
          </Button>
        }
      />

      {error && <Alert tone="error" className="mb-4">{tr(error)}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{tr(avviso)}</Alert>}

      <Card padding="none">
        {!rows ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            title={tr("Nessuna richiesta")}
            description={tr("Hai un problema o una domanda? Apri una richiesta e ti rispondiamo il prima possibile.")}
            action={
              <Button variant="primary" iconLeft={<Plus size={14} />} onClick={() => setNuovo(true)}>
                {tr("Nuova richiesta")}
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((t) => {
              const s = STATO_TICKET[t.stato] ?? { label: t.stato, tone: 'neutral' as const };
              return (
                <li key={t.id}>
                  <Link href={`/dashboard/supporto/${t.id}`} className="flex flex-col items-start gap-2 px-5 py-4 transition-colors hover:bg-canvas sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="w-full min-w-0 sm:w-auto">
                      <span className="block truncate text-body font-semibold text-ink">
                        <span className="mr-1.5 font-mono text-label text-ink-subtle">#{t.numero}</span>
                        {t.oggetto}
                      </span>
                      <span className="block text-label text-ink-muted">
                        {CATEGORIA_TICKET[t.categoria] ?? t.categoria}{' '}{tr("· aggiornata")}{' '}{formatDateTime(t.updatedAt)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-label text-ink-muted">
                        <MessageSquare size={13} aria-hidden /> {t.messaggi}
                      </span>
                      <Badge tone={s.tone}>{tr(s.label)}</Badge>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {nuovo && (
        <ModaleNuovaRichiesta
          onClose={() => setNuovo(false)}
          onCreato={(numero) => {
            setNuovo(false);
            setAvviso(tr("Richiesta #{v1} inviata. Ti abbiamo mandato una conferma via email.", { v1: numero }));
            void carica();
          }}
        />
      )}
    </>
  );
}

function ModaleNuovaRichiesta({ onClose, onCreato }: { onClose: () => void; onCreato: (numero: number) => void }) {
  const tr = useT();
  const [oggetto, setOggetto] = useState('');
  const [categoria, setCategoria] = useState('generale');
  const [messaggio, setMessaggio] = useState('');
  const [invio, setInvio] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function invia() {
    setInvio(true);
    setError(null);
    try {
      const res = await createMyTicket({ oggetto: oggetto.trim(), messaggio: messaggio.trim(), categoria });
      onCreato(res.numero);
    } catch (err) {
      setError(friendlyError(err, 'Invio non riuscito. Controlla i campi.'));
    } finally {
      setInvio(false);
    }
  }

  const valido = oggetto.trim().length >= 3 && messaggio.trim().length >= 10;

  return (
    <Modal
      open
      onClose={onClose}
      title={tr("Nuova richiesta")}
      description={tr("Descrivi il problema con qualche dettaglio: nome del QR, cosa succede, da quando.")}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={invio}>
            {tr("Annulla")}
          </Button>
          <Button variant="primary" onClick={invia} loading={invio} disabled={!valido}>
            {tr("Invia richiesta")}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {error && <Alert tone="error">{tr(error)}</Alert>}
        <Input label={tr("Oggetto")} value={oggetto} onChange={(e) => setOggetto(e.target.value)} maxLength={150} placeholder={tr("Es. Il QR del menu non apre il sito")} autoFocus />
        <Select label={tr("Argomento")} value={categoria} options={OPZIONI_CATEGORIA} onChange={(e) => setCategoria(e.target.value)} />
        <Textarea
          label={tr("Messaggio")}
          value={messaggio}
          onChange={(e) => setMessaggio(e.target.value)}
          rows={6}
          maxLength={5000}
          hint={tr("Almeno 10 caratteri.")}
        />
      </div>
    </Modal>
  );
}
