'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ExternalLink, Save } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/EmptyState';
import { SmartUrlField, type SmartRuleDraft, type SmartTipo } from '@/components/qr/SmartUrlField';
import { changeQrDestination, getQrCode } from '@/services/qrCodesService';
import { bozzeDaRegole, regoleSmartUrl } from '@/services/qrService';
import { friendlyError } from '@/lib/api';
import type { QrCodeRecord } from '@/types/qr';
import { useT } from '@/i18n/Traduzioni';

/**
 * Modifica delle regole di uno Smart URL già stampato: stesso form del
 * generatore, precompilato dalle regole salvate (`bozzeDaRegole`), e il
 * salvataggio crea una nuova destinazione con URL predefinito + regole.
 */
export function SmartUrlModificaPage({ id }: { id: string }) {
  const tr = useT();
  const [qr, setQr] = useState<QrCodeRecord | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [tipo, setTipo] = useState<SmartTipo | ''>('');
  const [timezone, setTimezone] = useState('');
  const [loop, setLoop] = useState('');
  const [rules, setRules] = useState<SmartRuleDraft[]>([]);
  const [salvataggio, setSalvataggio] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [erroreSalva, setErroreSalva] = useState<string | null>(null);

  useEffect(() => {
    getQrCode(id)
      .then((r) => {
        if (r.backendType !== 'url' || r.mode !== 'dynamic') throw new Error('Questo QR non è uno Smart URL');
        setQr(r);
        const payload = (r.payload ?? {}) as { url?: string };
        setUrl(payload.url ?? '');
        const b = bozzeDaRegole(r.rules);
        setTipo(b.tipo);
        setTimezone(b.timezone);
        setLoop(b.loop);
        setRules(b.rules);
      })
      .catch((err) => setErrore(friendlyError(err, 'QR Code non trovato.')));
  }, [id]);

  const regole = regoleSmartUrl(tipo, timezone, loop, rules);
  const regoleIncomplete = tipo !== '' && rules.some((r) => !r.url.trim());

  async function salva() {
    if (!qr) return;
    setSalvataggio('loading');
    setErroreSalva(null);
    try {
      const aggiornato = await changeQrDestination(qr.id, { ...(qr.payload as object), url: url.trim() }, regole ?? []);
      setQr(aggiornato);
      setSalvataggio('ok');
      setTimeout(() => setSalvataggio('idle'), 2500);
    } catch (e) {
      setSalvataggio('error');
      setErroreSalva(friendlyError(e, 'Salvataggio non riuscito.'));
    }
  }

  return (
    <>
      <PageHeader
        title={qr ? tr("Smart URL · {v1}", { v1: qr.name }) : tr("Modifica Smart URL")}
        description={tr("Cambia l’URL predefinito e le destinazioni condizionate: il QR stampato resta lo stesso e da subito segue le nuove regole.")}
        actions={
          <>
            {qr?.shortUrl && (
              <ButtonLink href={qr.shortUrl} variant="outline" size="sm" iconLeft={<ExternalLink size={14} />} target="_blank" rel="noopener noreferrer">
                {tr("Prova il link")}
              </ButtonLink>
            )}
            <ButtonLink to="/dashboard/qr-code" variant="outline" size="sm" iconLeft={<ArrowLeft size={14} />}>
              {tr("I miei QR")}
            </ButtonLink>
          </>
        }
      />
      {errore ? (
        <Alert tone="error">
          {tr(errore)}{' '}
          <Link href="/dashboard/qr-code" className="font-semibold underline">{tr("Torna ai QR Code")}</Link>
        </Alert>
      ) : !qr ? (
        <Skeleton className="h-[420px] w-full" />
      ) : (
        <Card padding="lg" className="max-w-3xl">
          <CardHeader title={tr("Destinazioni")} subtitle={tr("Le regole si controllano dall’alto verso il basso: vince la prima che corrisponde, altrimenti l’URL predefinito.")} />
          <SmartUrlField
            url={url}
            tipo={tipo}
            timezone={timezone}
            loop={loop}
            rules={rules}
            onChangeUrl={setUrl}
            onChangeTipo={setTipo}
            onChangeTimezone={setTimezone}
            onChangeLoop={setLoop}
            onChangeRules={setRules}
          />
          {erroreSalva && <Alert tone="error" className="mt-4">{tr(erroreSalva)}</Alert>}
          {regoleIncomplete && (
            <p className="mt-3 text-label text-ink-muted">{tr("Le destinazioni senza indirizzo “Vai a” non vengono salvate.")}</p>
          )}
          <div className="mt-5 flex items-center gap-3">
            <Button
              variant="primary"
              size="md"
              rounded="input"
              loading={salvataggio === 'loading'}
              disabled={!url.trim()}
              iconLeft={salvataggio === 'ok' ? <Check size={15} /> : <Save size={15} />}
              onClick={() => void salva()}
            >
              {salvataggio === 'ok' ? tr("Salvato") : tr("Salva le regole")}
            </Button>
            <span className="text-label text-ink-muted">
              {regole ? `${regole.length} ${regole.length === 1 ? 'regola attiva' : 'regole attive'}` : tr("Nessuna regola: il QR porta sempre all’URL predefinito")}
            </span>
          </div>
        </Card>
      )}
    </>
  );
}
