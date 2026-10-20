'use client';

import { useEffect, useState } from 'react';
import { FolderOpen, FolderPlus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Field';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { createFolder, deleteFolder, listFolders, type ApiFolder } from '@/services/foldersService';
import { friendlyError } from '@/lib/api';
import { useT } from '@/i18n/Traduzioni';

/* Colori proposti per le cartelle: famiglia del design system. Le cartelle
   già create tengono il colore salvato. */
const COLORS = ['#0E0F0C', '#163300', '#4E7A2F', '#9FE870', '#6B6E69', '#D03238'];

/** Cartelle — organizzazione dei QR Code, salvate per davvero sull'organizzazione. */
export function CartellePage() {
  const tr = useT();
  const [folders, setFolders] = useState<ApiFolder[] | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(COLORS[0]!);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listFolders()
      .then((res) => {
        if (active) setFolders(res);
      })
      .catch((err) => {
        if (active) {
          setError(friendlyError(err, 'Impossibile caricare le cartelle.'));
          setFolders([]);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate() {
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const folder = await createFolder({ name: name.trim(), color });
      setFolders((prev) => [...(prev ?? []), folder]);
      setName('');
      setOpen(false);
    } catch (err) {
      setError(friendlyError(err, 'Impossibile creare la cartella.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(folder: ApiFolder) {
    try {
      await deleteFolder(folder.id);
      setFolders((prev) => (prev ?? []).filter((x) => x.id !== folder.id));
    } catch (err) {
      setError(friendlyError(err, 'Impossibile eliminare la cartella.'));
    }
  }

  return (
    <>
      <PageHeader
        title={tr("Cartelle")}
        description={tr("Raggruppa i tuoi QR Code per campagna, sede o cliente.")}
        actions={
          <Button
            variant="primary"
            size="md"
            iconLeft={<FolderPlus size={15} />}
            onClick={() => setOpen(true)}
          >
            {tr("Nuova cartella")}
          </Button>
        }
      />

      {error && (
        <Alert tone="error" className="mb-4">
          {tr(error)}
        </Alert>
      )}

      {folders === null ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i}>
              <Skeleton className="h-32 w-full rounded-card" />
            </li>
          ))}
        </ul>
      ) : folders.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderOpen}
            title={tr("Nessuna cartella")}
            description={tr("Crea la tua prima cartella per organizzare i QR Code.")}
            action={
              <Button variant="primary" onClick={() => setOpen(true)}>
                {tr("Nuova cartella")}
              </Button>
            }
          />
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {folders.map((f) => (
            <li key={f.id}>
              <Card interactive padding="md" className="h-full">
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="flex size-11 items-center justify-center rounded-card"
                    style={{ backgroundColor: `${f.color}1F` }}
                    aria-hidden
                  >
                    <FolderOpen size={20} color={f.color} strokeWidth={1.9} />
                  </span>
                  <Dropdown
                    align="right"
                    trigger={() => (
                      <span className="flex size-8 items-center justify-center rounded-input text-ink-muted hover:bg-canvas">
                        <MoreHorizontal size={16} />
                        <span className="sr-only">{tr("Azioni per")}{' '}{f.name}</span>
                      </span>
                    )}
                    items={[
                      { label: 'Rinomina', icon: <Pencil size={15} /> },
                      {
                        label: 'Elimina',
                        icon: <Trash2 size={15} />,
                        tone: 'danger',
                        onSelect: () => void handleDelete(f),
                      },
                    ]}
                  />
                </div>
                <h2 className="mt-4 text-body font-bold text-ink">{f.name}</h2>
                <p className="mt-1 text-label text-ink-muted">
                  {f.count}{' '}{tr("QR Code")}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="sm"
        title={tr("Nuova cartella")}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {tr("Annulla")}
            </Button>
            <Button variant="primary" loading={saving} onClick={() => void handleCreate()}>
              {tr("Crea cartella")}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label={tr("Nome della cartella")}
            placeholder={tr("Es. Campagna autunno")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div>
            <p className="mb-2 text-body font-medium text-ink">{tr("Colore")}</p>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={tr("Colore {v1}", { v1: c })}
                  aria-pressed={color === c}
                  onClick={() => setColor(c)}
                  className={
                    color === c
                      ? 'size-8 scale-110 rounded-input border border-ink'
                      : 'size-8 rounded-input border border-line-strong'
                  }
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
