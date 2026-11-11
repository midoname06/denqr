import { config } from '../config.js';
import { mailer, type MailMessage } from '../adapters/mail.js';
import { LOCALE_DATE, linguaDi, linkNellaLingua, urlSito, type Lingua } from './lingua.js';
import { traduttoreEmail, type Tr } from './emailTesti.js';

/**
 * Template delle email transazionali. HTML volutamente semplice e inline:
 * i client di posta non gestiscono bene CSS esterno.
 */

/* Stile del sito (design system Wise) impaginato alla Zapier: fondo bianco,
   logo in alto a sinistra, colonna da 600px, titolo
   Archivo 900 compresso, pulsante lime, footer grigio sotto una riga. Uguale
   ai template lifecycle su Resend (scripts/email-templates/build.py). */
const BRAND = {
  ink: '#0E0F0C',
  inkDeep: '#163300',
  body: '#454745',
  muted: '#6B6E69',
  sage: '#E8EBE6',
  lime: '#9FE870',
  limePale: '#E2F6D5',
  line: '#EBECE8',
};
/* Gmail non carica i font web: senza un ripiego stretto il titolo maiuscolo
   in Arial nero diventa enorme. Avenir Next Condensed (iPhone, Mac), Arial
   Narrow (Windows, Mac), Roboto Condensed (Android) tengono la stessa misura. */
const DISPLAY = "'Archivo','Avenir Next Condensed','Arial Narrow','Roboto Condensed','sans-serif-condensed','Helvetica Neue',Arial,sans-serif";
const TEXT = "'Inter','Helvetica Neue',Helvetica,Arial,sans-serif";

/** Asset grafici serviti dal sito (apps/web/public/email). */
const ASSET = (name: string) => `${config.APP_URL}/email/${name}`;

interface LayoutOptions {
  title: string;
  /** HTML del corpo (paragrafi già formattati). */
  body: string;
  cta?: { label: string; url: string };
  /** Nome file dell'illustrazione da mostrare sopra il titolo, es. 'hero-benvenuto.png'. */
  hero?: string;
  /** Lingua del destinatario: testi fissi del layout, footer e `<html lang>`. */
  lingua?: Lingua;
  /** Perché arriva questa email, al posto della frase sull'account DenQr (destinatari senza account). */
  nota?: string;
}

/**
 * Social da mostrare nel footer. Per aggiungerne uno: un PNG tondo 72x72
 * (cerchio bianco con l'icona scura) in apps/web/public/email/, poi qui
 * `{ nome: 'Instagram', url: 'https://instagram.com/…', icona: 'social-instagram.png' }`.
 * Vuoto = la riga delle icone non compare.
 */
const SOCIAL: { nome: string; url: string; icona: string }[] = [
  { nome: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61595676565463', icona: 'social-facebook.png' },
  { nome: 'Instagram', url: 'https://www.instagram.com/denqr_official/', icona: 'social-instagram.png' },
  { nome: 'LinkedIn', url: 'https://www.linkedin.com/company/denqr/', icona: 'social-linkedin.png' },
  { nome: 'YouTube', url: 'https://www.youtube.com/@denqr_official', icona: 'social-youtube.png' },
  { nome: 'X', url: 'https://x.com/denqr_official', icona: 'social-x.png' },
];

/**
 * Footer delle email: fascia verde scuro a tutta larghezza (logo, domanda,
 * copyright, social) e sotto, su bianco, la nota legale con i link. Sta in
 * due parti perché i link nella parte scura non sempre mantengono il colore
 * nei client; la parte legale, su fondo chiaro, è sicura ovunque.
 */
function footer(t: Tr, l: Lingua, nota?: string): string {
  const anno = new Date().getFullYear();
  const social = SOCIAL.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" align="right"><tr>${SOCIAL.map(
        (x) =>
          `<td style="padding-left:12px"><a href="${x.url}" style="text-decoration:none"><img src="${ASSET(x.icona)}" width="36" height="36" alt="${x.nome}" style="display:block;border:0"></a></td>`,
      ).join('')}</tr></table>`
    : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${BRAND.inkDeep}" style="background:${BRAND.inkDeep}">
    <tr><td align="center" style="padding:44px 20px 40px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
        <tr>
          <td valign="middle"><a href="${urlSito('/', l)}" style="text-decoration:none"><img src="${ASSET('logo-footer.png')}" width="135" height="40" alt="DenQr" style="display:block;border:0"></a></td>
          <td valign="middle" align="right" style="font-family:${TEXT};font-size:15px;line-height:22px;font-weight:600;color:#ffffff">${t('Hai una domanda?')}<br><a href="mailto:supporto@denqr.com" style="color:${BRAND.lime};text-decoration:underline">${t('Scrivici')}</a></td>
        </tr>
        <tr>
          <td valign="bottom" style="padding-top:36px;font-family:${TEXT};font-size:13px;line-height:21px;color:#C9D1C2">&copy; ${anno} DenQr.<br>${t('QR Code che puoi modificare, anche dopo la stampa.')}</td>
          <td valign="bottom" align="right" style="padding-top:36px">${social}</td>
        </tr>
      </table>
    </td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff">
    <tr><td align="center" style="padding:26px 20px 36px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
        <tr><td style="font-family:${TEXT};font-size:12px;line-height:19px;color:${BRAND.muted}">
          ${nota ?? t('Hai ricevuto questa email perché esiste un account DenQr collegato a questo indirizzo.')}
          <br><a href="${urlSito('/risorse', l)}" style="color:${BRAND.ink};text-decoration:underline">${t('Centro assistenza')}</a> &nbsp;&middot;&nbsp; <a href="${urlSito('/privacy', l)}" style="color:${BRAND.ink};text-decoration:underline">Privacy</a> &nbsp;&middot;&nbsp; <a href="${urlSito('/contatti', l)}" style="color:${BRAND.ink};text-decoration:underline">${t('Contatti')}</a>
        </td></tr>
      </table>
    </td></tr>
  </table>`;
}

