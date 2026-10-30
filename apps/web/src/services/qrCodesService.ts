import type { DenqrFormData } from '@qrv/core';
import type { QrDesign } from '@/types/qr';
import type { QrCodeRecord, QrStatus } from '@/types/qr';
import { DEFAULT_DESIGN } from '@/types/qr';
import { api, apiBlob } from '@/lib/api';

/**
 * qrCodesService — lista e azioni sui QR salvati, contro l'API reale.
 * Il registry dei tipi del server e quello del builder condividono quasi
 * tutti gli id; solo `url` (server) ↔ `website` (builder) differisce.
 */

const BACKEND_TO_FRONTEND_TYPE: Record<string, string> = { url: 'website' };

function toFrontendTypeId(typeId: string): string {
  return BACKEND_TO_FRONTEND_TYPE[typeId] ?? typeId;
}

export interface QrListQuery {
  search?: string;
  status?: QrStatus | 'all' | 'archived';
  typeId?: string | 'all';
  folderId?: string | 'all';
  sort?: 'recent' | 'scans' | 'name';
}

interface ApiQrListItem {
  id: string;
  name: string;
  type: string;
  mode: 'static' | 'dynamic';
  status: string;
  shortCode: string | null;
  shortUrl: string | null;
  pageSlug?: string | null;
  pageUrl?: string | null;
  payload: unknown;
  rules?: unknown[] | null;
  design: unknown;
  folder: { id: string; name: string; color: string } | null;
  scans: number;
  uniqueScans: number;
  hasPassword?: boolean;
  expiresAt?: string | null;
  planExpiresAt?: string | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Riassunto leggibile della destinazione, per la colonna "target" della tabella. */
function summarizeTarget(payload: unknown): string {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of ['url', 'to', 'phone', 'ssid', 'address', 'title', 'company', 'venue']) {
      const value = obj[key];
      if (typeof value === 'string' && value) return value;
    }
    if (typeof obj.firstName === 'string' || typeof obj.lastName === 'string') {
      return [obj.firstName, obj.lastName].filter(Boolean).join(' ');
    }
  }
  return '—';
}

function mapRecord(item: ApiQrListItem): QrCodeRecord {
  return {
    id: item.id,
    name: item.name,
    typeId: toFrontendTypeId(item.type),
    mode: item.mode,
    // Il tipo frontend non prevede "archived": la lista non lo restituisce mai di default.
    status: item.status as QrStatus,
    target: summarizeTarget(item.payload),
    shortUrl: item.shortUrl ?? '',
    pageSlug: item.pageSlug ?? null,
    pageUrl: item.pageUrl ?? null,
    scans: item.scans,
    uniqueScans: item.uniqueScans,
    folderId: item.folder?.id ?? null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    design: (item.design as QrDesign | undefined) ?? DEFAULT_DESIGN,
    backendType: item.type,
    payload: item.payload,
    rules: item.rules ?? null,
    shortCode: item.shortCode,
    hasPassword: item.hasPassword ?? false,
    expiresAt: item.expiresAt ?? null,
    planExpiresAt: item.planExpiresAt ?? null,
    archivedAt: item.archivedAt ?? null,
  };
}

/** Un singolo QR con payload completo (serve per modificare menu e pagine ospitate). */
export async function getQrCode(id: string): Promise<QrCodeRecord> {
  const res = await api<{ qr: ApiQrListItem }>(`/api/v1/qr/${id}`);
  return mapRecord(res.qr);
}

export async function listQrCodes(query: QrListQuery = {}): Promise<QrCodeRecord[]> {
  const res = await api<{ items: ApiQrListItem[] }>('/api/v1/qr', {
    query: {
      search: query.search,
      status: query.status ?? 'all',
      type: query.typeId && query.typeId !== 'all' ? toBackendTypeId(query.typeId) : undefined,
      folderId: query.folderId && query.folderId !== 'all' ? query.folderId : undefined,
      mode: 'all',
      sort: query.sort ?? 'recent',
      perPage: 100,
    },
  });
  return res.items.map(mapRecord);
}

const FRONTEND_TO_BACKEND_TYPE: Record<string, string> = { website: 'url' };

