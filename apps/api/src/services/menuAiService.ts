import { z } from 'zod';
import { AppError, ErrorCode, MENU_TAGS } from '@qrv/core';
import { config } from '../config.js';

/**
 * Le due funzioni "intelligenti" del menu digitale, entrambe su Claude:
 * leggere un menu fotografato (o in PDF) e tradurre sezioni e piatti.
 *
 * Si parla direttamente con l'API Messages (fetch, nessun SDK): due
 * chiamate in tutto, non vale una dipendenza. La risposta è chiesta come
 * JSON puro e comunque ripulita e validata con Zod prima di fidarsi.
 */

export function aiDisponibile(): boolean {
  return Boolean(config.ANTHROPIC_API_KEY);
}

const piattoLetto = z.object({
  name: z.string().trim().min(1).max(120),
  price: z.string().trim().max(24).optional().default(''),
  description: z.string().trim().max(240).optional().default(''),
  tags: z.array(z.string()).optional().default([]),
});

const menuLetto = z.object({
  venue: z.string().trim().max(120).optional().default(''),
  description: z.string().trim().max(300).optional().default(''),
  currency: z.string().trim().max(8).optional().default(''),
  sections: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        note: z.string().trim().max(160).optional().default(''),
        items: z.array(piattoLetto).max(150),
      }),
    )
    .max(40),
});

export type MenuLetto = z.infer<typeof menuLetto>;

const ISTRUZIONI_LETTURA = `Sei un assistente che trascrive menu di ristoranti, bar e pizzerie. Ricevi la foto o il PDF di un menu e restituisci SOLO un oggetto JSON (nessun testo prima o dopo, nessun blocco di codice) con questa forma:
{"venue":"nome del locale se visibile, altrimenti \\"\\"","description":"sottotitolo o slogan se visibile, altrimenti \\"\\"","currency":"codice ISO della valuta se deducibile (EUR, USD, GBP, CHF, MAD…), altrimenti \\"\\"","sections":[{"name":"nome sezione","note":"nota della sezione (es. coperto, allergeni) o \\"\\"","items":[{"name":"nome piatto","price":"prezzo come numero con la virgola o il punto, senza simbolo di valuta (es. 9.50); vuoto se assente","description":"ingredienti o descrizione così come scritti, o \\"\\"","tags":[]}]}]}
Regole: mantieni la lingua originale del menu; rispetta l'ordine delle sezioni e dei piatti; non inventare piatti né prezzi; se un piatto ha più prezzi (es. piccola/grande) usa il primo e metti gli altri nella descrizione; "tags" può contenere solo questi valori quando il menu li segnala esplicitamente: ${MENU_TAGS.join(', ')}; se una sezione non ha nome usa "Menu".`;

/** Legge un menu da un'immagine (jpg/png/webp) o da un PDF. */
export async function leggiMenu(file: { buffer: Buffer; mimeType: string }): Promise<MenuLetto> {
  const base64 = file.buffer.toString('base64');
  const allegato =
    file.mimeType === 'application/pdf'
      ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } }
      : { type: 'image', source: { type: 'base64', media_type: file.mimeType, data: base64 } };

  const testo = await chiediClaude({
    system: ISTRUZIONI_LETTURA,
    content: [allegato, { type: 'text', text: 'Trascrivi questo menu nel JSON richiesto.' }],
    maxTokens: 8000,
  });

  const letto = menuLetto.safeParse(estraiJson(testo));
  if (!letto.success || letto.data.sections.length === 0) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Non sono riuscito a leggere un menu da questo file: prova con una foto più nitida o un PDF.');
  }
  /* Solo le etichette che conosciamo: il modello a volte ne inventa. */
  const ammesse = new Set<string>(MENU_TAGS);
  for (const s of letto.data.sections) for (const it of s.items) it.tags = it.tags.filter((t) => ammesse.has(t)).slice(0, 4);
  return letto.data;
}

/* ------------------------------------------------------------ traduzione -- */

export const LINGUE_MENU: Record<string, string> = {
  it: 'Italiano',
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  nl: 'Nederlands',
  ru: 'Русский',
  ar: 'العربية',
  zh: '中文',
  ja: '日本語',
};

