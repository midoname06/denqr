import { beforeEach, describe, expect, it, vi } from 'vitest';

const chiamate: { metodo: string; percorso: string; corpo: Record<string, unknown> }[] = [];
let rispostaContatti: (corpo: Record<string, unknown>) => Response = () => new Response('{}');

vi.mock('../src/config.js', () => ({ config: { RESEND_API_KEY: 're_test' } }));
vi.mock('../src/lib/lingua.js', () => ({ linguaDi: vi.fn(async () => 'pt') }));
/** Email che hanno dato il consenso alle email promozionali. */
const consensi = new Set<string>();
vi.mock('@qrv/db', () => ({
  prisma: {
    newsletterSubscriber: {
      upsert: vi.fn(async ({ create }: { create: { email: string } }) => {
        consensi.add(create.email);
        return { email: create.email, unsubscribedAt: null };
      }),
      findUnique: vi.fn(async ({ where }: { where: { email: string } }) =>
        consensi.has(where.email) ? { unsubscribedAt: null } : null),
    },
  },
}));

vi.stubGlobal('fetch', vi.fn(async (url: string, init: { method: string; body?: string }) => {
  const percorso = url.replace('https://api.resend.com', '');
  const corpo = init.body ? JSON.parse(init.body) : {};
  chiamate.push({ metodo: init.method, percorso, corpo });
  return percorso === '/contacts' ? rispostaContatti(corpo) : new Response('{}');
}));

const { sincronizzaContatto, inviaEvento } = await import('../src/adapters/audience.js');
const { iscriviNewsletterSenzaBloccare } = await import('../src/lib/newsletter.js');

const proprietaMancanti = (corpo: Record<string, unknown>) =>
  corpo.properties
    ? new Response('{"name":"validation_error","message":"One or more properties do not exist","statusCode":422}', { status: 422 })
    : new Response('{}');

beforeEach(() => {
  chiamate.length = 0;
  consensi.clear();
  rispostaContatti = () => new Response('{}');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('contatti su Resend', () => {
  it('se mancano le proprietà su Resend salva comunque nome e cognome', async () => {
    rispostaContatti = proprietaMancanti;
    consensi.add('a@example.com');
    await sincronizzaContatto({ email: 'a@example.com', nome: 'Jonas Folsa', proprieta: { piano: 'free' } });
    expect(chiamate.map((c) => c.corpo)).toEqual([
      { email: 'a@example.com', first_name: 'Jonas', last_name: 'Folsa', properties: { piano: 'free' } },
      { email: 'a@example.com', first_name: 'Jonas', last_name: 'Folsa' },
    ]);
  });

  it('gli altri errori non vengono nascosti', async () => {
    rispostaContatti = () => new Response('{"message":"invalid email"}', { status: 422 });
    consensi.add('x');
    await expect(sincronizzaContatto({ email: 'x', proprieta: { piano: 'free' } })).rejects.toThrow('Resend 422');
    expect(chiamate).toHaveLength(1);
  });

  it('alla registrazione l’evento parte dopo che il contatto ha il nome', async () => {
    rispostaContatti = proprietaMancanti;
    await new Promise<void>((fatto) => {
      iscriviNewsletterSenzaBloccare(
        { email: 'b@example.com', nome: 'Mariana', source: 'registrazione', proprieta: { piano: 'free' } },
        async () => {
          await inviaEvento({ evento: 'user.registered', email: 'b@example.com', payload: { nome: 'Mariana' } });
          fatto();
        },
      );
    });
    expect(chiamate.map((c) => c.percorso)).toEqual(['/contacts', '/contacts', '/events/send']);
    expect(chiamate[2]!.corpo).toMatchObject({ event: 'user.registered', payload: { nome: 'Mariana', lingua: 'pt' } });
  });

  it('senza consenso alla newsletter niente eventi né contatti su Resend', async () => {
    await inviaEvento({ evento: 'qr.primo_statico', email: 'c@example.com' });
    await sincronizzaContatto({ email: 'c@example.com', proprieta: { piano: 'pro' } });
    expect(chiamate).toEqual([]);
  });

  it('la scelta esplicita (disiscritto) arriva sempre a Resend', async () => {
    await sincronizzaContatto({ email: 'd@example.com', disiscritto: true });
    expect(chiamate.map((c) => c.corpo)).toEqual([{ email: 'd@example.com', unsubscribed: true }]);
  });
});