function toBackendTypeId(typeId: string): string {
  return FRONTEND_TO_BACKEND_TYPE[typeId] ?? typeId;
}

export async function updateQrStatus(
  id: string,
  status: QrStatus,
): Promise<{ id: string; status: QrStatus }> {
  // L'API accetta solo active/paused da questa rotta: "expired" è calcolato
  // dal server in base a data/limite di scansioni, non impostabile a mano.
  await api(`/api/v1/qr/${id}`, {
    method: 'PATCH',
    body: { status: status === 'expired' ? 'active' : status },
  });
  return { id, status };
}

/** Rinomina un QR salvato (solo il nome: destinazione e design restano). */
export async function renameQrCode(id: string, name: string): Promise<{ id: string; name: string }> {
  await api(`/api/v1/qr/${id}`, { method: 'PATCH', body: { name } });
  return { id, name };
}

/** Sposta nel cestino: chi scansiona vede "non trovato", ma il codice si può ripristinare. */
export async function archiveQrCode(id: string): Promise<{ id: string }> {
  await api(`/api/v1/qr/${id}/archive`, { method: 'POST' });
  return { id };
}

/** Riporta un QR dal cestino: stesso shortCode, le stampe tornano a funzionare. */
export async function restoreQrCode(id: string): Promise<{ id: string }> {
  await api(`/api/v1/qr/${id}/restore`, { method: 'POST' });
  return { id };
}

/**
 * Cambia la destinazione di un QR dinamico (il codice stampato resta uguale).
 * Le `rules` vanno sempre ripassate: la nuova destinazione sostituisce la
 * vecchia per intero, quindi ometterle cancella le regole Smart URL.
 */
export async function changeQrDestination(id: string, payload: unknown, rules?: unknown[] | null): Promise<QrCodeRecord> {
  const res = await api<{ qr: ApiQrListItem }>(`/api/v1/qr/${id}/destination`, {
    method: 'POST',
    body: { payload, rules: rules && rules.length > 0 ? rules : undefined },
  });
  return mapRecord(res.qr);
}

/** Scadenza e password: `null` toglie l'impostazione. */
export async function updateQrSettings(
  id: string,
  settings: { expiresAt?: string | null; password?: string | null },
): Promise<QrCodeRecord> {
  const res = await api<{ qr: ApiQrListItem }>(`/api/v1/qr/${id}`, {
    method: 'PATCH',
    body: settings,
  });
  return mapRecord(res.qr);
}

export async function deleteQrCode(id: string): Promise<{ id: string }> {
  await api(`/api/v1/qr/${id}`, { method: 'DELETE' });
  return { id };
}

export async function duplicateQrCode(id: string): Promise<QrCodeRecord> {
  const res = await api<{ qr: ApiQrListItem }>(`/api/v1/qr/${id}/duplicate`, {
    method: 'POST',
  });
  return mapRecord(res.qr);
}

/* ------------------------------------------- DenQr Page: denqr.com/p/<nome> -- */

export interface DisponibilitaSlug {
  slug: string;
  available: boolean;
  reason: string | null;
}

/** Il nome di pagina è libero? `qrId` esclude la pagina che lo usa già. */
export async function controllaSlugPagina(slug: string, qrId?: string): Promise<DisponibilitaSlug> {
  return api<DisponibilitaSlug>('/api/v1/qr/page-slug/available', { query: { slug, ...(qrId ? { qrId } : {}) } });
}

/** Imposta (o toglie, con `null`) il nome di pagina di una DenQr Page. */
export async function impostaSlugPagina(id: string, slug: string | null): Promise<QrCodeRecord> {
  const res = await api<{ qr: ApiQrListItem }>(`/api/v1/qr/${id}/page-slug`, { method: 'PUT', body: { slug } });
  return mapRecord(res.qr);
}

export interface StatistichePagina {
  days: number;
  totals: { views: number; viewsFromLink: number; viewsFromQr: number; scans: number; clicks: number; ctr: number };
  links: { id: string | null; label: string; kind: string | null; clicks: number }[];
  devices: { device: string; count: number }[];
  countries: { country: string | null; name: string; count: number }[];
  series: { day: string; views: number; scans: number; clicks: number }[];
}

