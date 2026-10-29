import { buildMatrix as coreBuildMatrix, encodeQrContent, parseDesign, renderSvg, type Rule } from '@qrv/core';
import type { QrDesign } from '@/types/qr';
import type { SmartRuleDraft, SmartTipo } from '@/components/qr/SmartUrlField';
import { nomiRegione } from '@/utils/geografia';
import { ApiError, REDIRECT_URL, api, apiBlob, saveBlob } from '@/lib/api';

/**
 * qrService — motore QR reale (`@qrv/core`) per l'anteprima istantanea,
 * API reale (`apps/api`) per generazione, salvataggio ed export.
 *
 * La preview funziona SEMPRE, anche senza sessione e senza rete: incorpora
 * lo stesso encoder usato dal server, quindi è un QR realmente scansionabile
 * fin dal primo carattere digitato, non un pattern finto.
 *
 * La generazione "ufficiale" (persistita, con quota verificata) richiede
 * un'organizzazione autenticata: un visitatore anonimo sulle pagine
 * pubbliche ottiene comunque un QR generato e scaricabile, semplicemente
 * non salvato nella dashboard — vedi `generateQr`.
 */

export interface GenerateQrInput {
  typeId: string;
  /** Valori del form specifici del tipo. */
  data: Record<string, unknown>;
  design: QrDesign;
  /** QR dinamico (tracciabile) oppure statico. */
  mode?: 'static' | 'dynamic';
  name?: string;
  /**
   * Salvare nella dashboard. Default: solo i QR dinamici (hanno bisogno di un
   * record per funzionare); gli statici si generano in locale e si salvano
   * solo se l'utente lo chiede con "Salva nella dashboard".
   */
  salva?: boolean;
}

export interface GeneratedQr {
  id: string;
  /** `null` per i QR generati senza sessione (non persistiti). */
  persisted: boolean;
  typeId: string;
  name: string;
  /** Contenuto reale codificato (URL breve per i dinamici): da qui si ricostruisce la matrice. */
  content: string;
  matrix: boolean[][];
  design: QrDesign;
  mode: 'static' | 'dynamic';
  shortUrl: string;
}

/** I tipi dei mockup e quelli del registry server condividono quasi tutti gli id. */
const TYPE_ID_ALIAS: Record<string, string> = { website: 'url', music: 'mp3', smarturl: 'url' };

function toBackendTypeId(typeId: string): string {
  return TYPE_ID_ALIAS[typeId] ?? typeId;
}

/** Campi del builder che sono metadati UI, non parte del payload del tipo. */
const META_FIELDS = new Set(['mode', 'protect', 'protectPassword', 'smartTipo', 'smartTimezone', 'smartLoop', 'smartRules']);

/**
 * Le bozze di `SmartUrlField` diventano `rules` vere per il motore in
 * `packages/core/src/rules.ts` — già reale e già valutato a ogni scansione
 * in `apps/redirect`, gli mancava solo un modo per essere compilato dal
 * sito. La priorità segue l'ordine in cui l'utente ha aggiunto i blocchi:
 * la prima regola che corrisponde vince.
 *
 * Una bozza incompleta viene semplicemente saltata: meglio un QR con meno
 * regole di quelle disegnate che una regola storta che dirotta le
 * scansioni dove non deve.
 */
