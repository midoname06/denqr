'use client';

import { useCallback, useEffect, useState } from 'react';
import { DatabaseBackup, Download, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import {
  createAdminBackup,
  deleteAdminBackup,
  downloadAdminBackup,
  listAdminBackups,
  type AdminBackup,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatBytes, formatDateTime, formatNumber } from '@/utils/format';

/** Backup del database: manuali su richiesta, automatici ogni giorno. */
export function AdminBackupPage() {
  const [righe, setRighe] = useState<AdminBackup[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [creo, setCreo] = useState(false);
  const [daEliminare, setDaEliminare] = useState<AdminBackup | null>(null);
  const [elimino, setElimino] = useState(false);
  const [scarico, setScarico] = useState<string | null>(null);

  const carica = useCallback(() => {
    return listAdminBackups()
      .then((res) => setRighe(res.backups))
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i backup.')));
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  async function crea() {
    setCreo(true);
    setErrore(null);
    setAvviso(null);
    try {
      const b = await createAdminBackup();
      setAvviso(`Backup creato: ${formatBytes(b.sizeBytes)}, ${formatNumber(totaleRighe(b))} righe.`);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Backup non riuscito.'));
    } finally {
      setCreo(false);
    }
  }

  async function scaricaBackup(b: AdminBackup) {
    setScarico(b.id);
    setErrore(null);
    try {
      const { url } = await downloadAdminBackup(b.id);
      window.open(url, '_blank', 'noopener');
    } catch (err) {
      setErrore(friendlyError(err, 'Download non disponibile.'));
    } finally {
      setScarico(null);
    }
  }

  async function elimina() {
    if (!daEliminare) return;
    setElimino(true);
    setErrore(null);
    try {
      await deleteAdminBackup(daEliminare.id);
      setDaEliminare(null);
      await carica();
    } catch (err) {
      setErrore(friendlyError(err, 'Eliminazione non riuscita.'));
    } finally {
      setElimino(false);
    }
  }

  const colonne: Column<AdminBackup>[] = [
    { key: 'data', header: 'Data', render: (b) => <span className="font-semibold text-ink">{formatDateTime(b.createdAt)}</span> },
    {
      key: 'origine',
      header: 'Origine',
      render: (b) => (
        <Badge tone={b.origine === 'automatico' ? 'indigo' : 'yellow'} uppercase>
          {b.origine}
        </Badge>
      ),
    },
    { key: 'size', header: 'Dimensione', align: 'right', render: (b) => formatBytes(b.sizeBytes) },
    {
      key: 'righe',
      header: 'Righe',
      align: 'right',
      render: (b) => (
        <span title={riepilogo(b)}>{formatNumber(totaleRighe(b))}</span>
      ),
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (b) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            uppercase={false}
            loading={scarico === b.id}
            iconLeft={<Download size={14} />}
            onClick={() => void scaricaBackup(b)}
          >
            Scarica
          </Button>
          <Button
            variant="ghost"
            size="sm"
            uppercase={false}
            iconLeft={<Trash2 size={14} />}
            onClick={() => setDaEliminare(b)}
          >
            Elimina
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Backup"
        description="Copia completa del database, compressa e salvata sullo storage dei file."
        actions={
          <Button variant="primary" loading={creo} iconLeft={<DatabaseBackup size={15} />} onClick={() => void crea()}>
            Crea backup ora
          </Button>
        }
      />

      {errore && (
        <Alert tone="error" className="mb-4">
          {errore}
        </Alert>
      )}
      {avviso && (
        <Alert tone="success" className="mb-4">
          {avviso}
        </Alert>
      )}

      <Alert tone="info" className="mb-4">
        Un backup automatico parte ogni giorno; ne restano gli ultimi 14. Quelli manuali restano finché non li
        elimini. Il file è in formato JSON Lines compresso (.jsonl.gz): una riga per record, tabella per tabella.
      </Alert>

      <Alert tone="secure" className="mb-4">
        <strong>Ripristino:</strong> non è un bottone qui, apposta — è un'operazione che riscrive tutto il
        database e va fatta con calma. Dalla Console di Railway del servizio <code>@qrv/api</code>:{' '}
        <code>pnpm restore:backup --id &lt;idBackup&gt;</code> per vedere cosa contiene senza toccare nulla,
        poi con <code>--conferma</code> aggiunto per farlo davvero. Prima di scrivere qualunque cosa lo script
        crea da solo un backup dello stato attuale, così è comunque recuperabile.
      </Alert>

      <Card padding="none">
        {!righe ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table
            columns={colonne}
            rows={righe}
            empty={
              <EmptyState
                icon={DatabaseBackup}
                title="Nessun backup ancora"
                description="Crea il primo backup adesso: il primo automatico arriva entro un giorno."
              />
            }
          />
        )}
      </Card>

      <Modal
        open={!!daEliminare}
        onClose={() => setDaEliminare(null)}
        title="Eliminare questo backup?"
        description={daEliminare ? `Backup del ${formatDateTime(daEliminare.createdAt)} (${formatBytes(daEliminare.sizeBytes)}). Il file viene cancellato dallo storage.` : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => setDaEliminare(null)} uppercase={false}>
              Annulla
            </Button>
            <Button variant="dark" loading={elimino} onClick={() => void elimina()}>
              Elimina
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-muted">Questa operazione non si può annullare.</p>
      </Modal>
    </>
  );
}

function totaleRighe(b: AdminBackup): number {
  return Object.values(b.tabelle).reduce((a, n) => a + n, 0);
}

function riepilogo(b: AdminBackup): string {
  return Object.entries(b.tabelle)
    .filter(([, n]) => n > 0)
    .map(([t, n]) => `${t}: ${n}`)
    .join('\n');
}
