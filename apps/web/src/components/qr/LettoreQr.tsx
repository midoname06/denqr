'use client';

import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { AlertTriangle, Camera, Check, Copy, ExternalLink, ImageUp, MapPin, Phone, RotateCcw, ShieldCheck, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Lettore di QR Code nel browser: fotocamera o immagine (caricata,
 * trascinata o incollata). La decodifica la fa `jsqr` sul dispositivo,
 * caricato solo quando serve: nessuna immagine arriva al server. Il
 * contenuto si mostra per tipo (link, WiFi, contatto…) e i link non si
 * aprono da soli: prima si vede dove portano.
 */

type Decodifica = (dati: Uint8ClampedArray, w: number, h: number, opz?: { inversionAttempts?: 'attemptBoth' | 'dontInvert' }) => { data: string } | null;
let decodificatore: Promise<Decodifica> | null = null;
const carica = () => (decodificatore ??= import('jsqr').then((m) => m.default as unknown as Decodifica));

/** Legge un QR da un'immagine provando più dimensioni (i QR piccoli in foto grandi si leggono meglio rimpiccioliti). */
async function leggiImmagine(file: File): Promise<string | null> {
  const decodifica = await carica();
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ko(new Error('immagine'));
      i.src = url;
    });
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    for (const lato of [1600, 1000, 640, 2400]) {
      const scala = Math.min(1, lato / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scala));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scala));
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const r = decodifica(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'attemptBoth' });
      if (r?.data) return r.data;
    }
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ------------------------------------------------- tipo del contenuto -- */

type Contenuto =
  | { tipo: 'link'; url: string; host: string; sicuro: boolean }
  | { tipo: 'wifi'; rete: string; password: string; sicurezza: string }
  | { tipo: 'contatto'; nome: string; ruolo: string; azienda: string; telefono: string; email: string; sito: string; indirizzo: string }
  | { tipo: 'email'; a: string; oggetto: string }
  | { tipo: 'telefono'; numero: string }
  | { tipo: 'sms'; numero: string; testo: string }
  | { tipo: 'posizione'; lat: string; lng: string }
  | { tipo: 'evento'; titolo: string; inizio: string }
  | { tipo: 'testo' };

/* Campi del formato WIFI:… con i caratteri di escape (\; \, \: \\). */
function campoWifi(testo: string, chiave: string): string {
  const m = testo.match(new RegExp(`(?:^|;|WIFI:)${chiave}:((?:\\\\.|[^;])*)`, 'i'));
  return m ? m[1]!.replace(/\\(.)/g, '$1') : '';
}
const rigaVcard = (testo: string, chiave: string) => testo.match(new RegExp(`^${chiave}(?:;[^:\\n]*)?:(.*)$`, 'im'))?.[1]?.trim() ?? '';
/* Valore vCard leggibile: via gli escape (\, \; \n) e i separatori dei campi composti. */
const valoreVcard = (v: string) => v.split(/(?<!\\);/).map((p) => p.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim()).filter(Boolean).join(', ');