/** Visite, scansioni, click e CTR di una DenQr Page negli ultimi `days` giorni. */
export async function statistichePagina(id: string, days = 30): Promise<StatistichePagina> {
  return api<StatistichePagina>(`/api/v1/qr/${id}/page-stats`, { query: { days } });
}

/* ------------------------------------------------------------ DenQr Form -- */

export interface RispostaModulo {
  id: string;
  createdAt: string;
  answers: { id: string; label: string; kind: string; value: string | string[] | number }[];
  source: string | null;
  countryName: string | null;
  deviceType: string | null;
  readAt: string | null;
  score?: number | null;
  scoreMax?: number | null;
}

export interface PaginaRisposte {
  totale: number;
  nonLette: number;
  ultimi7: number;
  page: number;
  limit: number;
  risposte: RispostaModulo[];
}

/** Risposte di un DenQr Form, dalla più recente. */
export async function risposteModulo(id: string, page = 1, limit = 25): Promise<PaginaRisposte> {
  return api<PaginaRisposte>(`/api/v1/qr/${id}/form-responses`, { query: { page, limit } });
}

/** Segna come lette alcune risposte, o tutte. */
export async function segnaRisposteLette(id: string, scelta: { ids?: string[]; tutte?: boolean }): Promise<{ aggiornate: number }> {
  return api<{ aggiornate: number }>(`/api/v1/qr/${id}/form-responses/read`, { method: 'POST', body: scelta });
}

export async function eliminaRispostaModulo(id: string, rispostaId: string): Promise<void> {
  await api(`/api/v1/qr/${id}/form-responses/${rispostaId}`, { method: 'DELETE' });
}

/** CSV di tutte le risposte (separatore `;`, si apre in Excel). */
export async function scaricaRisposteCsv(id: string): Promise<{ blob: Blob; fileName: string | null }> {
  return apiBlob(`/api/v1/qr/${id}/form-responses.csv`);
}

export interface RiepilogoModulo {
  qrId: string;
  totale: number;
  nonLette: number;
  ultima: string | null;
}

/** Risposte totali e da leggere per ogni DenQr Form dell'organizzazione. */
export async function riepilogoModuli(): Promise<RiepilogoModulo[]> {
  const r = await api<{ moduli: RiepilogoModulo[] }>('/api/v1/qr/forms/summary');
  return r.moduli;
}

/** Sposta un QR in una cartella (`null` = fuori da ogni cartella). */
export async function spostaQrInCartella(id: string, folderId: string | null): Promise<void> {
  await api(`/api/v1/qr/${id}`, { method: 'PATCH', body: { folderId } });
}

/** DenQr Form: la creazione con l'AI è attiva su questo server? */
export async function aiModuloDisponibile(): Promise<boolean> {
  const r = await api<{ disponibile: boolean }>('/api/v1/qr/forms/ai');
  return r.disponibile;
}

/** DenQr Form: un modulo (o un quiz) pensato dall'AI da una descrizione. */
export async function generaModuloAi(descrizione: string): Promise<Partial<DenqrFormData>> {
  const r = await api<{ modulo: Partial<DenqrFormData> }>('/api/v1/qr/forms/ai', { method: 'POST', body: { descrizione } });
  return r.modulo;
}

/* ---------------------------------------------------------- DenQr IdeaLab -- */

export type StatoIdea = 'nuova' | 'approvata' | 'rifiutata';

export type TipoEmailIdea = 'ricevuta' | 'approvata' | 'rifiutata';

export interface Idea {
  id: string;
  createdAt: string;
  name: string | null;
  /** Email e telefono: null anche per chi ha l'accesso in sola lettura. */
  email: string | null;
  phone: string | null;
  category: string | null;
  anonymous: boolean;
  wantsUpdates: boolean;
  title: string;
  description: string;
  status: StatoIdea;
  /** In "Idee della community" (solo se approvata). */
  published: boolean;
  votesCount: number;
  emails: { kind: TipoEmailIdea; status: 'in_coda' | 'invio' | 'inviata' | 'errore'; sentAt: string | null }[];
}

export interface RiepilogoLaboratorio {
  qrId: string;
  totale: number;
  nuove: number;
}

