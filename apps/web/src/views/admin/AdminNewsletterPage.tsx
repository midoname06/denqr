'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Mail, RefreshCw, Search } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Paginazione } from '@/components/admin/Paginazione';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import {
  deleteAdminNewsletter,
  listAdminNewsletter,
  syncAdminNewsletter,
  unsubscribeAdminNewsletter,
  type AdminNewsletterRow,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime } from '@/utils/format';

/** Iscritti alla newsletter dal footer del sito, con export CSV. */
export function AdminNewsletterPage() {
  const [page, setPage] = useState(1);
  const [ricerca, setRicerca] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [dati, setDati] = useState<{
    totale: number;
    attivi: number;
    sincronizzazioneAttiva: boolean;
    righe: AdminNewsletterRow[];
  } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [esporto, setEsporto] = useState(false);
  const [sincronizzo, setSincronizzo] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(ricerca || undefined);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [ricerca]);

  const carica = useCallback(() => {
    setCaricamento(true);
    listAdminNewsletter({ page, perPage: 50, search })
      .then((res) => {
        setDati({
          totale: res.totale,
          attivi: res.attivi,
          sincronizzazioneAttiva: res.sincronizzazioneAttiva,
          righe: res.righe,
        });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare gli iscritti.')))
      .finally(() => setCaricamento(false));
  }, [page, search]);

  useEffect(carica, [carica]);

  /** Riallinea su Resend chi si era iscritto prima della sincronizzazione. */
  async function sincronizza() {
    setSincronizzo(true);
    setErrore(null);
    setAvviso(null);
    try {
      const res = await syncAdminNewsletter();
      if (!res.errori.length) {
        setAvviso(`${res.sincronizzati} contatti allineati su Resend.`);
        return;
      }
      // Quando Resend rifiuta (chiave scaduta, audience cancellata) l'errore è
      // lo stesso per tutti: ripeterlo per ogni contatto renderebbe il
      // messaggio illeggibile. Mostriamo la causa una volta sola.
      const causa = res.errori[0]!.split(': ').slice(1).join(': ') || res.errori[0]!;
      setErrore(
        `${res.sincronizzati} di ${res.totale} sincronizzati. ${res.totale - res.sincronizzati} non riusciti — ${causa}`,
      );
    } catch (err) {
      setErrore(friendlyError(err, 'Sincronizzazione non riuscita.'));
    } finally {
      setSincronizzo(false);
    }
  }

  async function disiscrivi(riga: AdminNewsletterRow) {
    setErrore(null);
    try {
      await unsubscribeAdminNewsletter(riga.id);
      setAvviso(`${riga.email} non riceverà più le campagne.`);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Disiscrizione non riuscita.'));
    }
  }

  async function elimina(riga: AdminNewsletterRow) {
    if (!confirm(`Eliminare del tutto ${riga.email}? L'operazione non è reversibile.`)) return;
    setErrore(null);
    try {
      await deleteAdminNewsletter(riga.id);
      setAvviso(`${riga.email} eliminato.`);
      carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Eliminazione non riuscita.'));
    }
  }

  /** Scarica tutti gli iscritti attivi come CSV, pronto per Resend o Loops. */
  async function esportaCsv() {
    setEsporto(true);
    setErrore(null);
    try {
      const righe: AdminNewsletterRow[] = [];
      // 100 è il tetto per pagina lato API: sopra risponde 422.
      for (let p = 1; ; p++) {
        const res = await listAdminNewsletter({ page: p, perPage: 100 });
        righe.push(...res.righe);
        if (righe.length >= res.totale || res.righe.length === 0) break;
      }
      const csv = [
        'email,iscritto_il,fonte,stato',
        ...righe.map((r) =>
          [
            r.email,
            r.iscrittoIl,
            r.source,
            r.disiscrittoIl ? 'disiscritto' : 'attivo',
          ].join(','),
        ),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `newsletter-denqr-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrore(friendlyError(err, 'Export non riuscito.'));
    } finally {
      setEsporto(false);
    }
  }

  const colonne: Column<AdminNewsletterRow>[] = [
    {
      key: 'email',
      header: 'Email',
      render: (r) => <span className="text-[13px] font-semibold text-ink">{r.email}</span>,
    },
    {
      key: 'fonte',
      header: 'Fonte',
      render: (r) => <span className="text-[12.5px] text-ink-muted">{r.source}</span>,
    },
    {
      key: 'stato',
      header: 'Stato',
      render: (r) =>
        r.disiscrittoIl ? (
          <Badge tone="neutral">Disiscritto</Badge>
        ) : (
          <Badge tone="green">Attivo</Badge>
        ),
    },
    {
      key: 'iscritto',
      header: 'Iscritto il',
      render: (r) => (
        <span className="text-[12.5px] text-ink-muted">{formatDateTime(r.iscrittoIl)}</span>
      ),
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (r) => (
        <span className="flex justify-end gap-3">
          {!r.disiscrittoIl && (
            <button
              type="button"
              onClick={() => void disiscrivi(r)}
              className="text-[12px] font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
            >
              Disiscrivi
            </button>
          )}
          <button
            type="button"
            onClick={() => void elimina(r)}
            className="text-[12px] font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-red-500 hover:underline"
          >
            Elimina
          </button>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Chi si è iscritto dal footer del sito. Esporta il CSV per importarlo nello strumento di invio."
      />

      {errore && (
        <Alert tone="error" className="mb-5">
          {errore}
        </Alert>
      )}
      {avviso && (
        <Alert tone="success" className="mb-5">
          {avviso}
        </Alert>
      )}
      {dati && !dati.sincronizzazioneAttiva && (
        <Alert tone="info" title="Sincronizzazione con Resend non attiva" className="mb-5">
          Gli iscritti restano solo qui: manca la chiave API Resend fra le
          variabili del servizio <b>@qrv/api</b> su Railway. Nel frattempo puoi
          esportare il CSV e importarlo a mano su Resend.
        </Alert>
      )}

      <Card padding="none">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-5">
          <Input
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Cerca per email…"
            iconLeft={<Search size={15} />}
            containerClassName="min-w-[220px] flex-1"
          />
          {dati && (
            <span className="text-[12.5px] text-ink-muted">
              <b className="text-ink">{dati.attivi}</b> attivi su {dati.totale}
            </span>
          )}
          {dati?.sincronizzazioneAttiva && (
            <Button
              variant="outline"
              size="sm"
              onClick={sincronizza}
              disabled={sincronizzo || !dati || dati.totale === 0}
              iconLeft={<RefreshCw size={14} />}
            >
              {sincronizzo ? 'Sincronizzo…' : 'Sincronizza su Resend'}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={esportaCsv}
            disabled={esporto || !dati || dati.totale === 0}
            iconLeft={<Download size={14} />}
          >
            {esporto ? 'Esporto…' : 'Esporta CSV'}
          </Button>
        </div>

        <Table
          columns={colonne}
          rows={dati?.righe ?? []}
          loading={caricamento && !dati}
          empty={
            <EmptyState
              icon={Mail}
              title="Nessun iscritto"
              description="Le iscrizioni dal footer del sito compaiono qui."
              className="py-14"
            />
          }
        />

        {dati && dati.totale > 0 && (
          <Paginazione page={page} perPage={50} totale={dati.totale} onChange={setPage} />
        )}
      </Card>
    </>
  );
}
