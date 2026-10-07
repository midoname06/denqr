/**
 * Ripiego per la risoluzione dei nomi. A volte il resolver di sistema
 * (`getaddrinfo`) non trova `api.higgsfield.ai` o la sua CDN mentre il resto
 * di internet funziona: l'errore è ENOTFOUND. In quel caso si prova la
 * risoluzione DNS diretta di Node (`resolve4`), che di solito risponde.
 * Va importato per primo, prima di qualsiasi `fetch`.
 */
import dns from 'node:dns';

const lookupOriginale = dns.lookup.bind(dns);

dns.lookup = function lookup(hostname, options, callback) {
  const opzioni = typeof options === 'function' ? {} : (options ?? {});
  const cb = typeof options === 'function' ? options : callback;
  lookupOriginale(hostname, opzioni, (errore, indirizzo, famiglia) => {
    if (!errore || errore.code !== 'ENOTFOUND') return cb(errore, indirizzo, famiglia);
    dns.resolve4(hostname, (e, lista) => {
      if (e || !lista?.length) return cb(errore);
      if (opzioni.all) return cb(null, lista.map((address) => ({ address, family: 4 })));
      cb(null, lista[0], 4);
    });
  });
};
