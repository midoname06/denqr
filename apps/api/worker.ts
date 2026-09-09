import { Container, getContainer } from '@cloudflare/containers';

/**
 * Entry point per Cloudflare Containers: il Worker riceve la richiesta e la
 * inoltra al container Docker (apps/api/Dockerfile) tramite un Durable
 * Object che tiene viva l'istanza.
 *
 * ATTENZIONE: Cloudflare Containers è un prodotto relativamente nuovo — la
 * shape esatta di `Container`/`getContainer` può essere cambiata rispetto a
 * quando questo file è stato scritto. Prima del deploy, controlla:
 *   https://developers.cloudflare.com/containers/
 * Se qualcosa non combacia, il Dockerfile stesso (la parte pesante, testata
 * e funzionante) resta valido su qualunque altro host — Fly.io, Railway,
 * Render — senza modifiche.
 */
export class ApiContainer extends Container {
  defaultPort = 4000;
  // Spegne il container dopo inattività per risparmiare: con traffico basso
  // il primo scan/richiesta dopo la pausa avrà una latenza di cold-start.
  sleepAfter = '10m';
}

interface Env {
  API_CONTAINER: DurableObjectNamespace<ApiContainer>;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const container = getContainer(env.API_CONTAINER);
    return container.fetch(request);
  },
};