export function interpreta(testo: string): Contenuto {
  const t = testo.trim();
  if (/^https?:\/\//i.test(t)) {
    try {
      const u = new URL(t);
      return { tipo: 'link', url: u.href, host: u.hostname, sicuro: u.protocol === 'https:' };
    } catch {
      /* non è un indirizzo valido: lo mostro come testo */
    }
  }
  if (/^WIFI:/i.test(t)) return { tipo: 'wifi', rete: campoWifi(t, 'S'), password: campoWifi(t, 'P'), sicurezza: campoWifi(t, 'T') || 'nopass' };
  if (/^BEGIN:VCARD/i.test(t)) {
    // Le righe lunghe vanno a capo con uno spazio all'inizio della successiva: si riuniscono.
    const v = t.replace(/\r?\n[ \t]/g, '');
    const n = rigaVcard(v, 'N').split(';');
    return {
      tipo: 'contatto',
      nome: valoreVcard(rigaVcard(v, 'FN')) || [n[1], n[0]].filter(Boolean).join(' '),
      ruolo: valoreVcard(rigaVcard(v, 'TITLE')),
      azienda: valoreVcard(rigaVcard(v, 'ORG')),
      telefono: rigaVcard(v, 'TEL'),
      email: rigaVcard(v, 'EMAIL'),
      sito: rigaVcard(v, 'URL'),
      indirizzo: valoreVcard(rigaVcard(v, 'ADR')),
    };
  }
  if (/^MECARD:/i.test(t)) {
    const campo = (k: string) => t.match(new RegExp(`[:;]${k}:([^;]*)`, 'i'))?.[1] ?? '';
    return { tipo: 'contatto', nome: campo('N').replace(',', ' '), ruolo: '', azienda: campo('ORG'), telefono: campo('TEL'), email: campo('EMAIL'), sito: campo('URL'), indirizzo: campo('ADR').replace(/,/g, ', ') };
  }
  if (/^mailto:/i.test(t)) {
    const [a, q] = t.slice(7).split('?');
    return { tipo: 'email', a: decodeURIComponent(a ?? ''), oggetto: new URLSearchParams(q ?? '').get('subject') ?? '' };
  }
  if (/^MATMSG:/i.test(t)) return { tipo: 'email', a: t.match(/TO:([^;]*)/i)?.[1] ?? '', oggetto: t.match(/SUB:([^;]*)/i)?.[1] ?? '' };
  if (/^tel:/i.test(t)) return { tipo: 'telefono', numero: t.slice(4) };
  if (/^sms(to)?:/i.test(t)) {
    const [, numero = '', testoSms = ''] = t.match(/^sms(?:to)?:([^:?]*)[:?]?(?:body=)?(.*)$/i) ?? [];
    return { tipo: 'sms', numero, testo: decodeURIComponent(testoSms) };
  }
  if (/^geo:/i.test(t)) {
    const [lat = '', lng = ''] = t.slice(4).split(/[,?;]/);
    return { tipo: 'posizione', lat, lng };
  }
  if (/BEGIN:VEVENT/i.test(t)) return { tipo: 'evento', titolo: rigaVcard(t, 'SUMMARY'), inizio: rigaVcard(t, 'DTSTART') };
  return { tipo: 'testo' };
}

/* ------------------------------------------------------------ vista -- */

