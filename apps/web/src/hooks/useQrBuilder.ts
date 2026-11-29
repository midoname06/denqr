import { ApiError } from '@/lib/api';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import type { QrDesign } from '@/types/qr';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useT } from '@/i18n/Traduzioni';
import { friendlyError } from '@/lib/api';
import { erroreFormato, normalizzaLink } from '@/lib/validazione';
import {
  downloadQr,
  generateQr,
  payloadOf,
  type DownloadFormat,
  type GeneratedQr,
} from '@/services/qrService';

export type BuilderStatus = 'idle' | 'loading' | 'success' | 'error';

/* Bozza per tipo di QR, nella scheda corrente. Si riprende SOLO se nel
   frattempo l'utente è passato da login o registrazione (chi va a crearsi
   l'account per salvare il QR lo ritrova come l'aveva lasciato). In ogni
   altro caso, ricaricando, uscendo o tornando sulla pagina, il builder
   riparte vuoto e la bozza vecchia si cancella: l'utente lo ha chiesto. */
const CHIAVE_BOZZA = 'denqr.bozza.';
const CHIAVE_AUTH = 'denqr.passato-da-auth';
/** Oltre questo tempo il passaggio dal login non conta più. */
const VALIDITA_AUTH_MS = 60 * 60 * 1000;

/** Chiamata dalle pagine di login e registrazione (`SegnaPassaggioAuth`). */
export function segnaPassaggioAuth(): void {
  try {
    window.sessionStorage.setItem(CHIAVE_AUTH, String(Date.now()));
  } catch {
    /* storage non disponibile */
  }
}

/**
 * Vero se la scheda è passata da poco da login o registrazione. Il segnale
 * vale una volta sola: letto qui, si cancella, così un ricaricamento
 * successivo riparte vuoto.
 */
function tornaDaAuth(): boolean {
  try {
    const quando = Number(window.sessionStorage.getItem(CHIAVE_AUTH));
    window.sessionStorage.removeItem(CHIAVE_AUTH);
    return Number.isFinite(quando) && quando > 0 && Date.now() - quando < VALIDITA_AUTH_MS;
  } catch {
    return false;
  }
}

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
  /* Disegno di partenza con il testo della cornice nella lingua della pagina
     ("SCANSIONA QUI" → "SCAN ME"): è quello che finisce nel QR scaricato. */
  const tr = useT();
  const designIniziale = useMemo<QrDesign>(() => ({ ...DEFAULT_DESIGN, frameText: tr(DEFAULT_DESIGN.frameText) }), [tr]);
  const [design, setDesign] = useState<QrDesign>(designIniziale);
  const bozzaLetta = useRef(false);

  // Al montaggio (solo nel browser): bozza ripresa solo al ritorno dal login.
  useEffect(() => {
    if (bozzaLetta.current) return;
    bozzaLetta.current = true;
    if (!tornaDaAuth()) {
      scriviBozza(type.id, null);
      return;
    }
    const bozza = leggiBozza(type.id);
    if (bozza?.data) setData({ ...initialData, ...bozza.data });
    if (bozza?.design) setDesign({ ...designIniziale, ...bozza.design });
  }, [type.id, initialData, designIniziale]);

  useEffect(() => {
    if (!bozzaLetta.current) return;
    const vuota = data === initialData && design === designIniziale;
    scriviBozza(type.id, vuota ? null : { data, design });
  }, [type.id, data, design, initialData, designIniziale]);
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
    setDesign(designIniziale);
    setResult(null);
    setStatus('idle');
    setError(null);
  }, [initialData, type.id, designIniziale]);

  /** Anteprima live: si aggiorna a ogni tasto, senza chiamare il service. */
  /* I link scritti senza https:// ("www.esempio.it") entrano nel QR completi:
     senza schema molti telefoni li leggerebbero come testo. */
  const datiPronti = useMemo(() => {
    const out = { ...data };
    for (const f of type.fields) {
      if (f.kind === 'url' && typeof out[f.name] === 'string') out[f.name] = normalizzaLink(out[f.name] as string);
    }
    return out;
  }, [type.fields, data]);

  const livePayload = useMemo(
    () => payloadOf({ typeId: type.id, data: datiPronti }),
    [type.id, datiPronti],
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

  /* Campi compilati ma nel formato sbagliato (un link che non è un link,
     un'email senza chiocciola…): nome del campo → messaggio. Blocca la
     generazione e il builder li mostra sul campo stesso. */
  const erroriFormato = useMemo(() => {
    const out: Record<string, string> = {};
    for (const f of type.fields) {
      const msg = erroreFormato(f.kind, data[f.name]);
      if (msg) out[f.name] = msg;
    }
    return out;
  }, [type.fields, data]);

  const generate = useCallback(async (opzioni: { salva?: boolean } = {}) => {
    if (missingRequired.length > 0) {
      setStatus('error');
      setError(`Compila i campi obbligatori: ${missingRequired.join(', ')}.`);
      return null;
    }
    const sbagliati = type.fields.filter((f) => erroriFormato[f.name]).map((f) => f.label);
    if (sbagliati.length > 0) {
      setStatus('error');
      setError(tr('Controlla il formato di: {campi}.', { campi: sbagliati.map((c) => tr(c)).join(', ') }));
      return null;
    }
    setStatus('loading');
    setError(null);
    setErrorCode(null);
    errorCodeRef.current = null;
    try {
      const qr = await generateQr({
        typeId: type.id,
        data: datiPronti,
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
  }, [missingRequired, erroriFormato, type.fields, type.id, type.name, data, datiPronti, design]);

  /** Salva nella dashboard un QR statico generato in locale. */
  const salva = useCallback(() => generate({ salva: true }), [generate]);

  const download = useCallback(
    async (format: DownloadFormat, size = 1024, consentiLocale = false) => {
      setDownloading(format);
      setLastDownload(null);
      const qr = result ?? (await generate());
      if (!qr) {
        setDownloading(null);
        return false;
      }
      try {
        /* `qr.design` è quello della generazione: il file deve seguire invece
         il disegno *corrente*, altrimenti si scarica qualcosa di diverso da
         quello che si vede nell'anteprima. */
      const res = await downloadQr({ ...qr, design }, format, size, { consentiLocale });
        setLastDownload(res.fileName);
        return true;
      } catch (err) {
        setStatus('error');
        setError(friendlyError(err, 'Download non riuscito. Riprova.'));
        return false;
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
    erroriFormato,
    generate,
    salva,
    download,
    downloading,
    lastDownload,
    reset,
  };
}