/** Idee totali e nuove per ogni laboratorio dell'organizzazione. */
export async function riepilogoLaboratori(): Promise<RiepilogoLaboratorio[]> {
  const r = await api<{ laboratori: RiepilogoLaboratorio[] }>('/api/v1/qr/idealab/summary');
  return r.laboratori;
}

/** Le idee di un laboratorio, dalla più recente, con quante ce ne sono per stato. */
export async function ideeLaboratorio(id: string): Promise<{ idee: Idea[]; conti: Record<StatoIdea, number> }> {
  return api(`/api/v1/qr/${id}/ideas`);
}

/** Cambia lo stato; risponde se l'idea ora è in "Idee della community". */
export async function cambiaStatoIdea(id: string, ideaId: string, status: StatoIdea): Promise<{ published: boolean }> {
  return api<{ published: boolean }>(`/api/v1/qr/${id}/ideas/${ideaId}`, { method: 'PATCH', body: { status } });
}

/** DenQr IdeaLab: cosa consente il piano e quanto se n'è usato questo mese. */
export interface PianoIdeaLab {
  piano: { codice: string; nome: string };
  spazi: { usati: number; limite: number | null };
  idee: { usati: number; limite: number | null };
  email: { usati: number; limite: number | null };
  categorie: number | null;
  voti: boolean;
  csv: boolean;
  senzaMarchio: boolean;
  /** Spazi archiviati dopo un passaggio a un piano inferiore (nel Cestino, non si eliminano da soli). */
  archiviatiPerPiano: number;
}

export async function pianoIdeaLab(): Promise<PianoIdeaLab> {
  return api<PianoIdeaLab>('/api/v1/qr/idealab/plan');
}

/** CSV delle idee di un laboratorio (separatore `;`, si apre in Excel). Solo sui piani che lo includono. */
export async function scaricaIdeeCsv(id: string): Promise<{ blob: Blob; fileName: string | null }> {
  return apiBlob(`/api/v1/qr/${id}/ideas/export`);
}

export async function pubblicaIdea(id: string, ideaId: string, published: boolean): Promise<void> {
  await api(`/api/v1/qr/${id}/ideas/${ideaId}/published`, { method: 'PATCH', body: { published } });
}

export async function eliminaIdea(id: string, ideaId: string): Promise<void> {
  await api(`/api/v1/qr/${id}/ideas/${ideaId}`, { method: 'DELETE' });
}

/* ------------------------------------------------------------ DenQr Quiz -- */

/** Cosa consente il piano ai quiz e quanto se n'è usato questo mese. */
export interface PianoQuiz {
  piano: { codice: string; nome: string };
  quiz: { usati: number; limite: number | null };
  partecipazioni: { usati: number; limite: number | null };
  /** Domande per quiz; `null` = illimitate. */
  domande: number | null;
  statisticheComplete: boolean;
  senzaMarchio: boolean;
  archiviatiPerPiano: number;
}

export async function pianoQuiz(): Promise<PianoQuiz> {
  return api<PianoQuiz>('/api/v1/qr/quiz/plan');
}

export interface RiepilogoQuiz {
  qrId: string;
  partecipanti: number;
  completati: number;
}

export async function riepilogoQuiz(): Promise<RiepilogoQuiz[]> {
  const r = await api<{ quiz: RiepilogoQuiz[] }>('/api/v1/qr/quiz/summary');
  return r.quiz;
}

export interface RisultatiQuiz {
  partecipanti: number;
  completati: number;
  mediaPunti: number;
  mediaPercentuale: number;
  /** Secondi in media per concludere (assente con un'API di prima). */
  tempoMedio?: number;
  /** Partecipanti per fascia di punteggio: <50%, 50-79%, 80-99%, 100%. */
  fasce?: { bassa: number; media: number; alta: number; piena: number };
  /** Classifica e risposte per domanda: solo sui piani con le statistiche complete. */
  completi: boolean;
  classifica?: { pos: number; nome: string | null; punti: number; totale: number; durata: number; quando: string }[];
  domande?: { id: string; testo: string; opzioni: { testo: string; scelte: number; giusta: boolean }[]; giuste: number; sbagliate: number }[];
}

