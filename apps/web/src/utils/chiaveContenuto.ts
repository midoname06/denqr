/**
 * Impronta breve di un testo (hash FNV-1a), da usare come `key` degli iframe
 * di anteprima: a ogni contenuto nuovo React ricrea l'iframe invece di
 * cambiarne `srcdoc`. Chrome a volte ignora un `srcdoc` cambiato mentre
 * l'iframe sta ancora caricando il precedente, e l'anteprima restava ferma
 * (o bianca) finché non si ricaricava la pagina.
 */
export function chiaveContenuto(testo: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
