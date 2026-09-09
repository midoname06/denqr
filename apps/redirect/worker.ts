import { Container, getContainer } from '@cloudflare/containers';

/** Vedi apps/api/worker.ts per le note complete su Cloudflare Containers. */
export class RedirectContainer extends Container {
  defaultPort = 4001;
  // Il redirect è il servizio più sensibile alla latenza: se il traffico lo
  // giustifica, valuta sleepAfter più lungo (o rimuoverlo) per evitare
  // cold-start sulla scansione di un QR stampato.
  sleepAfter = '10m';
}

interface Env {
  REDIRECT_CONTAINER: DurableObjectNamespace<RedirectContainer>;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const container = getContainer(env.REDIRECT_CONTAINER);
    return container.fetch(request);
  },
};