export async function risultatiQuiz(id: string): Promise<RisultatiQuiz> {
  return api<RisultatiQuiz>(`/api/v1/qr/${id}/quiz/results`);
}

/* ------------------------------------------------------------ DenQr Lost -- */

/** Cosa consente il piano agli oggetti DenQr Lost e quante email sono partite questo mese. */
export interface PianoLost {
  piano: { codice: string; nome: string };
  oggetti: { usati: number; limite: number | null };
  email: { usati: number; limite: number | null };
  senzaMarchio: boolean;
  /** Oggetti archiviati in automatico dopo un passaggio a un piano inferiore. */
  archiviatiPerPiano: number;
}

export async function pianoLost(): Promise<PianoLost> {
  return api<PianoLost>('/api/v1/qr/lost/plan');
}

export interface RiepilogoLost {
  qrId: string;
  messaggi: number;
  nonLetti: number;
  ultimo: string | null;
}

export async function riepilogoLost(): Promise<RiepilogoLost[]> {
  const r = await api<{ oggetti: RiepilogoLost[] }>('/api/v1/qr/lost/summary');
  return r.oggetti;
}

export interface MessaggioLost {
  id: string;
  quando: string;
  nome: string | null;
  /** Solo per chi gestisce l'oggetto (membri e oltre). */
  email: string | null;
  haEmail: boolean;
  testo: string;
  letto: boolean;
  /** Email al proprietario: in_coda, invio, inviata, limite, spenta, errore. */
  notifica: string;
  risposte: { testo: string; at: string }[];
}

export async function messaggiLost(id: string): Promise<MessaggioLost[]> {
  const r = await api<{ messaggi: MessaggioLost[] }>(`/api/v1/qr/${id}/lost/messages`);
  return r.messaggi;
}

export async function segnaLettiLost(id: string): Promise<void> {
  await api(`/api/v1/qr/${id}/lost/messages/read`, { method: 'POST', body: {} });
}

export async function rispondiLost(id: string, messaggio: string, testo: string): Promise<{ testo: string; at: string }[]> {
  const r = await api<{ risposte: { testo: string; at: string }[] }>(`/api/v1/qr/${id}/lost/messages/${messaggio}/reply`, { method: 'POST', body: { testo } });
  return r.risposte;
}

export async function eliminaMessaggioLost(id: string, messaggio: string): Promise<void> {
  await api(`/api/v1/qr/${id}/lost/messages/${messaggio}`, { method: 'DELETE' });
}

/* ------------------------------------------------------------ DenQr Vote -- */

/** Cosa consente il piano alle votazioni e quanti voti sono arrivati questo mese. */
export interface PianoVote {
  piano: { codice: string; nome: string };
  /** Votazioni attive (in corso). */
  votazioni: { usati: number; limite: number | null };
  voti: { usati: number; limite: number | null };
  /** Risposte per votazione. */
  opzioni: number;
  schermoIntero: boolean;
  csv: boolean;
  senzaMarchio: boolean;
}

export async function pianoVote(): Promise<PianoVote> {
  return api<PianoVote>('/api/v1/qr/vote/plan');
}

export interface RiepilogoVote {
  qrId: string;
  voti: number;
  ultimo: string | null;
}

export async function riepilogoVote(): Promise<RiepilogoVote[]> {
  const r = await api<{ votazioni: RiepilogoVote[] }>('/api/v1/qr/vote/summary');
  return r.votazioni;
}

export interface RisultatiVote {
  totale: number;
  opzioni: { id: string; testo: string; voti: number; percentuale: number }[];
  inTesta: string[];
  stato: 'bozza' | 'attiva' | 'pausa' | 'chiusa';
  ultimoVoto: string | null;
  ultimiCinqueMinuti: number;
  verificati: number;
}

export async function risultatiVote(id: string): Promise<RisultatiVote> {
  return api<RisultatiVote>(`/api/v1/qr/${id}/vote/results`);
}

export async function scaricaVotiCsv(id: string): Promise<{ blob: Blob; fileName: string | null }> {
  return apiBlob(`/api/v1/qr/${id}/vote/export.csv`);
}