export function regoleSmartUrl(tipo: unknown, timezone: unknown, loop: unknown, bozze: unknown): Rule[] | undefined {
  if (!Array.isArray(bozze) || typeof tipo !== 'string') return undefined;
  const regole: Rule[] = [];
  const fuso = typeof timezone === 'string' && timezone.trim() ? timezone.trim() : undefined;
  /* "Scan loop": il motore legge il conteggio modulo `cycle`; vale solo se
     il ciclo supera l'ultima soglia, altrimenti quella non scatterebbe mai. */
  const sogliaMassima = (bozze as SmartRuleDraft[]).reduce((m, b) => Math.max(m, Number(b?.scansioni) || 0), 0);
  const ciclo = tipo === 'scans' && Number(loop) > sogliaMassima ? Math.floor(Number(loop)) : undefined;

  for (const bozza of bozze as SmartRuleDraft[]) {
    if (!bozza?.url?.trim()) continue;
    const url = bozza.url.trim();
    const base = { id: bozza.id?.slice(0, 64), priority: regole.length, match: 'all' as const, payload: { url } };

    if (tipo === 'location' && bozza.paese?.trim()) {
      /* Città facoltativa: con entrambe, devono valere tutte e due
         (`match: 'all'`), così "IT + Milano" non scatta a Roma. */
      const paese = bozza.paese.trim().toUpperCase();
      const conditions: Rule['conditions'] = [{ field: 'country', operator: 'eq', value: paese }];
      if (bozza.regione?.trim()) {
        // Inglese + alias: il GeoIP potrebbe chiamarla in un modo o nell'altro.
        conditions.push({ field: 'region', operator: 'in', value: nomiRegione(paese, bozza.regione.trim()) });
      }
      if (bozza.citta?.trim()) {
        conditions.push({ field: 'city', operator: 'eq', value: bozza.citta.trim() });
      }
      regole.push({ ...base, conditions });
    } else if (tipo === 'language' && bozza.lingua?.trim()) {
      regole.push({
        ...base,
        conditions: [{ field: 'language', operator: 'eq', value: bozza.lingua.trim().toLowerCase() }],
      });
    } else if (tipo === 'time' && bozza.daOra && bozza.aOra && bozza.aOra > bozza.daOra) {
      regole.push({
        ...base,
        timezone: fuso,
        conditions: [{ field: 'time', operator: 'between', value: [bozza.daOra, bozza.aOra] }],
      });
    } else if (tipo === 'scans' && Number(bozza.scansioni) > 0) {
      regole.push({
        ...base,
        conditions: [{ field: 'scans', operator: 'gte', value: Number(bozza.scansioni), cycle: ciclo }],
      });
    } else if (
      tipo === 'geofence' &&
      typeof bozza.lat === 'number' &&
      typeof bozza.lng === 'number' &&
      Number(bozza.raggio) > 0
    ) {
      regole.push({
        ...base,
        // L'indirizzo scelto sulla mappa: serve solo a rileggere la regola nel form.
        label: bozza.indirizzo?.trim().slice(0, 80) || undefined,
        conditions: [
          {
            field: 'geo',
            operator: 'within',
            value: [bozza.lat, bozza.lng, Number(bozza.raggio)],
          },
        ],
      });
    }
  }

  /* Le soglie di scansione vanno controllate dalla più alta alla più bassa:
     con "≥100" prima di "≥500", a 600 scansioni vincerebbe sempre la prima. */
  if (tipo === 'scans') {
    regole.sort((a, b) => Number(b.conditions[0]!.value) - Number(a.conditions[0]!.value));
    regole.forEach((r, i) => {
      r.priority = i;
    });
  }

  return regole.length > 0 ? regole : undefined;
}


/**
 * Inverso di `regoleSmartUrl`: dalle regole salvate sul QR alle bozze del
 * form, per riaprire uno Smart URL dalla dashboard. Il tipo si deduce dalla
 * prima condizione; regole di tipo diverso (create via API) si scartano.
 */
export interface SmartUrlBozza {
  tipo: SmartTipo | '';
  timezone: string;
  loop: string;
  rules: SmartRuleDraft[];
}

export function bozzeDaRegole(rules: unknown): SmartUrlBozza {
  const vuota: SmartUrlBozza = { tipo: '', timezone: '', loop: '', rules: [] };
  if (!Array.isArray(rules) || rules.length === 0) return vuota;
  const regole = [...(rules as Rule[])].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
  const prima = regole[0]?.conditions?.[0];
  if (!prima) return vuota;

  const TIPO_PER_CAMPO: Record<string, SmartTipo> = {
    country: 'location',
    region: 'location',
    city: 'location',
    language: 'language',
    time: 'time',
    scans: 'scans',
    geo: 'geofence',
  };
  const tipo = TIPO_PER_CAMPO[prima.field];
  if (!tipo) return vuota;

  const lista = (v: Rule['conditions'][number]['value']) => (Array.isArray(v) ? v : [v]);
  const bozze: SmartRuleDraft[] = [];
  let timezone = '';
  let loop = '';

  regole.forEach((r, i) => {
    const url = typeof r.payload?.url === 'string' ? r.payload.url : '';
    const b: SmartRuleDraft = { id: r.id || `r${i}`, url };
    for (const c of r.conditions) {
      switch (c.field) {
        case 'country':
          b.paese = String(lista(c.value)[0] ?? '').toUpperCase();
          break;
        case 'region':
          // Salvata come [inglese, alias…]: il menu usa il nome inglese.
          b.regione = String(lista(c.value)[0] ?? '');
          break;
        case 'city':
          b.citta = String(lista(c.value)[0] ?? '');
          break;
        case 'language':
          b.lingua = String(lista(c.value)[0] ?? '').toLowerCase();
          break;
        case 'time': {
          const [da, a] = lista(c.value);
          b.daOra = String(da ?? '');
          b.aOra = String(a ?? '');
          if (r.timezone) timezone = r.timezone;
          break;
        }
        case 'scans':
          b.scansioni = String(lista(c.value)[0] ?? '');
          if (c.cycle) loop = String(c.cycle);
          break;
        case 'geo': {
          const [lat, lng, raggio] = lista(c.value).map(Number);
          b.lat = Number.isFinite(lat) ? lat : null;
          b.lng = Number.isFinite(lng) ? lng : null;
          b.raggio = Number.isFinite(raggio) ? String(raggio) : '';
          b.indirizzo = r.label ?? '';
          break;
        }
        default:
          break;
      }
    }
    bozze.push(b);
  });

  /* Le soglie di scansione sono salvate dalla più alta alla più bassa (vedi
     `regoleSmartUrl`): nel form si mostrano crescenti, come le si scrive. */
  if (tipo === 'scans') bozze.sort((a, b) => Number(a.scansioni) - Number(b.scansioni));

  return { tipo, timezone, loop, rules: bozze };
}