function layout({ title, body, cta: ctaOriginale, hero, lingua = 'it', nota }: LayoutOptions): string {
  const t = traduttoreEmail(lingua);
  const cta = ctaOriginale && { ...ctaOriginale, url: linkNellaLingua(ctaOriginale.url, lingua) };
  return `<!doctype html><html lang="${lingua}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<style>@media only screen and (max-width:480px){.titolo{font-size:30px !important;line-height:29px !important}}</style>
<style>@font-face{font-family:'Archivo';font-weight:100 900;font-stretch:62% 125%;src:url(https://denqr.com/fonts/archivo-latin.woff2) format('woff2')}@font-face{font-family:'Inter';font-weight:100 900;src:url(https://denqr.com/fonts/inter-latin.woff2) format('woff2')}</style></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:${TEXT};color:${BRAND.ink}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff">
    <tr><td align="center" style="padding:28px 20px 36px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
        <tr><td style="padding:0 0 20px">
          <!-- Logo su tessera bianca: in modalità scura (Gmail, Outlook) lo sfondo
               diventa nero ma l'immagine no, e il "DenQr" scuro sparirebbe. -->
          <a href="${urlSito('/', lingua)}" style="text-decoration:none"><img src="${ASSET('logo-chip.png')}" width="125" height="48" alt="DenQr" style="display:block;border:0"></a>
        </td></tr>
        <tr><td>
          ${
            hero
              ? `<img src="${ASSET(hero)}" width="600" alt="" style="display:block;border:0;width:100%;max-width:600px;height:auto;border-radius:20px;background:${BRAND.sage}">`
              : ''
          }
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:${hero ? '28px' : '0'} 0 8px">
            <h1 class="titolo" style="margin:0 0 18px;font-family:${DISPLAY};font-size:36px;line-height:34px;font-weight:900;font-stretch:66%;letter-spacing:-0.3px;word-spacing:0.08em;text-transform:uppercase;color:${BRAND.ink}">${title}</h1>
            <div style="font-size:16px;line-height:26px;color:${BRAND.body}">${body}</div>
            ${
              cta
                ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0"><tr><td bgcolor="${BRAND.lime}" style="background:${BRAND.lime};border-radius:999px">
                     <a href="${cta.url}" style="display:inline-block;padding:15px 30px;font-family:${TEXT};font-size:16px;font-weight:600;line-height:20px;color:${BRAND.ink};text-decoration:none;border-radius:999px">${cta.label} &rarr;</a>
                   </td></tr></table>
                   <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:${BRAND.muted}">${t('Se il pulsante non funziona, copia e incolla questo indirizzo nel browser:')}<br><a href="${cta.url}" style="color:${BRAND.muted};word-break:break-all">${cta.url}</a></p>`
                : ''
            }
          </td></tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
  ${footer(t, lingua, nota)}