const testiDaTradurre = z.object({
  description: z.string().max(300).optional().default(''),
  heroTitle: z.string().max(60).optional().default(''),
  heroSubtitle: z.string().max(80).optional().default(''),
  sections: z.record(z.object({ name: z.string().max(80), note: z.string().max(160).optional().default('') })),
  items: z.record(z.object({ name: z.string().max(120), description: z.string().max(240).optional().default('') })),
});
export type TestiMenu = z.infer<typeof testiDaTradurre>;

const traduzione = z.object({
  description: z.string().max(300).optional().default(''),
  heroTitle: z.string().max(60).optional().default(''),
  heroSubtitle: z.string().max(80).optional().default(''),
  sections: z.record(z.object({ name: z.string().max(80).optional().default(''), note: z.string().max(160).optional().default('') })).optional().default({}),
  items: z.record(z.object({ name: z.string().max(120).optional().default(''), description: z.string().max(240).optional().default('') })).optional().default({}),
});
export type TraduzioneMenu = z.infer<typeof traduzione>;

/**
 * Traduce i testi del menu nelle lingue chieste. Le chiavi (id di sezioni e
 * piatti) tornano identiche: è così che il renderer sa cosa sostituire.
 */
export async function traduciMenu(testi: unknown, lingue: string[]): Promise<Record<string, TraduzioneMenu>> {
  const input = testiDaTradurre.parse(testi);
  const risultato: Record<string, TraduzioneMenu> = {};

  /* Una chiamata per lingua: risposte più corte e più affidabili, e un
     errore su una lingua non butta via le altre. */
  await Promise.all(
    lingue.map(async (lingua) => {
      const nome = LINGUE_MENU[lingua] ?? lingua;
      const testo = await chiediClaude({
        system: `Traduci i testi di un menu di ristorante in ${nome} (codice "${lingua}"). Ricevi un JSON con "description", "heroTitle" e "heroSubtitle" (titolo e riga sotto il titolo della copertina), più "sections" e "items" indicizzati per id. Rispondi SOLO con un JSON della stessa identica forma e con le stesse chiavi, con i testi tradotti. I nomi propri di piatti tradizionali (es. "Tiramisù", "Paella", "Tajine") restano com'erano. Non aggiungere testo dove non c'era: le stringhe vuote restano vuote. Nessun testo fuori dal JSON.`,
        content: [{ type: 'text', text: JSON.stringify(input) }],
        maxTokens: 8000,
      });
      const parsed = traduzione.safeParse(estraiJson(testo));
      if (parsed.success) risultato[lingua] = parsed.data;
    }),
  );

  if (Object.keys(risultato).length === 0) {
    throw new AppError(ErrorCode.INTERNAL, 'Traduzione non riuscita, riprova tra poco.');
  }
  return risultato;
}

/* ---------------------------------------------------------------- Claude -- */

export async function chiediClaude(input: { system: string; content: unknown[]; maxTokens: number }): Promise<string> {
  if (!config.ANTHROPIC_API_KEY) {
    throw new AppError(ErrorCode.FEATURE_NOT_AVAILABLE, 'Le funzioni AI del menu non sono attive su questo server.');
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': config.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.AI_MODEL,
      max_tokens: input.maxTokens,
      system: input.system,
      messages: [{ role: 'user', content: input.content }],
    }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!res.ok) {
    const dettaglio = await res.text().catch(() => '');
    console.error('[menu-ai] risposta', res.status, dettaglio.slice(0, 300));
    throw new AppError(
      res.status === 429 ? ErrorCode.RATE_LIMITED : ErrorCode.INTERNAL,
      res.status === 429 ? 'Troppe richieste in questo momento, riprova tra un minuto.' : 'Il servizio AI non ha risposto, riprova tra poco.',
    );
  }
  const json = (await res.json()) as { content?: { type: string; text?: string }[] };
  return (json.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
}

/** Il modello a volte incornicia il JSON in ```json …```: si prende il primo oggetto. */
export function estraiJson(testo: string): unknown {
  const pulito = testo.replace(/```(?:json)?/gi, '').trim();
  const inizio = pulito.indexOf('{');
  const fine = pulito.lastIndexOf('}');
  if (inizio < 0 || fine < inizio) return null;
  try {
    return JSON.parse(pulito.slice(inizio, fine + 1));
  } catch {
    return null;
  }
}
