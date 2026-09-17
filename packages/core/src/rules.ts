import { z } from 'zod';

/**
 * Rules engine degli Smart URL: un solo QR, più destinazioni.
 *
 * Le regole sono valutate in ordine di priorità crescente; vince la prima che
 * soddisfa le condizioni. Se nessuna corrisponde si usa la destinazione
 * predefinita del QR.
 */

export const ruleFields = [
  'country',
  /** Regione/stato (es. "Lombardy", "California"), come la nomina il GeoIP. */
  'region',
  'city',
  'language',
  'os',
  'device',
  'time',
  'date',
  'scans',
  /** Geo-fencing: cerchio attorno a un punto — vedi l'operatore `within`. */
  'geo',
] as const;

export type RuleField = (typeof ruleFields)[number];

export const ruleOperators = [
  'eq',
  'neq',
  'in',
  'not_in',
  'lt',
  'lte',
  'gt',
  'gte',
  'between',
  /** Solo per `geo`: valore `[lat, lng, raggioInMetri]`. */
  'within',
] as const;

export type RuleOperator = (typeof ruleOperators)[number];

export const conditionSchema = z.object({
  field: z.enum(ruleFields),
  operator: z.enum(ruleOperators),
  /** Stringa, numero o lista, a seconda del campo e dell'operatore. */
  value: z.union([
    z.string(),
    z.number(),
    z.array(z.union([z.string(), z.number()])),
  ]),
  /**
   * Solo per `scans`: "scan loop". Il conteggio viene letto modulo `cycle`,
   * così raggiunta la fine del ciclo si riparte dalla prima destinazione
   * (e da quella predefinita) senza bisogno di azzerare nessun contatore.
   */
  cycle: z.number().int().min(2).optional(),
});

export const ruleSchema = z.object({
  id: z.string().trim().max(64).optional(),
  label: z.string().trim().max(80).optional(),
  priority: z.number().int().min(0).max(999).default(0),
  match: z.enum(['all', 'any']).default('all'),
  conditions: z.array(conditionSchema).min(1).max(10),
  /**
   * Fuso in cui leggere le condizioni `time` (IANA, es. "Europe/Rome").
   * Senza, si usa il fuso del processo che valuta la regola — che è quello
   * del server, quasi mai quello di chi ha creato il QR.
   */
  timezone: z.string().trim().max(64).optional(),
  /** Payload alternativo, nello schema del tipo di QR. */
  payload: z.record(z.unknown()),
});

export const rulesSchema = z.array(ruleSchema).max(50);

export type RuleCondition = z.infer<typeof conditionSchema>;
export type Rule = z.infer<typeof ruleSchema>;

export interface ScanContext {
  country?: string | null; // ISO-2, es. "IT"
  region?: string | null; // es. "Lombardy"
  city?: string | null;
  language?: string | null; // es. "it-IT"
  os?: string | null; // iOS, Android, Windows…
  device?: string | null; // mobile | tablet | desktop
  /** Coordinate della scansione, quando il lookup geografico le conosce. */
  latitude?: number | null;
  longitude?: number | null;
  /** Momento della scansione, nel fuso dell'organizzazione. */
  now?: Date;
  /** Scansioni già registrate per questo QR. */
  scans?: number;
}

/** Restituisce la regola vincente, oppure null se nessuna corrisponde. */
export function matchRule(rules: Rule[], ctx: ScanContext): Rule | null {
  const ordered = [...rules].sort((a, b) => a.priority - b.priority);
  for (const rule of ordered) {
    const results = rule.conditions.map((c) => evaluateCondition(c, ctx, rule.timezone));
    const passed = rule.match === 'any' ? results.some(Boolean) : results.every(Boolean);
    if (passed) return rule;
  }
  return null;
}

export function evaluateCondition(
  condition: RuleCondition,
  ctx: ScanContext,
  timezone?: string,
): boolean {
  const { field, operator, value, cycle } = condition;
  const now = ctx.now ?? new Date();

  switch (field) {
    case 'country':
      return compareString(ctx.country, operator, value);
    case 'region':
      return compareString(ctx.region, operator, value);
    case 'city':
      return compareString(ctx.city, operator, value);
    case 'language':
      // "it" deve corrispondere anche a "it-IT"
      return compareString(ctx.language?.split('-')[0] ?? null, operator, normalizeLanguage(value));
    case 'os':
      return compareString(ctx.os, operator, value);
    case 'device':
      return compareString(ctx.device, operator, value);
    case 'scans': {
      const scans = ctx.scans ?? 0;
      return compareNumber(cycle ? scans % cycle : scans, operator, toNumbers(value));
    }
    case 'time':
      return compareNumber(minutiDelGiorno(now, timezone), operator, toMinutes(value));
    case 'date':
      return compareNumber(startOfDay(now), operator, toTimestamp(value));
    case 'geo':
      return dentroAlCerchio(ctx, operator, value);
    default:
      return false;
  }
}