</body></html>`;
}

async function send(message: MailMessage): Promise<void> {
  await mailer.send(message);
}

/**
 * Neutralizza l'HTML nel testo scritto da terzi. Obbligatorio per il modulo
 * contatti: lì il contenuto arriva da un form pubblico e finisce dentro il
 * corpo di un'email, quindi senza escape chiunque potrebbe iniettare markup.
 */
function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Trasforma il testo in uno o più paragrafi HTML con la spaziatura del template. */
function p(...paragraphs: string[]): string {
  return paragraphs
    .map((t, i) => `<p style="margin:${i === 0 ? '0' : '12px 0 0'}">${t}</p>`)
    .join('');
}

/** "12 novembre 2026", nella lingua del destinatario. */
function dataLunga(d: Date, l: Lingua = 'it'): string {
  return d.toLocaleDateString(LOCALE_DATE[l], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' });
}

/** Durata del regalo a parole: "30 giorni", "3 mesi", "1 anno". */
export function durataRegalo(giorni: number, l: Lingua = 'it'): string {
  const t = traduttoreEmail(l);
  if (giorni % 365 === 0) return giorni === 365 ? t('1 anno') : t('{n} anni', { n: giorni / 365 });
  if (giorni % 30 === 0) return giorni === 30 ? t('1 mese') : t('{n} mesi', { n: giorni / 30 });
  return giorni === 1 ? t('1 giorno') : t('{n} giorni', { n: giorni });
}

/** "domani" / "tra 5 giorni". */
function quandoTra(giorni: number, t: Tr): string {
  return giorni <= 1 ? t('domani') : t('tra {n} giorni', { n: giorni });
}

/** Lingua del destinatario e il suo traduttore. */
async function perDestinatario(to: string): Promise<{ l: Lingua; t: Tr }> {
  const l = await linguaDi(to);
  return { l, t: traduttoreEmail(l) };
}

/** Una organizzazione nel report settimanale. */
export interface RigaReport {
  organizzazione: string;
  scansioni: number;
  settimanaPrima: number;
  migliori: { nome: string; scansioni: number }[];
}

export const emails = {
  async verifyEmail(to: string, name: string, token: string) {
    const { l, t } = await perDestinatario(to);
    const url = `${urlSito('/verifica-email', l)}?token=${token}`;
    await send({
      to,
      subject: t('Conferma il tuo indirizzo email'),
      text: t('Ciao {nome}, conferma il tuo indirizzo email: {url}', { nome: name, url }),
      html: layout({
        lingua: l,
        title: t('Ciao {nome}, benvenuto in DenQr', { nome: esc(name) }),
        body: p(
          t('Manca solo un passaggio: conferma il tuo indirizzo email per attivare l’account e iniziare a creare QR Code dinamici e a vedere le statistiche.'),
          t('Il link è valido per 24 ore.'),
        ),
        cta: { label: t('Conferma email'), url },
        hero: 'hero-benvenuto.png',
      }),
    });
  },

  async resetPassword(to: string, name: string, token: string) {
    const { l, t } = await perDestinatario(to);
    const url = `${urlSito('/reimposta-password', l)}?token=${token}`;
    await send({
      to,
      subject: t('Reimposta la tua password'),
      text: t('Ciao {nome}, reimposta la password: {url} (valido 1 ora)', { nome: name, url }),
      html: layout({
        lingua: l,
        title: t('Ciao {nome},', { nome: esc(name) }),
        body: p(
          t('Abbiamo ricevuto una richiesta di reimpostazione della password per il tuo account DenQr. Il link è valido per un’ora.'),
          t('Se non sei stato tu, ignora pure questa email: la password resta invariata.'),
        ),
        cta: { label: t('Reimposta password'), url },
      }),
    });
  },

  async welcome(to: string, name: string) {
    const { l, t } = await perDestinatario(to);
    const url = linkNellaLingua(`${config.APP_URL}/dashboard`, l);
    await send({
      to,
      subject: t('Benvenuto in DenQr'),
      text: t('Ciao {nome}, il tuo account è attivo. Crea il tuo primo QR Code: {url}', { nome: name, url }),
      html: layout({
        lingua: l,
        title: t('Account attivo, {nome}!', { nome: esc(name) }),
        body: p(
          t('Il tuo indirizzo è confermato. Da ora puoi creare QR Code statici illimitati e fino a 3 QR dinamici tracciabili con il piano Free.'),
        ),
        cta: { label: t('Vai alla dashboard'), url },
        hero: 'hero-benvenuto.png',
      }),
    });
  },

  async quotaAlmostReached(to: string, used: number, limit: number) {
    const { l, t } = await perDestinatario(to);
    await send({
      to,
      subject: t('Stai per esaurire i QR Code dinamici'),
      text: t('Hai usato {usati} dei {limite} QR dinamici del tuo piano.', { usati: used, limite: limit }),
      html: layout({
        lingua: l,
        title: t('Quota quasi esaurita'),
        body: p(
          t('Hai usato <b>{usati}</b> dei <b>{limite}</b> QR Code dinamici inclusi nel tuo piano. Passa a un piano superiore per continuare a crearne.', { usati: used, limite: limit }),
        ),
        cta: { label: t('Vedi i piani'), url: urlSito('/prezzi', l) },
      }),
    });
  },

  async paymentSucceeded(to: string, planName: string, amount: string) {
    const { l, t } = await perDestinatario(to);
    await send({
      to,
      subject: t('Pagamento ricevuto — piano {piano}', { piano: planName }),
      text: t('Abbiamo ricevuto il pagamento di {importo} per il piano {piano}.', { importo: amount, piano: planName }),
      html: layout({
        lingua: l,
        title: t('Pagamento ricevuto'),
        body: p(
          t('Abbiamo registrato il pagamento di <b>{importo}</b> per il piano <b>{piano}</b>. Trovi la fattura nella sezione Fatturazione.', { importo: amount, piano: planName }),
        ),
        cta: { label: t('Vai alla fatturazione'), url: linkNellaLingua(`${config.APP_URL}/dashboard/fatturazione`, l) },
      }),
    });
  },

  async paymentFailed(to: string, planName: string) {
    const { l, t } = await perDestinatario(to);
    await send({
      to,
      subject: t('Pagamento non riuscito'),
      text: t('Il pagamento del piano {piano} non è andato a buon fine.', { piano: planName }),
      html: layout({
        lingua: l,
        title: t('Pagamento non riuscito'),
        body: p(
          t('Non siamo riusciti ad addebitare il rinnovo del piano <b>{piano}</b>. Aggiorna il metodo di pagamento per evitare la sospensione dei QR dinamici.', { piano: planName }),
        ),
        cta: { label: t('Aggiorna pagamento'), url: linkNellaLingua(`${config.APP_URL}/dashboard/fatturazione`, l) },
      }),
    });
  },

  async subscriptionExpired(to: string, planName: string) {
    const { l, t } = await perDestinatario(to);
    await send({
      to,
      subject: t('Abbonamento scaduto'),
      text: t('Il piano {piano} è scaduto. I dati restano al sicuro.', { piano: planName }),
      html: layout({
        lingua: l,
        title: t('Abbonamento scaduto'),
        body: p(
          t('Il piano <b>{piano}</b> è terminato. I QR Code dinamici oltre la quota gratuita sono stati sospesi, ma <b>nessun dato è stato cancellato</b>: riattivando l’abbonamento tornano subito attivi.', { piano: planName }),
        ),
        cta: { label: t('Riattiva il piano'), url: urlSito('/prezzi', l) },
      }),
    });
  },

  /**
   * Piano gratuito in scadenza: se non passa a un piano a pagamento entro la
   * data, l'account viene eliminato con tutto quello che contiene.
   */
  async freeAccountExpiring(to: string, input: { nome: string; giorni: number; scadenza: Date }) {
    const { l, t } = await perDestinatario(to);
    const data = dataLunga(input.scadenza, l);
    const quando = quandoTra(input.giorni, t);
    const url = urlSito('/prezzi', l);
    await send({
      to,
      subject: t('Il tuo account DenQr scade {quando}', { quando }),
      text: t('Ciao {nome}, il tuo account gratuito DenQr scade il {data}. Se entro quella data non passi a un piano a pagamento, l’account viene eliminato definitivamente insieme a tutti i QR Code, le statistiche e i file caricati: i codici già stampati smetteranno di funzionare. Scegli un piano: {url}', { nome: input.nome, data, url }),
      html: layout({
        lingua: l,
        title: t('Il tuo account scade {quando}', { quando }),
        body: p(
          t('Ciao {nome}, il tuo account gratuito DenQr scade il <b>{data}</b>.', { nome: esc(input.nome), data }),
          t('Se entro quella data non passi a un piano a pagamento, l’account viene <b>eliminato definitivamente</b> insieme a tutti i QR Code, le statistiche e i file caricati. I codici già stampati smetteranno di funzionare.'),
          t('Per tenere tutto basta scegliere un piano: ci vuole un minuto e i tuoi dati restano esattamente dove sono.'),
        ),
        cta: { label: t('Scegli un piano'), url },
      }),
    });
  },

  /** Piano Free: i QR dinamici restano attivi 6 mesi, avviso qualche giorno prima. */
  async dynamicQrExpiring(to: string, input: { nome: string; quanti: number; scadenza: Date }) {
    const { l, t } = await perDestinatario(to);
    const data = dataLunga(input.scadenza, l);
    const uno = input.quanti === 1;
    const url = urlSito('/prezzi', l);
    const v = { nome: esc(input.nome), n: input.quanti, data };
    await send({
      to,
      subject: uno ? t('Il tuo QR Code dinamico sta per scadere') : t('I tuoi QR Code dinamici stanno per scadere'),
      text:
        (uno
          ? t('Ciao {nome}, il tuo QR Code dinamico su DenQr smette di funzionare il {data}: sul piano Free i QR dinamici restano attivi 6 mesi.', { ...v, nome: input.nome })
          : t('Ciao {nome}, i tuoi {n} QR Code dinamici su DenQr smettono di funzionare il {data}: sul piano Free i QR dinamici restano attivi 6 mesi.', { ...v, nome: input.nome })) +
        ' ' +
        t('Per tenerli attivi basta passare a Starter o Pro: {url}', { url }),
      html: layout({
        lingua: l,
        title: uno ? t('Il tuo QR Code sta per scadere') : t('I tuoi QR Code stanno per scadere'),
        body: p(
          uno
            ? t('Ciao {nome}, il tuo QR Code dinamico su DenQr smette di funzionare il <b>{data}</b>: sul piano Free i QR dinamici restano attivi 6 mesi.', v)
            : t('Ciao {nome}, i tuoi {n} QR Code dinamici su DenQr smettono di funzionare il <b>{data}</b>: sul piano Free i QR dinamici restano attivi 6 mesi.', v),
          t('Dopo quella data chi li inquadra vedrà la pagina “QR scaduto”. Il QR resta nella tua dashboard, con le sue statistiche.'),
          t('Passando a Starter o Pro tornano attivi subito, anche dopo la scadenza: i codici già stampati riprendono a funzionare e non devi ristamparli.'),
        ),
        cta: { label: t('Scegli un piano'), url },
      }),
    });
  },

  /** Piano Free: i file caricati scadono, avviso qualche giorno prima. */
  async filesExpiring(to: string, input: { nome: string; quanti: number; scadenza: Date }) {
    const { l, t } = await perDestinatario(to);
    const data = dataLunga(input.scadenza, l);
    const uno = input.quanti === 1;
    const url = urlSito('/prezzi', l);
    const v = { nome: esc(input.nome), n: input.quanti, data };
    await send({
      to,
      subject: uno ? t('Il tuo file su DenQr sta per scadere') : t('I tuoi file su DenQr stanno per scadere'),
      text:
        (uno
          ? t('Ciao {nome}, il file che hai caricato su DenQr verrà eliminato il {data}: sul piano Free i file restano online 30 giorni.', { ...v, nome: input.nome })
          : t('Ciao {nome}, i {n} file che hai caricato su DenQr verranno eliminati il {data}: sul piano Free i file restano online 30 giorni.', { ...v, nome: input.nome })) +
        ' ' +
        t('Per tenerli basta passare a Starter o Pro: {url}', { url }),
      html: layout({
        lingua: l,
        title: uno ? t('Il tuo file sta per scadere') : t('I tuoi file stanno per scadere'),
        body: p(
          uno
            ? t('Ciao {nome}, il file che hai caricato su DenQr verrà eliminato il <b>{data}</b>: sul piano Free i file restano online 30 giorni.', v)
            : t('Ciao {nome}, i {n} file che hai caricato su DenQr verranno eliminati il <b>{data}</b>: sul piano Free i file restano online 30 giorni.', v),
          t('Dopo quella data i QR Code che li aprono mostreranno “file non più disponibile”, e il file non si potrà recuperare.'),
          t('Per tenerli basta passare a Starter o Pro prima della scadenza: i file restano dove sono e i QR continuano a funzionare.'),
        ),
        cta: { label: t('Scegli un piano'), url },
      }),
    });
  },

  /**
   * Campagna coupon: ai piani gratuiti, ogni tanto, un codice sconto per
   * passare a pagamento. Il link porta ai prezzi col codice già in tasca.
   * `durata` arriva in italiano (" per 3 mesi", " per sempre", " sul primo
   * pagamento") e qui si traduce.
   */
  async couponPromo(to: string, input: { nome: string; codice: string; sconto: string; durata: string }) {
    const { l, t } = await perDestinatario(to);
    const url = `${urlSito('/prezzi', l)}?coupon=${encodeURIComponent(input.codice)}`;
    const mesi = / per (\d+) mesi/.exec(input.durata);
    const durata = mesi
      ? t(' per {n} mesi', { n: mesi[1] ?? '' })
      : input.durata.trim() === 'per sempre'
        ? t(' per sempre')
        : input.durata.trim() === 'sul primo pagamento'
          ? t(' sul primo pagamento')
          : input.durata;
    await send({
      to,
      subject: t('{sconto} di sconto sul tuo piano DenQr', { sconto: input.sconto }),
      text: t('Ciao {nome}, con il codice {codice} hai {sconto} di sconto{durata} su qualsiasi piano a pagamento DenQr: QR dinamici modificabili dopo la stampa, statistiche, PDF, spazio in più. Scegli il piano e inserisci il codice nel checkout: {url}', { nome: input.nome, codice: input.codice, sconto: input.sconto, durata, url }),
      html: layout({
        lingua: l,
        title: t('{sconto} di sconto per te', { sconto: esc(input.sconto) }),
        body: p(
          t('Ciao {nome}, stai usando DenQr con il piano gratuito. Se vuoi QR dinamici da modificare anche dopo la stampa, statistiche complete, PDF pronti da stampare e più spazio, questo è il momento giusto.', { nome: esc(input.nome) }),
          t('Con il codice qui sotto hai <b>{sconto} di sconto{durata}</b> su qualsiasi piano a pagamento.', { sconto: esc(input.sconto), durata: esc(durata) }),
          `<span style="display:inline-block;margin-top:6px;padding:14px 26px;background:${BRAND.limePale};border:2px dashed ${BRAND.inkDeep};border-radius:16px;font-family:${DISPLAY};font-size:30px;font-weight:900;font-stretch:66%;letter-spacing:.06em;color:${BRAND.inkDeep}">${esc(input.codice)}</span>`,
          t('Scegli il piano e inserisci il codice nella pagina di pagamento: lo sconto compare subito nel totale.'),
        ),
        cta: { label: t('Scegli il piano con lo sconto'), url },
        hero: 'hero-coupon.png',
      }),
    });
  },

  /**
   * Piano regalato dallo staff. Parte col template pubblicato su Resend nella
   * lingua dell'utente (`RESEND_TEMPLATE_PIANO_REGALATO`, con `-en`, `-es`…
   * per le altre lingue, modificabile da resend.com senza deploy) e, se
   * Resend lo rifiuta, con l'HTML qui sotto: stesso testo, stessa grafica
   * (scripts/email-templates/build.py genera quelli di Resend).
   */
  async planGifted(
    to: string,
    input: { nome: string; piano: string; scadenza: Date; daChi: string; giorni: number },
  ) {
    const { l, t } = await perDestinatario(to);
    const data = dataLunga(input.scadenza, l);
    const durata = durataRegalo(input.giorni, l);
    const url = linkNellaLingua(`${config.APP_URL}/dashboard`, l);
    const v = { nome: esc(input.nome), piano: esc(input.piano), durata, data, daChi: esc(input.daChi) };
    await send({
      to,
      subject: t('Ti abbiamo regalato il piano {piano} di DenQr', { piano: input.piano }),
      template: {
        id: l === 'it' ? config.RESEND_TEMPLATE_PIANO_REGALATO : `${config.RESEND_TEMPLATE_PIANO_REGALATO}-${l}`,
        variables: {
          NOME: input.nome,
          PIANO: input.piano,
          DURATA: durata,
          SCADENZA: data,
          DA_CHI: input.daChi,
        },
      },
      text: t('Ciao {nome}, {daChi} del team DenQr ti ha regalato il piano {piano} per {durata}: è già attivo, senza carta di credito. Il regalo vale fino al {data}. Dopo quella data, per continuare con il piano {piano} basta scegliere un abbonamento; altrimenti il tuo account torna al piano gratuito e i tuoi QR Code restano dove sono. Vai alla dashboard: {url}', { ...v, nome: input.nome, piano: input.piano, daChi: input.daChi, url }),
      html: layout({
        lingua: l,
        title: t('Un regalo per te: il piano {piano}', v),
        hero: 'hero-regalo.png',
        body: p(
          t('Ciao {nome}, <b>{daChi}</b> del team DenQr ti ha regalato il piano <b>{piano}</b> per <b>{durata}</b>. È già attivo sul tuo account, senza carta di credito.', v),
          t('Il regalo vale fino al <b>{data}</b>. Nel frattempo hai tutto quello che il piano {piano} include: QR dinamici, statistiche complete e più spazio.', v),
          t('Dopo quella data, per continuare basta scegliere un abbonamento. Se non lo fai, l’account torna al piano gratuito: i tuoi QR Code restano dove sono.'),
        ),
        cta: { label: t('Vai alla dashboard'), url },
      }),
    });
  },

  /** Il regalo finisce tra pochi giorni: invito a scegliere un piano per non perderlo. */
  async giftEndingSoon(to: string, input: { nome: string; piano: string; scadenza: Date; giorni: number }) {
    const { l, t } = await perDestinatario(to);
    const data = dataLunga(input.scadenza, l);
    const quando = quandoTra(input.giorni, t);
    const url = urlSito('/prezzi', l);
    const v = { nome: esc(input.nome), piano: esc(input.piano), data, quando };
    await send({
      to,
      subject: t('Il tuo piano {piano} in regalo finisce {quando}', { piano: input.piano, quando }),
      text: t('Ciao {nome}, il piano {piano} che ti abbiamo regalato finisce il {data}. Per continuare a usarlo scegli un abbonamento: {url}. Altrimenti l’account torna al piano gratuito.', { nome: input.nome, piano: input.piano, data, url }),
      html: layout({
        lingua: l,
        title: t('Il tuo regalo finisce {quando}', v),
        hero: 'hero-regalo.png',
        body: p(
          t('Ciao {nome}, il piano <b>{piano}</b> che ti abbiamo regalato finisce il <b>{data}</b>.', v),
          t('Per continuare a usarlo senza interruzioni scegli un abbonamento: ci vuole un minuto e tutto resta com’è. Se non lo fai, l’account torna al piano gratuito e le funzioni del piano {piano} si fermano.', v),
        ),
        cta: { label: t('Scegli il tuo piano'), url },
      }),
    });
  },

  /**
   * Abbonamento a pagamento che finisce tra pochi giorni (annullato): parte una
   * settimana prima della fine del periodo, una sola volta (`scadenzaPianoService`).
   */
  async planExpiring(to: string, input: { nome: string; piano: string; scadenza: Date; giorni: number }) {
    const { l, t } = await perDestinatario(to);
    const data = dataLunga(input.scadenza, l);
    const quando = quandoTra(input.giorni, t);
    const url = linkNellaLingua(`${config.APP_URL}/dashboard/fatturazione`, l);
    const v = { nome: esc(input.nome), piano: esc(input.piano), data, quando };
    await send({
      to,
      subject: t('Il tuo piano DenQr {piano} sta per scadere', { piano: input.piano }),
      text: t('Ciao {nome}, il tuo piano {piano} scade il {data} ({quando}). Dopo quella data l’account torna al piano gratuito: i QR Code dinamici oltre la quota gratuita vengono sospesi, ma nessun dato viene cancellato. Per continuare senza interruzioni riattiva il piano: {url}', { nome: input.nome, piano: input.piano, data, quando, url }),
      html: layout({
        lingua: l,
        title: t('Il tuo piano sta per scadere'),
        hero: 'hero-scadenza.png',
        body: p(
          t('Ciao {nome}, il tuo piano <b>{piano}</b> scade il <b>{data}</b> ({quando}).', v),
          t('Dopo quella data l’account torna al piano gratuito: i QR Code dinamici oltre la quota gratuita vengono <b>sospesi</b>, e le funzioni del piano {piano} si fermano. <b>Nessun dato viene cancellato</b>: riattivando il piano torna tutto subito attivo.', v),
          t('Per continuare senza interruzioni basta riattivare l’abbonamento: ci vuole un minuto.'),
        ),
        cta: { label: t('Riattiva il piano'), url },
      }),
    });
  },

  /** Il regalo è finito: l'account è tornato al Free. */
  async giftEnded(to: string, input: { nome: string; piano: string }) {
    const { l, t } = await perDestinatario(to);
    const url = urlSito('/prezzi', l);
    const v = { nome: esc(input.nome), piano: esc(input.piano) };
    await send({
      to,
      subject: t('Il regalo del piano {piano} è terminato', { piano: input.piano }),
      text: t('Ciao {nome}, il periodo in regalo del piano {piano} è terminato e il tuo account è tornato al piano gratuito. I tuoi QR Code e i tuoi dati sono al sicuro. Per riavere il piano {piano} scegli un abbonamento: {url}', { nome: input.nome, piano: input.piano, url }),
      html: layout({
        lingua: l,
        title: t('Il tuo regalo è terminato'),
        body: p(
          t('Ciao {nome}, il periodo in regalo del piano <b>{piano}</b> è terminato e il tuo account è tornato al <b>piano gratuito</b>.', v),
          t('I tuoi QR Code e i tuoi dati sono al sicuro. Per riavere tutte le funzioni del piano {piano} basta scegliere un abbonamento.', v),
        ),
        cta: { label: t('Continua con {piano}', v), url },
      }),
    });
  },

  /**
   * DenQr Form: nuove risposte a un modulo. Con una sola risposta il corpo
   * è l'elenco domanda/risposta; con più risposte (arrivate nello stesso
   * minuto) una riga per ciascuna, per non riempire la posta.
   * Il testo viene da chi compila il modulo: ogni valore passa da `esc`.
   */
  async nuoveRisposteModulo(
    to: string,
    input: { modulo: string; url: string; totale: number; risposte: { quando: Date; punteggio?: string; righe: { domanda: string; risposta: string }[] }[] },
  ) {
    const { l, t } = await perDestinatario(to);
    const blocco = (r: (typeof input.risposte)[number]) =>
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;background:${BRAND.sage};border-radius:16px"><tr><td style="padding:16px 18px">
        ${r.punteggio ? `<p style="margin:0 0 10px;font-size:15px;font-weight:700;color:${BRAND.inkDeep}">${t('Punteggio: {v}', { v: esc(r.punteggio) })}</p>` : ''}
        ${r.righe
          .slice(0, 30)
          .map(
            (x) =>
              `<p style="margin:0 0 8px;font-size:14px;line-height:20px;color:${BRAND.muted}">${esc(x.domanda)}<br><span style="font-size:16px;line-height:22px;color:${BRAND.ink};font-weight:600">${esc(x.risposta.slice(0, 600)) || '&mdash;'}</span></p>`,
          )
          .join('')}
      </td></tr></table>`;
    const una = input.totale === 1;
    const extra =
      input.totale > input.risposte.length
        ? p(t('Ne vedi {n} qui; le altre {altre} sono nella dashboard.', { n: input.risposte.length, altre: input.totale - input.risposte.length }))
        : '';
    const titolo = una ? t('Nuova risposta') : t('{n} nuove risposte', { n: input.totale });
    await send({
      to,
      subject: una ? t('Nuova risposta a “{modulo}”', { modulo: input.modulo }) : t('{n} nuove risposte a “{modulo}”', { n: input.totale, modulo: input.modulo }),
      text: t('{titolo} al modulo “{modulo}”. Aprile qui: {url}', { titolo, modulo: input.modulo, url: linkNellaLingua(input.url, l) }),
      html: layout({
        lingua: l,
        title: titolo,
        body: p(t('Qualcuno ha compilato il modulo <strong>{modulo}</strong>.', { modulo: esc(input.modulo) })) + `<div style="margin:18px 0 0">${input.risposte.map(blocco).join('')}</div>` + extra,
        cta: { label: t('Apri le risposte'), url: input.url },
      }),
    });
  },

  /**
   * DenQr IdeaLab: email al partecipante che ha lasciato un'idea e ha chiesto
   * aggiornamenti (notificaIdeeService). Lingua del laboratorio; nessun
   * pulsante verso DenQr, perché chi la riceve non ha un account.
   */
  async ideaPartecipante(to: string, d: { tipo: 'ricevuta' | 'approvata' | 'rifiutata'; laboratorio: string; idea: string; lingua: Lingua }) {
    const t = traduttoreEmail(d.lingua);
    const testi = {
      ricevuta: {
        oggetto: t('Abbiamo ricevuto la tua idea!'),
        testo: t('Ciao, grazie per aver condiviso la tua idea. L’abbiamo ricevuta e verrà valutata.'),
      },
      approvata: {
        oggetto: t('La tua idea è stata approvata!'),
        testo: t('Complimenti! La tua idea è stata approvata. Grazie per aver contribuito.'),
      },
      rifiutata: {
        oggetto: t('Aggiornamento sulla tua idea'),
        testo: t('Ciao, grazie per aver condiviso la tua idea. Dopo averla valutata, abbiamo deciso di non portarla avanti per ora. Ogni proposta ci aiuta: ti aspettiamo con la prossima.'),
      },
    }[d.tipo];
    const riquadro = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 0;background:${BRAND.sage};border-radius:16px"><tr><td style="padding:16px 18px">
        <p style="margin:0;font-size:14px;line-height:20px;color:${BRAND.muted}">${esc(d.laboratorio)}</p>
        <p style="margin:4px 0 0;font-size:17px;line-height:24px;font-weight:600;color:${BRAND.ink}">${esc(d.idea)}</p>
      </td></tr></table>`;
    const nota = t('Ricevi questa email perché hai chiesto aggiornamenti sulla tua idea inviata a “{lab}”. Non riceverai altre email oltre a quelle su questa idea.', { lab: esc(d.laboratorio) });
    await send({
      to,
      subject: testi.oggetto,
      text: `${testi.testo}\n\n${d.laboratorio}: ${d.idea}`,
      html: layout({ lingua: d.lingua, title: esc(testi.oggetto), body: p(esc(testi.testo)) + riquadro, nota }),
    });
  },

  /**
   * DenQr Lost: email al proprietario quando qualcuno scrive dalla pagina
   * dell'oggetto (notificaLostService). L'email di chi ha scritto non c'è:
   * si risponde dalla dashboard, così l'indirizzo del proprietario resta
   * privato.
   */
  async lostMessaggio(to: string, d: { oggetto: string; nome: string | null; haEmail: boolean; testo: string; smarrito: boolean; url: string }) {
    const { l, t } = await perDestinatario(to);
    const chi = d.nome ? t('{nome} ha trovato <b>{oggetto}</b> e ti ha scritto:', { nome: esc(d.nome), oggetto: esc(d.oggetto) }) : t('Qualcuno ha trovato <b>{oggetto}</b> e ti ha scritto:', { oggetto: esc(d.oggetto) });
    const riquadro = `<div style="margin:16px 0 0;border-left:3px solid #9FE870;padding:2px 0 2px 14px;font-size:16px;line-height:1.6;white-space:pre-wrap;color:${BRAND.ink}">${esc(d.testo.slice(0, 2000))}</div>`;
    const risposta = d.haEmail
      ? t('Ha lasciato la sua email: puoi rispondergli dalla dashboard. La risposta parte da DenQr e il tuo indirizzo resta privato.')
      : t('Non ha lasciato un’email: il messaggio è nella dashboard.');
    await send({
      to,
      subject: t('Hanno trovato “{oggetto}”: nuovo messaggio', { oggetto: d.oggetto }),
      text: `${t('Nuovo messaggio per “{oggetto}”:', { oggetto: d.oggetto })}\n\n${d.testo}\n\n${t('Apri i messaggi: {url}', { url: linkNellaLingua(d.url, l) })}`,
      html: layout({
        lingua: l,
        title: t('Nuovo messaggio per il tuo oggetto'),
        body: p(chi) + riquadro + p(esc(risposta)),
        cta: { label: d.haEmail ? t('Leggi e rispondi') : t('Apri i messaggi'), url: d.url },
      }),
    });
  },

  /**
   * DenQr Lost: risposta del proprietario a chi ha trovato l'oggetto. Parte
   * dall'indirizzo di DenQr, senza `replyTo`: l'email del proprietario non
   * compare. Per scrivere ancora, chi l'ha trovato usa la pagina dell'oggetto.
   */
  async lostRisposta(to: string, d: { oggetto: string; testo: string; link: string; lingua: Lingua }) {
    const t = traduttoreEmail(d.lingua);
    const riquadro = `<div style="margin:16px 0 0;border-left:3px solid #9FE870;padding:2px 0 2px 14px;font-size:16px;line-height:1.6;white-space:pre-wrap;color:${BRAND.ink}">${esc(d.testo.slice(0, 2000))}</div>`;
    const nota = t('Ricevi questa email perché hai scritto al proprietario di “{oggetto}” tramite DenQr. Il suo indirizzo email resta privato: per rispondere usa la pagina dell’oggetto.', { oggetto: esc(d.oggetto) });
    await send({
      to,
      subject: t('Il proprietario di “{oggetto}” ti ha risposto', { oggetto: d.oggetto }),
      text: `${t('Il proprietario di “{oggetto}” ti ha risposto:', { oggetto: d.oggetto })}\n\n${d.testo}\n\n${t('Per rispondere: {url}', { url: d.link })}`,
      html: layout({
        lingua: d.lingua,
        title: esc(t('Il proprietario ti ha risposto')),
        body: p(t('Grazie per aver scritto! Il proprietario di <b>{oggetto}</b> ti ha risposto:', { oggetto: esc(d.oggetto) })) + riquadro,
        cta: { label: t('Rispondi dalla pagina dell’oggetto'), url: d.link },
        nota,
      }),
    });
  },

  /**
   * DenQr Vote, partecipante verificato: il codice di 6 cifre per votare
   * (votazioniService). Nella lingua della pagina vista da chi vota; nessun
   * pulsante verso DenQr, perché chi la riceve non ha un account.
   */
  async codiceVoto(to: string, d: { codice: string; titolo: string; lingua: Lingua }) {
    const t = traduttoreEmail(d.lingua);
    const riquadro = `<p style="margin:20px 0 0;padding:18px 0;background:${BRAND.sage};border-radius:16px;text-align:center;font-size:34px;line-height:40px;font-weight:800;letter-spacing:8px;color:${BRAND.ink}">${esc(d.codice)}</p>`;
    await send({
      to,
      subject: t('Il tuo codice per votare: {codice}', { codice: d.codice }),
      text: t('Il tuo codice per votare a “{titolo}” è {codice}. Vale 30 minuti.', { titolo: d.titolo, codice: d.codice }),
      html: layout({
        lingua: d.lingua,
        title: esc(t('Il tuo codice per votare')),
        body: p(t('Scrivi questo codice nella pagina della votazione <b>{titolo}</b>. Vale 30 minuti.', { titolo: esc(d.titolo) })) + riquadro,
        nota: t('Se non hai chiesto tu di votare, ignora questa email: senza il codice nessuno può votare con il tuo indirizzo.'),
      }),
    });
  },

  /** Impostazioni → Notifiche → "Picchi di scansioni" (notificheService). */
  async scanSpike(to: string, d: { qrId: string; nomeQr: string; oggi: number; media: number }) {
    const { l, t } = await perDestinatario(to);
    const url = linkNellaLingua(`${config.APP_URL}/dashboard/analytics?qr=${encodeURIComponent(d.qrId)}`, l);
    const confronto =
      d.media > 0
        ? t('Di solito ne fa circa <b>{media}</b> al giorno.', { media: d.media })
        : t('Nei giorni scorsi non aveva quasi scansioni.');
    await send({
      to,
      subject: t('"{nome}" sta andando forte oggi', { nome: d.nomeQr }),
      text: t('Il QR Code "{nome}" ha già {n} scansioni oggi.', { nome: d.nomeQr, n: d.oggi }),
      html: layout({
        lingua: l,
        title: t('Picco di scansioni'),
        body: p(
          t('Il QR Code <b>{nome}</b> ha già <b>{n}</b> scansioni oggi.', { nome: esc(d.nomeQr), n: d.oggi }) + ' ' + confronto,
          `<span style="font-size:13px;color:${BRAND.muted}">${t('Puoi disattivare questi avvisi in Impostazioni → Notifiche.')}</span>`,
        ),
        cta: { label: t('Vedi le statistiche'), url },
      }),
    });
  },

  /** Impostazioni → Notifiche → "Report settimanale" (notificheService). */
  async weeklyReport(to: string, d: { nome: string; sezioni: RigaReport[]; dal: Date; al: Date }) {
    const { l, t } = await perDestinatario(to);
    const numero = (n: number) => n.toLocaleString(LOCALE_DATE[l]);
    const variazione = (ora: number, prima: number) => {
      if (!prima) return ora ? t('prima settimana con scansioni') : '';
      const pct = Math.round(((ora - prima) / prima) * 100);
      if (pct === 0) return t('come la settimana prima');
      return t(pct > 0 ? '+{n}% rispetto alla settimana prima' : '{n}% rispetto alla settimana prima', { n: pct });
    };
    const blocchi = d.sezioni
      .map((s) => {
        const righe = s.migliori
          .map(
            (m) =>
              `<tr><td style="padding:8px 0;border-top:1px solid ${BRAND.line};font-size:15px;color:${BRAND.ink}">${esc(m.nome)}</td><td align="right" style="padding:8px 0;border-top:1px solid ${BRAND.line};font-size:15px;font-weight:600;color:${BRAND.ink}">${numero(m.scansioni)}</td></tr>`,
          )
          .join('');
        return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 0;background:${BRAND.sage};border-radius:16px"><tr><td style="padding:20px 22px">
          ${d.sezioni.length > 1 ? `<p style="margin:0 0 6px;font-size:13px;font-weight:600;color:${BRAND.muted}">${esc(s.organizzazione)}</p>` : ''}
          <p style="margin:0;font-family:${DISPLAY};font-size:34px;line-height:36px;font-weight:900;font-stretch:66%;color:${BRAND.ink}">${numero(s.scansioni)}</p>
          <p style="margin:2px 0 0;font-size:14px;color:${BRAND.body}">${t('scansioni in 7 giorni')}${variazione(s.scansioni, s.settimanaPrima) ? ` · ${variazione(s.scansioni, s.settimanaPrima)}` : ''}</p>
          ${righe ? `<p style="margin:16px 0 4px;font-size:13px;font-weight:600;color:${BRAND.muted}">${t('I più scansionati')}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${righe}</table>` : ''}
        </td></tr></table>`;
      })
      .join('');
    const totale = d.sezioni.reduce((n, s) => n + s.scansioni, 0);
    await send({
      to,
      subject: t('La tua settimana su DenQr: {n} scansioni', { n: numero(totale) }),
      text: t('Dal {dal} al {al} i tuoi QR Code hanno avuto {n} scansioni.', {
        dal: dataLunga(d.dal, l),
        al: dataLunga(d.al, l),
        n: numero(totale),
      }),
      html: layout({
        lingua: l,
        title: t('La tua settimana'),
        body:
          p(t('Ciao {nome}, ecco come sono andati i tuoi QR Code dal {dal} al {al}.', { nome: esc(d.nome.split(' ')[0] || d.nome), dal: dataLunga(d.dal, l), al: dataLunga(d.al, l) })) +
          blocchi +
          `<p style="margin:20px 0 0;font-size:13px;color:${BRAND.muted}">${t('Puoi disattivare il report in Impostazioni → Notifiche.')}</p>`,
        cta: { label: t('Apri le statistiche'), url: linkNellaLingua(`${config.APP_URL}/dashboard/analytics`, l) },
      }),
    });
  },

  async teamInvitation(to: string, orgName: string, token: string) {
    const { l, t } = await perDestinatario(to);
    const url = `${config.APP_URL}/invito?token=${token}`;
    await send({
      to,
      subject: t('Invito a collaborare su {org}', { org: orgName }),
      text: t('Sei stato invitato in {org}: {url}', { org: orgName, url }),
      html: layout({
        lingua: l,
        title: t('Sei stato invitato'),
        body: p(t('Ti hanno invitato a collaborare nell’area di lavoro <b>{org}</b> su DenQr.', { org: esc(orgName) })),
        cta: { label: t('Accetta invito'), url },
      }),
    });
  },

  /**
   * Messaggio del modulo contatti, recapitato alla casella dello staff (in
   * italiano). Il mittente resta no-reply@denqr.com (l'unico dominio che
   * sappiamo firmare con SPF/DKIM), ma `replyTo` punta a chi ha scritto:
   * premendo "Rispondi" si risponde davvero al cliente.
   */
  async contactMessage(input: {
    nome: string;
    email: string;
    telefono?: string;
    oggetto: string;
    messaggio: string;
  }) {
    const righe = [
      ['Nome', input.nome],
      ['Email', input.email],
      ['Telefono', input.telefono || '—'],
    ] as const;

    await send({
      to: config.CONTACT_TO,
      replyTo: input.email,
      subject: `[Contatti] ${input.oggetto}`,
      text: [
        `Da: ${input.nome} <${input.email}>`,
        `Telefono: ${input.telefono || '—'}`,
        `Oggetto: ${input.oggetto}`,
        '',
        input.messaggio,
      ].join('\n'),
      html: layout({
        title: 'Nuovo messaggio dal sito',
        body:
          `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px">${righe
            .map(
              ([etichetta, valore]) =>
                `<tr><td style="padding:4px 12px 4px 0;color:#6B6E69;font-size:13px;white-space:nowrap">${etichetta}</td>` +
                `<td style="padding:4px 0;font-size:14px;color:#0E0F0C"><b>${esc(valore)}</b></td></tr>`,
            )
            .join('')}</table>` +
          `<p style="margin:0 0 6px;color:#6B6E69;font-size:13px">Oggetto</p>` +
          `<p style="margin:0 0 16px;font-size:15px"><b>${esc(input.oggetto)}</b></p>` +
          `<p style="margin:0 0 6px;color:#6B6E69;font-size:13px">Messaggio</p>` +
          `<div style="border-left:3px solid #9FE870;padding:2px 0 2px 14px;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(
            input.messaggio,
          )}</div>`,
      }),
    });
  },

  /** Al cliente: conferma che la richiesta è arrivata, con il numero. */
  async ticketCreato(to: string, nome: string, numero: number, oggetto: string) {
    const { l, t } = await perDestinatario(to);
    await send({
      to,
      subject: t('Richiesta #{n} ricevuta: {oggetto}', { n: numero, oggetto }),
      text: t('Ciao {nome}, abbiamo ricevuto la tua richiesta #{n} "{oggetto}". Ti rispondiamo il prima possibile.', { nome, n: numero, oggetto }),
      html: layout({
        lingua: l,
        title: t('Richiesta #{n} ricevuta', { n: numero }),
        body:
          `<p style="margin:0 0 12px">${t('Ciao {nome}, abbiamo ricevuto la tua richiesta:', { nome: esc(nome) })}</p>` +
          `<p style="margin:0 0 16px;font-size:15px"><b>${esc(oggetto)}</b></p>` +
          `<p style="margin:0">${t('Ti rispondiamo il prima possibile. Se hai un account DenQr, trovi la conversazione nella sezione Supporto della dashboard.')}</p>`,
        cta: { label: t('Vai al supporto'), url: linkNellaLingua(`${config.APP_URL}/dashboard/supporto`, l) },
      }),
    });
  },

  /** Al cliente: risposta dello staff a un ticket. */
  async ticketRisposta(to: string, nome: string, numero: number, oggetto: string, testo: string, ticketId: string) {
    const { l, t } = await perDestinatario(to);
    const url = linkNellaLingua(`${config.APP_URL}/dashboard/supporto/${ticketId}`, l);
    await send({
      to,
      replyTo: config.CONTACT_TO,
      subject: t('Re: richiesta #{n}: {oggetto}', { n: numero, oggetto }),
      text: t('Ciao {nome}, l’assistenza DenQr ha risposto alla tua richiesta #{n}:', { nome, n: numero }) + `\n\n${testo}\n\n` + t('Rispondi da: {url}', { url }),
      html: layout({
        lingua: l,
        title: t('Risposta alla richiesta #{n}', { n: numero }),
        body:
          `<p style="margin:0 0 12px">${t('Ciao {nome}, l’assistenza DenQr ha risposto a <b>{oggetto}</b>:', { nome: esc(nome), oggetto: esc(oggetto) })}</p>` +
          `<div style="border-left:3px solid #9FE870;padding:2px 0 2px 14px;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(testo)}</div>`,
        cta: { label: t('Leggi e rispondi'), url },
      }),
    });
  },

  /** Allo staff: è arrivato un ticket nuovo (Impostazioni → notifiche → ticketNuovo). */
  async ticketNuovoStaff(to: string, numero: number, oggetto: string, daChi: string, testo: string, ticketId: string) {
    await send({
      to,
      subject: `[DenQr] Nuovo ticket #${numero}: ${oggetto}`,
      text: `Da ${daChi}\n\n${testo}\n\n${config.APP_URL}/admin/supporto/${ticketId}`,
      html: layout({
        title: `Nuovo ticket #${numero}`,
        body:
          `<p style="margin:0 0 12px"><b>${esc(oggetto)}</b><br><span style="color:#6B6E69">da ${esc(daChi)}</span></p>` +
          `<p style="margin:0;white-space:pre-wrap">${esc(testo)}</p>`,
        cta: { label: 'Apri il ticket', url: `${config.APP_URL}/admin/supporto/${ticketId}` },
      }),
    });
  },

  /** Allo staff: alert rosso dal monitoraggio. */
  async alertRosso(to: string, titolo: string, dettaglio: string) {
    await send({
      to,
      subject: `[DenQr] Alert: ${titolo}`,
      text: `${titolo}\n\n${dettaglio}\n\n${config.APP_URL}/admin/monitoraggio`,
      html: layout({
        title: titolo,
        body: `<p style="margin:0;white-space:pre-wrap">${esc(dettaglio)}</p>`,
        cta: { label: 'Apri Monitoraggio', url: `${config.APP_URL}/admin/monitoraggio` },
      }),
    });
  },
};