function splitFormData(data: Record<string, unknown>) {
  const payload: Record<string, unknown> = {};
  let mode: 'static' | 'dynamic' | undefined;
  let password: string | undefined;
  let smartTipo: unknown;
  let smartTimezone: unknown;
  let smartLoop: unknown;
  let smartRules: unknown;

  for (const [key, value] of Object.entries(data)) {
    if (key === 'mode' && (value === 'static' || value === 'dynamic')) {
      mode = value;
      continue;
    }
    /* `protect` + `protectPassword` sono la protezione del QR dinamico (la
       pagina di sblocco su qr.denqr.com), non un campo del contenuto: il
       campo `password` del WiFi invece resta nel payload, è la chiave della
       rete. */
    if (key === 'protectPassword' && data.protect === true && typeof value === 'string' && value.trim()) {
      password = value.trim();
      continue;
    }
    if (key === 'smartTipo') {
      smartTipo = value;
      continue;
    }
    if (key === 'smartTimezone') {
      smartTimezone = value;
      continue;
    }
    if (key === 'smartLoop') {
      smartLoop = value;
      continue;
    }
    if (key === 'smartRules') {
      smartRules = value;
      continue;
    }
    if (META_FIELDS.has(key)) continue;
    payload[key] = value;
  }

  return {
    payload,
    mode,
    password,
    rules: regoleSmartUrl(smartTipo, smartTimezone, smartLoop, smartRules),
  };
}

/**
 * Il form vCard espone un campo per social (linkedin, instagram, whatsapp,
 * twitter), ma lo schema reale (`packages/core`) si aspetta un array
 * `social: [{ label, url }]` — senza questa conversione i link social
 * venivano inviati come chiavi sconosciute e Zod le scartava in silenzio,
 * mai finite nel vCard scaricato.
 */
const VCARD_SOCIAL_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  twitter: 'X (Twitter)',
};

function withVcardSocialLinks(
  backendType: string,
  payload: Record<string, unknown>,
): Record<string, unknown> {
  if (backendType !== 'vcard') return payload;

  const rest = { ...payload };
  const social: { label: string; url: string }[] = [];
  for (const key of Object.keys(VCARD_SOCIAL_LABELS)) {
    const value = rest[key];
    delete rest[key];
    if (typeof value === 'string' && value.trim()) {
      social.push({ label: VCARD_SOCIAL_LABELS[key]!, url: value.trim() });
    }
  }
  return social.length > 0 ? { ...rest, social } : rest;
}