export function LettoreQr() {
  const tr = useT();
  const [modo, setModo] = useState<'foto' | 'camera'>('foto');
  const [risultato, setRisultato] = useState<string | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [lavoro, setLavoro] = useState(false);
  const [sopra, setSopra] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const flusso = useRef<MediaStream | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const fermaCamera = useCallback(() => {
    flusso.current?.getTracks().forEach((t) => t.stop());
    flusso.current = null;
  }, []);

  const daFile = useCallback(
    async (file?: File | null) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) return setErrore('Scegli un’immagine (PNG, JPG, WebP o uno screenshot).');
      setErrore(null);
      setLavoro(true);
      try {
        const testo = await leggiImmagine(file);
        if (testo) setRisultato(testo);
        else setErrore('Nessun QR Code trovato nell’immagine. Prova con una foto più nitida, ritagliata sul codice e con più luce.');
      } catch {
        setErrore('Non riesco ad aprire questa immagine. Prova con un PNG o un JPG.');
      } finally {
        setLavoro(false);
      }
    },
    [],
  );

  /* Incolla un'immagine (Ctrl/Cmd+V), per gli screenshot. */
  useEffect(() => {
    if (modo !== 'foto' || risultato) return;
    const incolla = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'));
      if (file) void daFile(file);
    };
    window.addEventListener('paste', incolla);
    return () => window.removeEventListener('paste', incolla);
  }, [modo, risultato, daFile]);

  /* Fotocamera: un fotogramma ogni 150 ms, rimpicciolito a 640 px per andare veloci anche sui telefoni lenti. */
  useEffect(() => {
    if (modo !== 'camera' || risultato) return;
    let attivo = true;
    let timer = 0;
    (async () => {
      setErrore(null);
      if (!navigator.mediaDevices?.getUserMedia) return setErrore('Questo browser non può usare la fotocamera. Carica una foto del QR Code.');
      try {
        const decodifica = await carica();
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (!attivo) return s.getTracks().forEach((t) => t.stop());
        flusso.current = s;
        const v = video.current!;
        v.srcObject = s;
        await v.play().catch(() => undefined);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        const giro = () => {
          if (!attivo) return;
          if (v.readyState >= 2 && v.videoWidth) {
            const scala = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight));
            canvas.width = Math.round(v.videoWidth * scala);
            canvas.height = Math.round(v.videoHeight * scala);
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            const r = decodifica(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'attemptBoth' });
            if (r?.data) {
              navigator.vibrate?.(60);
              setRisultato(r.data);
              return;
            }
          }
          timer = window.setTimeout(giro, 150);
        };
        giro();
      } catch (e) {
        const nome = (e as { name?: string }).name;
        setErrore(
          nome === 'NotAllowedError'
            ? 'Hai negato l’accesso alla fotocamera. Consentilo dalle impostazioni del browser, oppure carica una foto del QR Code.'
            : nome === 'NotFoundError' || nome === 'OverconstrainedError'
              ? 'Nessuna fotocamera trovata su questo dispositivo. Carica una foto del QR Code.'
              : 'La fotocamera non è disponibile. Carica una foto del QR Code.',
        );
      }
    })();
    return () => {
      attivo = false;
      clearTimeout(timer);
      fermaCamera();
    };
  }, [modo, risultato, fermaCamera]);

  const ricomincia = () => {
    setRisultato(null);
    setErrore(null);
  };

  const schede = (
    <div role="tablist" aria-label={tr("Come vuoi leggere il QR Code")} className="grid grid-cols-2 gap-1 rounded-pill bg-canvas-soft p-1">
      {([
        ['foto', ImageUp, 'Da immagine'],
        ['camera', Camera, 'Con la fotocamera'],
      ] as const).map(([m, Icona, nome]) => (
        <button
          key={m}
          type="button"
          role="tab"
          aria-selected={modo === m}
          onClick={() => {
            setModo(m);
            ricomincia();
          }}
          className={cn('flex min-h-11 items-center justify-center gap-2 rounded-pill text-body font-semibold transition-colors', modo === m ? 'bg-ink text-white' : 'text-ink hover:bg-surface')}
        >
          <Icona size={17} aria-hidden /> {tr(nome)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="rounded-panel bg-surface p-4 shadow-card ring-1 ring-line sm:p-6">
      {schede}
      <div className="mt-4">
        {risultato !== null ? (
          <Risultato testo={risultato} onAncora={ricomincia} />
        ) : modo === 'foto' ? (
          <div
            onDragOver={(e: DragEvent) => {
              e.preventDefault();
              setSopra(true);
            }}
            onDragLeave={() => setSopra(false)}
            onDrop={(e: DragEvent) => {
              e.preventDefault();
              setSopra(false);
              void daFile(e.dataTransfer.files[0]);
            }}
            className={cn('flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors', sopra ? 'border-ink bg-yellow-100' : 'border-line-strong bg-canvas-soft/60')}
          >
            <span className="flex size-14 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
              <ImageUp size={26} />
            </span>
            <p className="text-body-lg font-bold text-ink">{tr("Trascina qui la foto o lo screenshot del QR Code")}</p>
            <p className="max-w-sm text-body text-ink-muted">{tr("Oppure scegli un’immagine dal telefono o dal computer. Puoi anche incollarla con Ctrl+V.")}</p>
            <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => void daFile(e.target.files?.[0])} />
            <Button type="button" variant="primary" size="lg" loading={lavoro} iconLeft={<ImageUp size={17} />} onClick={() => input.current?.click()}>
              {tr("Scegli un’immagine")}
            </Button>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-card bg-ink" style={{ aspectRatio: '4 / 3' }}>
            <video ref={video} playsInline muted className="h-full w-full object-cover" />
            <span aria-hidden className="pointer-events-none absolute inset-[18%] rounded-[22px] border-[3px] border-yellow-500 shadow-[0_0_0_9999px_rgba(14,15,12,0.45)]" />
            <p className="absolute inset-x-0 bottom-3 text-center text-label font-semibold text-white">{tr("Inquadra il QR Code dentro il riquadro")}</p>
          </div>
        )}
        {errore && (
          <p role="alert" className="mt-3 flex items-start gap-2 rounded-input bg-red-100 px-3.5 py-2.5 text-body text-ink">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-red-500" aria-hidden /> {tr(errore)}
          </p>
        )}
      </div>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-label text-ink-muted">
        <ShieldCheck size={14} aria-hidden /> {tr("Tutto avviene nel tuo browser: immagini e video non vengono inviati a nessun server.")}
      </p>
    </div>
  );
}

function Riga({ etichetta, valore }: { etichetta: string; valore: string }) {
  const tr = useT();
  if (!valore) return null;
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-2.5 first:border-t-0">
      <span className="text-label text-ink-muted">{tr(etichetta)}</span>
      <span className="min-w-0 text-right text-body font-semibold break-all text-ink">{valore}</span>
    </div>
  );
}

function Risultato({ testo, onAncora }: { testo: string; onAncora: () => void }) {
  const tr = useT();
  const [copiato, setCopiato] = useState<string | null>(null);
  const c = interpreta(testo);
  const copia = async (valore: string, chiave: string) => {
    try {
      await navigator.clipboard.writeText(valore);
      setCopiato(chiave);
      setTimeout(() => setCopiato(null), 1800);
    } catch {
      /* appunti non disponibili: il testo resta selezionabile */
    }
  };
  const bottoneCopia = (valore: string, chiave: string, etichetta: string) => (
    <Button type="button" variant="outline" size="md" uppercase={false} iconLeft={copiato === chiave ? <Check size={15} /> : <Copy size={15} />} onClick={() => void copia(valore, chiave)}>
      {copiato === chiave ? tr("Copiato") : tr(etichetta)}
    </Button>
  );
  const TITOLI: Record<Contenuto['tipo'], string> = {
    link: 'Link a un sito web',
    wifi: 'Rete WiFi',
    contatto: 'Contatto (vCard)',
    email: 'Email',
    telefono: 'Numero di telefono',
    sms: 'SMS',
    posizione: 'Posizione',
    evento: 'Evento',
    testo: 'Testo',
  };

  return (
    <div aria-live="polite">
      <p className="inline-flex items-center gap-2 rounded-pill bg-yellow-100 px-3 py-1 text-label font-bold text-ink-deep">
        <Check size={14} strokeWidth={3} aria-hidden /> {tr("QR Code letto")} · {tr(TITOLI[c.tipo])}
      </p>

      {c.tipo === 'link' && (
        <div className="mt-4">
          <p className="text-label text-ink-muted">{tr("Porta a")}</p>
          <p className="mt-0.5 text-[22px] leading-tight font-extrabold break-all text-ink">{c.host}</p>
          <p className="mt-1 text-body break-all text-ink-muted">{c.url}</p>
          {!c.sicuro && (
            <p className="mt-3 flex items-start gap-2 rounded-input bg-[#FFF4DC] px-3.5 py-2.5 text-body text-ink">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#8A5A00]" aria-hidden /> {tr("Il link non usa una connessione sicura (https): aprilo solo se ti fidi di chi ha messo il QR.")}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={c.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-ink px-5 text-body font-semibold text-white hover:bg-ink/90">
              <ExternalLink size={16} aria-hidden /> {tr("Apri il link")}
            </a>
            {bottoneCopia(c.url, 'url', 'Copia il link')}
          </div>
        </div>
      )}

      {c.tipo === 'wifi' && (
        <div className="mt-4">
          <p className="flex items-center gap-2 text-[22px] leading-tight font-extrabold break-all text-ink"><Wifi size={22} aria-hidden /> {c.rete || tr("Rete senza nome")}</p>
          <div className="mt-3 rounded-input bg-canvas-soft/60 px-4">
            <Riga etichetta="Password" valore={c.password || tr("Nessuna")} />
            <Riga etichetta="Protezione" valore={c.sicurezza === 'nopass' ? tr("Rete aperta") : c.sicurezza} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">{c.password && bottoneCopia(c.password, 'pwd', 'Copia la password')}{bottoneCopia(c.rete, 'rete', 'Copia il nome rete')}</div>
          <p className="mt-3 text-label text-ink-muted">{tr("Sul telefono la fotocamera di iPhone e Android si collega da sola a questa rete: qui puoi copiare nome e password per un computer.")}</p>
        </div>
      )}

      {c.tipo === 'contatto' && (
        <div className="mt-4">
          <p className="text-[22px] leading-tight font-extrabold break-words text-ink">{c.nome || tr("Contatto")}</p>
          <div className="mt-3 rounded-input bg-canvas-soft/60 px-4">
            <Riga etichetta="Ruolo" valore={c.ruolo} />
            <Riga etichetta="Azienda" valore={c.azienda} />
            <Riga etichetta="Telefono" valore={c.telefono} />
            <Riga etichetta="Email" valore={c.email} />
            <Riga etichetta="Sito web" valore={c.sito} />
            <Riga etichetta="Indirizzo" valore={c.indirizzo} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.telefono && <a href={`tel:${c.telefono}`} className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-ink px-5 text-body font-semibold text-white"><Phone size={16} aria-hidden /> {tr("Chiama")}</a>}
            {bottoneCopia(testo, 'vcard', 'Copia il contatto')}
          </div>
        </div>
      )}

      {c.tipo === 'email' && (
        <div className="mt-4">
          <div className="rounded-input bg-canvas-soft/60 px-4"><Riga etichetta="A" valore={c.a} /><Riga etichetta="Oggetto" valore={c.oggetto} /></div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`mailto:${c.a}${c.oggetto ? `?subject=${encodeURIComponent(c.oggetto)}` : ''}`} className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-ink px-5 text-body font-semibold text-white">{tr("Scrivi l’email")}</a>
            {bottoneCopia(c.a, 'mail', 'Copia l’indirizzo')}
          </div>
        </div>
      )}

      {(c.tipo === 'telefono' || c.tipo === 'sms') && (
        <div className="mt-4">
          <p className="text-[22px] leading-tight font-extrabold break-all text-ink">{c.numero}</p>
          {c.tipo === 'sms' && c.testo && <p className="mt-2 rounded-input bg-canvas-soft/60 px-4 py-3 text-body whitespace-pre-line text-ink">{c.testo}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={c.tipo === 'sms' ? `sms:${c.numero}` : `tel:${c.numero}`} className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-ink px-5 text-body font-semibold text-white"><Phone size={16} aria-hidden /> {c.tipo === 'sms' ? tr("Scrivi l’SMS") : tr("Chiama")}</a>
            {bottoneCopia(c.numero, 'num', 'Copia il numero')}
          </div>
        </div>
      )}

      {c.tipo === 'posizione' && (
        <div className="mt-4">
          <p className="text-[22px] leading-tight font-extrabold text-ink">{c.lat}, {c.lng}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://www.google.com/maps?q=${encodeURIComponent(`${c.lat},${c.lng}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-ink px-5 text-body font-semibold text-white"><MapPin size={16} aria-hidden /> {tr("Apri nella mappa")}</a>
            {bottoneCopia(`${c.lat},${c.lng}`, 'geo', 'Copia le coordinate')}
          </div>
        </div>
      )}

      {c.tipo === 'evento' && (
        <div className="mt-4 rounded-input bg-canvas-soft/60 px-4"><Riga etichetta="Evento" valore={c.titolo} /><Riga etichetta="Inizio" valore={c.inizio} /></div>
      )}

      {(c.tipo === 'testo' || c.tipo === 'evento') && (
        <div className="mt-4">
          {c.tipo === 'testo' && <p className="max-h-60 overflow-auto rounded-input bg-canvas-soft/60 px-4 py-3 text-body whitespace-pre-wrap break-words text-ink">{testo}</p>}
          <div className="mt-4 flex flex-wrap gap-2">{bottoneCopia(testo, 'testo', 'Copia il testo')}</div>
        </div>
      )}

      <div className="mt-5 border-t border-line pt-4">
        <Button type="button" variant="outline" size="md" uppercase={false} iconLeft={<RotateCcw size={15} />} onClick={onAncora}>
          {tr("Leggi un altro QR Code")}
        </Button>
      </div>
    </div>
  );
}
