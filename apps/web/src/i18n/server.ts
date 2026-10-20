import { LINGUA_BASE, sostituisci, type Lingua } from './lingue';

/** Dizionario di una lingua (vuoto per l'italiano: la chiave è già il testo). */
export async function caricaDizionario(lingua: Lingua): Promise<Record<string, string>> {
  if (lingua === LINGUA_BASE) return {};
  const mod = (await import(`./dizionari/${lingua}.json`)) as { default: Record<string, string> };
  return mod.default;
}

/** Traduzione lato server (titoli e descrizioni delle pagine). */
export async function traduttore(lingua: Lingua) {
  const d = await caricaDizionario(lingua);
  return (testo: string, variabili?: Record<string, string | number>) => sostituisci(d[testo] ?? testo, variabili);
}