/** Serializza i dati del form in una stringa stabile per l'anteprima live. */
export function payloadOf(input: Pick<GenerateQrInput, 'typeId' | 'data'>): string {
  const { payload } = splitFormData(input.data);
  const entries = Object.entries(payload)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${String(v)}`);
  return entries.length > 0 ? entries.join('&') : 'denqr';
}

/**
 * Matrice reale per l'anteprima: qualunque stringa produce un QR valido, a
 * differenza della generazione ufficiale non applica alcuna validazione di
 * schema (serve solo a mostrare qualcosa mentre l'utente digita).
 */
export function buildMatrix(payload: string, design?: Pick<QrDesign, 'logo'> | null): boolean[][] {
  /* Un logo al centro copre dei moduli: senza correzione d'errore "high" il
     codice non si legge più (vedi `parseDesign` nel core). La matrice va
     costruita con lo stesso livello che poi userà il renderer. */
  const livello = design?.logo ? 'high' : 'medium';
  try {
    return coreBuildMatrix(payload || 'denqr', livello).cells;
  } catch {
    return coreBuildMatrix('denqr', livello).cells;
  }
}

interface ApiQr {
  id: string;
  name: string;
  type: string;
  mode: 'static' | 'dynamic';
  shortCode: string | null;
  shortUrl: string | null;
  payload: unknown;
}

/**
 * Genera un QR Code.
 *
 * - **Con sessione**: `POST /api/v1/qr` — validato, persistito, soggetto a
 *   quota di piano. Errori reali (`QUOTA_EXCEEDED`, campi non validi…)
 *   vengono rilanciati così come arrivano dall'API.
 * - **Senza sessione** (pagine pubbliche, visitatore anonimo): generazione
 *   locale con lo stesso encoder — il QR è reale e scaricabile, solo non
 *   salvato. Nessun errore per l'utente anonimo: è il comportamento
 *   previsto, non un fallback silenzioso di un guasto.
 */
export async function generateQr(input: GenerateQrInput): Promise<GeneratedQr> {
  const { payload: rawPayload, mode: dataMode, rules, password } = splitFormData(input.data);
  const mode = input.mode ?? dataMode ?? 'static';
  const name = input.name?.trim() || 'QR Code senza nome';
  const backendType = toBackendTypeId(input.typeId);
  const payload = withVcardSocialLinks(backendType, rawPayload);

  const salva = input.salva ?? mode === 'dynamic';
  if (!salva) {
    return generateLocalQr(backendType, input.typeId, name, mode, payload, input.design);
  }

  try {
    const res = await api<{ qr: ApiQr }>('/api/v1/qr', {
      method: 'POST',
      body: {
        name,
        type: backendType,
        mode,
        payload,
        design: input.design,
        rules,
        // Solo i dinamici passano dalla nostra pagina: la password ha senso lì.
        ...(mode === 'dynamic' && password ? { password } : {}),
      },
    });

    const content = encodeQrContent({
      typeId: res.qr.type,
      mode: res.qr.mode,
      payload: res.qr.payload,
      shortCode: res.qr.shortCode,
      redirectBaseUrl: REDIRECT_URL,
    });

    return {
      id: res.qr.id,
      persisted: true,
      typeId: input.typeId,
      name: res.qr.name,
      content,
      matrix: buildMatrix(content, input.design),
      design: input.design,
      mode: res.qr.mode,
      shortUrl: res.qr.shortUrl ?? '',
    };
  } catch (error) {
    // Un visitatore senza sessione non deve vedere un errore per questo:
    // la generazione locale è il comportamento atteso, non un ripiego.
    if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') {
      return generateLocalQr(backendType, input.typeId, name, mode, payload, input.design);
    }

    /* Server irraggiungibile (`fetch` fallisce prima di avere una risposta,
       quindi non è un `ApiError`). Un QR **statico** non ha bisogno del
       server: il contenuto è il dato stesso e a disegnarlo è il renderer
       locale — l'unica cosa che si perde è il salvataggio in dashboard, e
       `persisted: false` lo dice già. Bloccarlo sarebbe una dipendenza
       inventata: prima l'utente restava fermo davanti a "Generazione non
       riuscita" pur avendo tutto il necessario in mano.

       Il **dinamico** invece il server ce l'ha per forza: è un link nostro
       con uno shortCode reale. Lì l'errore va mostrato, altrimenti si torna
       a consegnare un codice statico travestito da dinamico. */
    if (!(error instanceof ApiError) && mode === 'static') {
      return generateLocalQr(backendType, input.typeId, name, mode, payload, input.design);
    }

    throw error;
  }
}

function generateLocalQr(
  backendType: string,
  typeId: string,
  name: string,
  mode: 'static' | 'dynamic',
  payload: Record<string, unknown>,
  design: QrDesign,
): GeneratedQr {
  let content: string;
  try {
    content = encodeQrContent({
      typeId: backendType,
      mode: 'static', // senza sessione non esiste uno shortCode reale
      payload,
      redirectBaseUrl: REDIRECT_URL,
    });
  } catch {
    content = payloadOf({ typeId, data: payload });
  }

  return {
    id: `local_${Date.now().toString(36)}`,
    persisted: false,
    typeId,
    name,
    content,
    matrix: buildMatrix(content, design),
    design,
    mode,
    shortUrl: '',
  };
}

export type DownloadFormat = 'png' | 'svg' | 'pdf' | 'eps';

/**
 * Scarica il QR Code nel browser.
 *
 * - **Persistito**: file generato dal server (`GET /qr/:id/export`) — la
 *   stessa pipeline usata per PNG/SVG/PDF reali.
 * - **Non persistito** (anonimo): SVG generato al volo lato client con lo
 *   stesso renderer del server; PNG ottenuto rasterizzando quell'SVG su
 *   `<canvas>`, nel browser. PDF non è disponibile senza un account: non
 *   vale la pena imbarcare una libreria PDF lato client solo per questo.
 */
/**
 * Allinea il disegno salvato sul server a quello che l'utente vede.
 *
 * Il disegno viaggia col `POST /qr` solo al momento della generazione: tutto
 * quello che si personalizza dopo (logo, colori, occhi, cornice) restava nel
 * browser e basta. L'export però lo disegna il server, che quindi produceva
 * il codice *com'era alla generazione* — file senza logo e senza nessuna
 * delle scelte fatte al passo "Personalizza". Prima di esportare, quindi, si
 * manda su il disegno corrente.
 */
async function allineaDesign(qrId: string, design: QrDesign): Promise<void> {
  await api(`/api/v1/qr/${qrId}/design`, { method: 'PATCH', body: design });
}

export async function downloadQr(
  qr: GeneratedQr,
  format: DownloadFormat,
  /** Lato in pixel del PNG (i vettoriali lo ignorano). */
  size = 1024,
  /** Utente con account: un QR statico non salvato si esporta in locale. */
  opzioni: { consentiLocale?: boolean } = {},
): Promise<{ ok: true; fileName: string }> {
  const fileName = `${slugify(qr.name)}.${format}`;

  if (qr.persisted) {
    await allineaDesign(qr.id, qr.design);
    const { blob, fileName: serverName } = await apiBlob(`/api/v1/qr/${qr.id}/export`, {
      query: { format, size },
    });
    saveBlob(blob, serverName ?? fileName);
    return { ok: true, fileName: serverName ?? fileName };
  }

  /* Senza account si crea e si vede l'anteprima, ma il file si scarica solo
     da registrati: la UI apre l'invito prima di arrivare qui, questo è il
     paracadute se qualcuno chiama il download da un'altra strada. */
  if (!opzioni.consentiLocale) {
    throw new ApiError('UNAUTHENTICATED', 'Registrati gratis per scaricare il tuo QR Code.', 401);
  }

  /* QR statico non salvato di un utente con account: esportazione locale
     (PNG/SVG). PDF ed EPS li produce il server, quindi serve prima salvarlo. */
  if (format === 'pdf' || format === 'eps') {
    throw new ApiError('SAVE_REQUIRED', 'Salva il QR Code nella dashboard per scaricarlo in PDF o EPS.', 400);
  }

  const svg = matrixToSvg(qr);
  if (format === 'svg') {
    saveBlob(new Blob([svg], { type: 'image/svg+xml' }), fileName);
    return { ok: true, fileName };
  }
  const pngBlob = await svgToPng(svg, size);
  saveBlob(pngBlob, fileName);
  return { ok: true, fileName };
}

/** SVG del QR (stesso disegno del download), es. per stampare un'etichetta. */
export function svgDelQr(qr: GeneratedQr): string {
  return matrixToSvg(qr);
}

function matrixToSvg(qr: GeneratedQr): string {
  /* Con il logo `parseDesign` alza la correzione a "high": la matrice va
     ricostruita con quel livello, altrimenti i moduli coperti non si recuperano. */
  const design = parseDesign(qr.design);
  const cells = buildMatrix(qr.content, design);
  return renderSvg({ cells, size: cells.length, version: 0 }, design, { idPrefix: qr.id });
}

/** Rasterizza un SVG su canvas: unico modo per ottenere un PNG nel browser. */
function svgToPng(svg: string, size: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas non disponibile'));
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Conversione in PNG non riuscita'));
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Impossibile caricare l’SVG per la conversione'));
    };
    img.src = url;
  });
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'qr-code'
  );
}

export { ApiError };
