import { useCallback, useMemo, useState } from 'react';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import type { QrDesign } from '@/types/qr';
import { DEFAULT_DESIGN } from '@/types/qr';
import { friendlyError } from '@/lib/api';
import {
  downloadQr,
  generateQr,
  payloadOf,
  type DownloadFormat,
  type GeneratedQr,
} from '@/services/qrService';

export type BuilderStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * useQrBuilder — stato del builder (dati form + design + esito generazione).
 * Tutta la comunicazione passa da `qrService`: qui non c'è alcuna logica di
 * rete, solo lo stato del form e degli esiti.
 */
export function useQrBuilder(type: QrTypeDefinition) {
  const initialData = useMemo(() => {
    const seed: Record<string, unknown> = {};
    for (const f of type.fields) {
      if (f.defaultValue !== undefined) seed[f.name] = f.defaultValue;
      if (f.kind === 'toggle') seed[f.name] = false;
      if (f.kind === 'linklist') seed[f.name] = [];
    }
    return seed;
  }, [type]);

  const [data, setData] = useState<Record<string, unknown>>(initialData);
  const [design, setDesign] = useState<QrDesign>(DEFAULT_DESIGN);
  const [status, setStatus] = useState<BuilderStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedQr | null>(null);
  const [downloading, setDownloading] = useState<DownloadFormat | null>(null);
  const [lastDownload, setLastDownload] = useState<string | null>(null);

  const setField = useCallback((name: string, value: unknown) => {
    setData((prev) => ({ ...prev, [name]: value }));
    setStatus('idle');
    setResult(null);
  }, []);

  const updateDesign = useCallback((patch: Partial<QrDesign>) => {
    setDesign((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => {
    setData(initialData);
    setDesign(DEFAULT_DESIGN);
    setResult(null);
    setStatus('idle');
    setError(null);
  }, [initialData]);

  /** Anteprima live: si aggiorna a ogni tasto, senza chiamare il service. */
  const livePayload = useMemo(
    () => payloadOf({ typeId: type.id, data }),
    [type.id, data],
  );

  const missingRequired = useMemo(
    () =>
      type.fields
        .filter((f) => f.required)
        .filter((f) => {
          const v = data[f.name];
          return v === undefined || v === null || String(v).trim() === '';
        })
        .map((f) => f.label),
    [type.fields, data],
  );

  const generate = useCallback(async () => {
    if (missingRequired.length > 0) {
      setStatus('error');
      setError(`Compila i campi obbligatori: ${missingRequired.join(', ')}.`);
      return null;
    }
    setStatus('loading');
    setError(null);
    try {
      const qr = await generateQr({
        typeId: type.id,
        data,
        design,
        mode: (data.mode as 'static' | 'dynamic') ?? 'static',
        name: type.name,
      });
      setResult(qr);
      setStatus('success');
      return qr;
    } catch (err) {
      setStatus('error');
      setError(friendlyError(err, 'Generazione non riuscita. Riprova tra qualche istante.'));
      return null;
    }
  }, [missingRequired, type.id, type.name, data, design]);

  const download = useCallback(
    async (format: DownloadFormat) => {
      setDownloading(format);
      setLastDownload(null);
      const qr = result ?? (await generate());
      if (!qr) {
        setDownloading(null);
        return;
      }
      try {
        /* `qr.design` è quello della generazione: il file deve seguire invece
         il disegno *corrente*, altrimenti si scarica qualcosa di diverso da
         quello che si vede nell'anteprima. */
      const res = await downloadQr({ ...qr, design }, format);
        setLastDownload(res.fileName);
      } catch (err) {
        setStatus('error');
        setError(friendlyError(err, 'Download non riuscito. Riprova.'));
      } finally {
        setDownloading(null);
      }
    },
    [result, generate, design],
  );

  return {
    data,
    setField,
    design,
    updateDesign,
    status,
    error,
    result,
    livePayload,
    missingRequired,
    generate,
    download,
    downloading,
    lastDownload,
    reset,
  };
}
