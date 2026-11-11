import { beforeEach, describe, expect, it, vi } from 'vitest';

/* Ogni link a denqr.com in un'email porta alla pagina nella lingua del
   destinatario: logo, pulsante, footer (Centro assistenza, Privacy, Contatti),
   link della dashboard anche nella versione solo testo. */

let lingua = 'it';
vi.mock('@qrv/db', () => ({
  prisma: { user: { findUnique: async () => ({ locale: lingua }) } },
}));

const inviate: { html?: string; text?: string }[] = [];
vi.mock('../src/adapters/mail.js', () => ({
  mailer: { driver: 'log', send: async (m: { html?: string; text?: string }) => void inviate.push(m) },
}));

const { linkNellaLingua } = await import('../src/lib/lingua.js');
const { config } = await import('../src/config.js');
const { emails } = await import('../src/lib/emails.js');

const BASE = config.APP_URL.replace(/\/$/, '');

describe('linkNellaLingua', () => {
  it('sito con prefisso, dashboard con ?lingua, altri siti invariati', () => {
    expect(linkNellaLingua(`${BASE}/privacy`, 'en')).toBe(`${BASE}/en/privacy`);
    expect(linkNellaLingua(BASE, 'de')).toBe(`${BASE}/de`);
    expect(linkNellaLingua(`${BASE}/dashboard/fatturazione`, 'fr')).toBe(`${BASE}/dashboard/fatturazione?lingua=fr`);
    expect(linkNellaLingua(`${BASE}/es/prezzi`, 'es')).toBe(`${BASE}/es/prezzi`);
    expect(linkNellaLingua(`${BASE}/admin/monitoraggio`, 'pt')).toBe(`${BASE}/admin/monitoraggio`);
    expect(linkNellaLingua('https://www.instagram.com/denqr_official/', 'en')).toBe('https://www.instagram.com/denqr_official/');
    expect(linkNellaLingua(`${BASE}/prezzi`, 'it')).toBe(`${BASE}/prezzi`);
  });
});

/** Tutti i link a denqr.com (href e URL nel testo), escluse immagini e font. */
function linkSito(m: { html?: string; text?: string }): string[] {
  const testo = `${m.html ?? ''}\n${m.text ?? ''}`;
  const esc = BASE.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return [...testo.matchAll(new RegExp(`${esc}[^"'\\s<)]*`, 'g'))]
    .map((x) => x[0].replace(/[.,]$/, ''))
    .filter((u) => !/\/(email|fonts)\//.test(u));
}

function giusto(u: string, l: string): boolean {
  const resto = u.slice(BASE.length) || '/';
  if (/^\/(admin|api|oauth|invito|p\/|f\/)/.test(resto)) return true;
  if (resto.startsWith('/dashboard')) return new RegExp(`[?&]lingua=${l}(&|#|$)`).test(resto);
  if (l === 'it') return !/^\/(en|es|fr|de|pt)(\/|\?|$)/.test(resto);
  return resto === `/${l}` || resto.startsWith(`/${l}/`) || resto.startsWith(`/${l}?`);
}

describe('email nella lingua del destinatario', () => {
  beforeEach(() => void (inviate.length = 0));

  for (const l of ['it', 'en', 'es', 'fr', 'de', 'pt']) {
    it(`tutti i link in ${l}`, async () => {
      lingua = l;
      const a = 'cliente@example.com';
      const scadenza = new Date('2026-12-01');
      await emails.verifyEmail(a, 'Anna', 'tok');
      await emails.resetPassword(a, 'Anna', 'tok');
      await emails.welcome(a, 'Anna');
      await emails.paymentSucceeded(a, 'Pro', '9,99 €');
      await emails.paymentFailed(a, 'Pro');
      await emails.subscriptionExpired(a, 'Pro');
      await emails.freeAccountExpiring(a, { nome: 'Anna', giorni: 7, scadenza });
      await emails.dynamicQrExpiring(a, { nome: 'Anna', quanti: 2, scadenza });
      await emails.filesExpiring(a, { nome: 'Anna', quanti: 2, scadenza });
      await emails.couponPromo(a, { nome: 'Anna', codice: 'X', sconto: '20%', durata: '' });
      await emails.giftEndingSoon(a, { nome: 'Anna', piano: 'Pro', scadenza, giorni: 3 });
      await emails.planExpiring(a, { nome: 'Anna', piano: 'Pro', scadenza, giorni: 3 });
      await emails.giftEnded(a, { nome: 'Anna', piano: 'Pro' });
      await emails.nuoveRisposteModulo(a, { modulo: 'M', url: `${BASE}/dashboard/moduli/1`, totale: 1, risposte: [] });
      await emails.lostMessaggio(a, { oggetto: 'Chiavi', nome: null, haEmail: false, testo: 'ciao', smarrito: true, url: `${BASE}/dashboard/lost/1?scheda=messaggi` });
      await emails.scanSpike(a, { qrId: 'q1', nomeQr: 'Q', oggi: 50, media: 5 });
      await emails.weeklyReport(a, { nome: 'Anna', sezioni: [], dal: scadenza, al: scadenza });
      await emails.ticketCreato(a, 'Anna', 1, 'Aiuto');
      await emails.ticketRisposta(a, 'Anna', 1, 'Aiuto', 'Fatto', 't1');
      await emails.ideaPartecipante(a, { tipo: 'ricevuta', laboratorio: 'Lab', idea: 'Idea', lingua: l as never });
      await emails.codiceVoto(a, { codice: '123456', titolo: 'Voto', lingua: l as never });

      expect(inviate.length).toBeGreaterThan(15);
      const sbagliati = inviate.flatMap(linkSito).filter((u) => !giusto(u, l));
      expect(sbagliati).toEqual([]);
      /* Footer: Privacy e Contatti nella lingua. */
      const html = inviate[0]!.html!;
      expect(html).toContain(l === 'it' ? `${BASE}/privacy"` : `${BASE}/${l}/privacy"`);
      expect(html).toContain(l === 'it' ? `${BASE}/contatti"` : `${BASE}/${l}/contatti"`);
    });
  }
});
