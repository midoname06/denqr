import { getCountries, getCountryCallingCode } from 'libphonenumber-js/min';

/**
 * Elenco paesi per i campi telefono delle pagine pubbliche (DenQr Form):
 * codice ISO, nome nella lingua del modulo e prefisso internazionale.
 * I nomi li produce `Intl.DisplayNames`, come nel resto del sito.
 */
export interface PaeseTelefono {
  cc: string;
  nome: string;
  prefisso: string;
}

export function paesiTelefono(lang = 'it'): PaeseTelefono[] {
  let nomi: Intl.DisplayNames | null = null;
  try {
    nomi = new Intl.DisplayNames([lang], { type: 'region' });
  } catch {
    nomi = null;
  }
  return getCountries()
    .map((cc) => ({ cc: cc as string, nome: nomi?.of(cc) ?? cc, prefisso: getCountryCallingCode(cc) }))
    .sort((a, b) => a.nome.localeCompare(b.nome, lang));
}
