import { ApiError } from '@/lib/api';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

/* Bozza per tipo di QR, nella scheda corrente: chi va a registrarsi o ad
   accedere e torna indietro ritrova dati e design come li aveva lasciati. */
const CHIAVE_BOZZA = 'denqr.bozza.';

function leggiBozza(typeId: string): { data?: Record<string, unknown>; design?: QrDesign } | null {
  try {
    const raw = window.sessionStorage.getItem(CHIAVE_BOZZA + typeId);
    return raw ? (JSON.parse(raw) as { data?: Record<string, unknown>; design?: QrDesign }) : null;
  } catch {
    return null;
  }
}

function scriviBozza(typeId: string, bozza: { data: Record<string, unknown>; design: QrDesign } | null) {
  try {
    if (bozza) window.sessionStorage.setItem(CHIAVE_BOZZA + typeId, JSON.stringify(bozza));
    else window.sessionStorage.removeItem(CHIAVE_BOZZA + typeId);
  } catch {
    /* storage pieno o non disponibile: la bozza semplicemente non si salva */
  }
}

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
  const bozzaLetta = useRef(false);

  // Al montaggio (solo nel browser) si riprende l'eventuale bozza della scheda.
  useEffect(() => {
    if (bozzaLetta.current) return;
    bozzaLetta.current = true;
    const bozza = leggiBozza(type.id);
    if (bozza?.data) setData({ ...initialData, ...bozza.data });
    if (bozza?.design) setDesign({ ...DEFAULT_DESIGN, ...bozza.design });
  }, [type.id, initialData]);

  useEffect(() => {
    if (!bozzaLetta.current) return;
    const vuota = data === initialData && design === DEFAULT_DESIGN;
    scriviBozza(type.id, vuota ? null : { data, design });
  }, [type.id, data, design, initialData]);
  const [status, setStatus] = useState<BuilderStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  /** Codice dell'ultimo errore API (es. `QUOTA_EXCEEDED`): il builder decide
      se mostrare un semplice avviso o un pop-up dedicato. */
  const [errorCode, setErrorCode] = useState<string | null>(null);
  /* Copia sincrona: chi fa `await generate()` legge il codice subito dopo,
     prima che React abbia ridisegnato con il nuovo stato. */
  const errorCodeRef = useRef<string | null>(null);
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
    scriviBozza(type.id, null);
    setData(initialData);
    setDesign(DEFAULT_DESIGN);
    setResult(null);
    setStatus('idle');
    setError(null);
  }, [initialData, type.id]);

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

  const generate = useCallback(async (opzioni: { salva?: boolean } = {}) => {
    if (missingRequired.length > 0) {
      setStatus('error');
      setError(`Compila i campi obbligatori: ${missingRequired.join(', ')}.`);
      return null;
    }
    setStatus('loading');
    setError(null);
    setErrorCode(null);
    errorCodeRef.current = null;
    try {
      const qr = await generateQr({
        typeId: type.id,
        data,
        design,
        mode: (data.mode as 'static' | 'dynamic') ?? 'static',
        name: type.name,
        salva: opzioni.salva,
      });
      setResult(qr);
      setStatus('success');
      return qr;
    } catch (err) {
      setStatus('error');
      const code = err instanceof ApiError ? err.code : null;
      setErrorCode(code);
      errorCodeRef.current = code;
      setError(friendlyError(err, 'Generazione non riuscita. Riprova tra qualche istante.'));
      return null;
    }
  }, [missingRequired, type.id, type.name, data, design]);

  /** Salva nella dashboard un QR statico generato in locale. */
  const salva = useCallback(() => generate({ salva: true }), [generate]);

  const download = useCallback(
    async (format: DownloadFormat, size = 1024, consentiLocale = false) => {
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
      const res = await downloadQr({ ...qr, design }, format, size, { consentiLocale });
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
    errorCode,
    /** Codice dell'ultimo errore, leggibile subito dopo `await generate()`. */
    lastErrorCode: () => errorCodeRef.current,
    result,
    livePayload,
    missingRequired,
    generate,
    salva,
    download,
    downloading,
    lastDownload,
    reset,
  };
}
