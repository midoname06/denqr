'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Mail, Search } from 'lucide-react';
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
  listAdminNewsletter,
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
    righe: AdminNewsletterRow[];
  } | null>(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [esporto, setEsporto] = useState(false);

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
        setDati({ totale: res.totale, attivi: res.attivi, righe: res.righe });
        setErrore(null);
      })
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare gli iscritti.')))
      .finally(() => setCaricamento(false));
  }, [page, search]);

  useEffect(carica, [carica]);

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
      align: 'right',
      render: (r) => (
        <span className="text-[12.5px] text-ink-muted">{formatDateTime(r.iscrittoIl)}</span>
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