/**
 * Geo-fencing: `value` è `[lat, lng, raggioInMetri]`.
 *
 * Senza coordinate della scansione la regola **non** corrisponde: meglio
 * ricadere sulla destinazione predefinita che indovinare. In pratica serve
 * un database GeoIP configurato (`GEOIP_MMDB_PATH`), altrimenti `latitude`
 * e `longitude` restano nulle e nessun geo-fence scatta mai.
 */
function dentroAlCerchio(
  ctx: ScanContext,
  operator: RuleOperator,
  value: RuleCondition['value'],
): boolean {
  if (operator !== 'within') return false;
  if (ctx.latitude == null || ctx.longitude == null) return false;

  const [lat, lng, raggio] = toNumbers(Array.isArray(value) ? value : [value]) as number[];
  if (lat == null || lng == null || !raggio || Number.isNaN(raggio)) return false;

  return distanzaInMetri(ctx.latitude, ctx.longitude, lat, lng) <= raggio;
}

/** Distanza in metri fra due coordinate (formula dell'emisenoverso). */
function distanzaInMetri(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6_371_000; // raggio medio terrestre, metri
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/* ---------------------------------------------------------------- confronti -- */

function compareString(
  actual: string | null | undefined,
  operator: RuleOperator,
  value: RuleCondition['value'],
): boolean {
  const a = (actual ?? '').toString().trim().toLowerCase();
  const list = toList(value).map((v) => String(v).trim().toLowerCase());

  switch (operator) {
    case 'eq':
      return a === list[0];
    case 'neq':
      return a !== list[0];
    case 'in':
      return list.includes(a);
    case 'not_in':
      return !list.includes(a);
    default:
      return false;
  }
}

function compareNumber(
  actual: number,
  operator: RuleOperator,
  value: number | number[],
): boolean {
  const list = Array.isArray(value) ? value : [value];
  const first = list[0] ?? 0;

  switch (operator) {
    case 'eq':
      return actual === first;
    case 'neq':
      return actual !== first;
    case 'lt':
      return actual < first;
    case 'lte':
      return actual <= first;
    case 'gt':
      return actual > first;
    case 'gte':
      return actual >= first;
    case 'in':
      return list.includes(actual);
    case 'not_in':
      return !list.includes(actual);
    case 'between':
      return list.length >= 2 && actual >= list[0]! && actual <= list[1]!;
    default:
      return false;
  }
}

/** Converte il valore della condizione in numero (o lista di numeri). */
function toNumbers(value: RuleCondition['value']): number | number[] {
  return Array.isArray(value) ? value.map((v) => Number(v)) : Number(value);
}

function toList(value: RuleCondition['value']): (string | number)[] {
  return Array.isArray(value) ? value : [value];
}

function normalizeLanguage(value: RuleCondition['value']): (string | number)[] {
  return toList(value).map((v) => String(v).split('-')[0]!);
}

/**
 * Minuti dalla mezzanotte nel fuso della regola.
 *
 * Senza `timezone` resta il fuso del processo (comportamento storico); con
 * il fuso, "dalle 6 alle 11" significa davvero le 6 di *quel* posto, non le
 * 6 del server — che è l'unica lettura sensata per chi ha creato il QR.
 */
function minutiDelGiorno(now: Date, timezone?: string): number {
  if (!timezone) return now.getHours() * 60 + now.getMinutes();
  try {
    const parti = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
    const ora = Number(parti.find((p) => p.type === 'hour')?.value ?? '0');
    const minuto = Number(parti.find((p) => p.type === 'minute')?.value ?? '0');
    return ora * 60 + minuto;
  } catch {
    // Fuso sconosciuto: meglio una valutazione approssimata che un errore.
    return now.getHours() * 60 + now.getMinutes();
  }
}

/** "18:00" → 1080 minuti. Accetta anche liste per `between`. */
function toMinutes(value: RuleCondition['value']): number | number[] {
  const parse = (v: string | number): number => {
    if (typeof v === 'number') return v;
    const [h, m] = v.split(':');
    return Number(h) * 60 + Number(m ?? 0);
  };
  return Array.isArray(value) ? value.map(parse) : parse(value);
}

function toTimestamp(value: RuleCondition['value']): number | number[] {
  const parse = (v: string | number): number =>
    typeof v === 'number' ? v : startOfDay(new Date(v));
  return Array.isArray(value) ? value.map(parse) : parse(value);
}

function startOfDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}
