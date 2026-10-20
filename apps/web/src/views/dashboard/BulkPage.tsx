'use client';

import { useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { FileDrop } from '@/components/ui/FileDrop';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { Alert } from '@/components/ui/Alert';
import { Stepper } from '@/components/ui/Stepper';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { QR_TYPES_ATTIVI } from '@/mock/qrTypes';
import { useT } from '@/i18n/Traduzioni';

const SAMPLE = [
  { id: 'r1', name: 'Punto vendita Milano', target: 'https://esempio.it/milano', status: 'Pronto' },
  { id: 'r2', name: 'Punto vendita Roma', target: 'https://esempio.it/roma', status: 'Pronto' },
  { id: 'r3', name: 'Punto vendita Torino', target: 'https://esempio.it/torino', status: 'Pronto' },
  { id: 'r4', name: 'Punto vendita Napoli', target: 'esempio-non-valido', status: 'Errore' },
];

/** Bulk QR — generazione massiva da CSV (simulata). */
export function BulkPage() {
  const tr = useT();
  const [file, setFile] = useState<string | null>(null);
  const [typeId, setTypeId] = useState('website');
  const [generated, setGenerated] = useState(false);

  return (
    <>
      <PageHeader
        title={tr("Bulk QR")}
        description={tr("Genera centinaia di QR Code in un’unica operazione, partendo da un file CSV.")}
        actions={
          <Button variant="outline" size="md" iconLeft={<FileSpreadsheet size={15} />}>
            {tr("Scarica template CSV")}
          </Button>
        }
      />

      <Card padding="md" className="mb-4">
        <Stepper
          current={file ? (generated ? 2 : 1) : 0}
          steps={[
            { label: 'Carica il file', description: 'CSV con una riga per QR Code' },
            { label: 'Configura', description: 'Tipo, design e cartella' },
            { label: 'Genera e scarica', description: 'Archivio ZIP con tutti i codici' },
          ]}
        />
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card padding="md">
          <CardHeader
            title={tr("1. Carica il file CSV")}
            subtitle={tr("Colonne richieste: nome, destinazione. Massimo 500 righe.")}
          />
          <FileDrop
            accept=".csv"
            title={tr("Trascina qui il tuo file CSV")}
            hint={tr("Formato supportato: CSV · Dimensione max: 5 MB")}
            value={file}
            onChange={setFile}
          />

          {file && (
            <>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label={tr("Tipo di QR Code")}
                  value={typeId}
                  onChange={(e) => setTypeId(e.target.value)}
                  options={QR_TYPES_ATTIVI.filter((t) => t.dynamic).map((t) => ({
                    value: t.id,
                    label: t.name,
                  }))}
                />
                <Select
                  label={tr("Template di design")}
                  defaultValue="t2"
                  options={[
                    { value: 't1', label: 'Elegante' },
                    { value: 't2', label: 'Minimal' },
                    { value: 't3', label: 'Creativo' },
                  ]}
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button variant="primary" size="md" onClick={() => setGenerated(true)}>
                  {tr("Genera")}{' '}{SAMPLE.length}{' '}{tr("QR Code")}
                </Button>
                {generated && (
                  <Button variant="dark" size="md" iconLeft={<Download size={15} />}>
                    {tr("Scarica ZIP")}
                  </Button>
                )}
              </div>
            </>
          )}
        </Card>

        <Card padding="none">
          <div className="p-5 pb-0">
            <CardHeader title={tr("Anteprima righe")} subtitle={tr("Prime righe del file caricato")} />
          </div>
          {file ? (
            <Table
              columns={[
                { key: 'name', header: 'Nome', render: (r) => r.name },
                {
                  key: 'target',
                  header: 'Destinazione',
                  render: (r) => (
                    <span className="text-ink-muted">{r.target}</span>
                  ),
                },
                {
                  key: 'status',
                  header: 'Stato',
                  align: 'right',
                  render: (r) => (
                    <Badge tone={r.status === 'Pronto' ? 'green' : 'red'}>
                      {r.status}
                    </Badge>
                  ),
                },
              ]}
              rows={SAMPLE}
            />
          ) : (
            <div className="px-5 pb-5">
              <Alert tone="info" title={tr("Nessun file caricato")}>
                {tr("Carica un CSV per vedere l’anteprima delle righe e gli eventuali errori.")}
              </Alert>
            </div>
          )}
        </Card>
      </div>

      <Alert tone="secure" title={tr("I tuoi file sono al sicuro")} className="mt-4">
        {tr("In FASE 1 nessun file viene caricato: l’elaborazione è simulata lato interfaccia con dati mock.")}
      </Alert>

      <div className="mt-4 flex items-center gap-2 text-label text-ink-subtle">
        <Upload size={14} aria-hidden />
        {tr("Limite del piano Pro: 500 QR Code per operazione.")}
      </div>
    </>
  );
}
