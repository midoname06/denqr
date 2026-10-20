import { config } from '../config.js';
import { mailer, type MailMessage } from '../adapters/mail.js';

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
function footer(): string {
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
          <td valign="middle"><a href="${config.APP_URL}" style="text-decoration:none"><img src="${ASSET('logo-footer.png')}" width="135" height="40" alt="DenQr" style="display:block;border:0"></a></td>
          <td valign="middle" align="right" style="font-family:${TEXT};font-size:15px;line-height:22px;font-weight:600;color:#ffffff">Hai una domanda?<br><a href="mailto:supporto@denqr.com" style="color:${BRAND.lime};text-decoration:underline">Scrivici</a></td>
        </tr>
        <tr>
          <td valign="bottom" style="padding-top:36px;font-family:${TEXT};font-size:13px;line-height:21px;color:#C9D1C2">&copy; ${anno} DenQr.<br>Il generatore di QR Code italiano.</td>
          <td valign="bottom" align="right" style="padding-top:36px">${social}</td>
        </tr>
      </table>
    </td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff">
    <tr><td align="center" style="padding:26px 20px 36px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
        <tr><td style="font-family:${TEXT};font-size:12px;line-height:19px;color:${BRAND.muted}">
          Hai ricevuto questa email perché esiste un account DenQr collegato a questo indirizzo.
          <br><a href="${config.APP_URL}/risorse" style="color:${BRAND.ink};text-decoration:underline">Centro assistenza</a> &nbsp;&middot;&nbsp; <a href="${config.APP_URL}/privacy" style="color:${BRAND.ink};text-decoration:underline">Privacy</a> &nbsp;&middot;&nbsp; <a href="${config.APP_URL}/contatti" style="color:${BRAND.ink};text-decoration:underline">Contatti</a>
        </td></tr>
      </table>
    </td></tr>
  </table>`;
}

function layout({ title, body, cta, hero }: LayoutOptions): string {
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<style>@media only screen and (max-width:480px){.titolo{font-size:30px !important;line-height:29px !important}}</style>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,900&family=Inter:wght@400;600&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:${TEXT};color:${BRAND.ink}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff">
    <tr><td align="center" style="padding:28px 20px 36px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
        <tr><td style="padding:0 0 20px">
          <!-- Logo su tessera bianca: in modalità scura (Gmail, Outlook) lo sfondo
               diventa nero ma l'immagine no, e il "DenQr" scuro sparirebbe. -->
          <a href="${config.APP_URL}" style="text-decoration:none"><img src="${ASSET('logo-chip.png')}" width="125" height="48" alt="DenQr" style="display:block;border:0"></a>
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
                   <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:${BRAND.muted}">Se il pulsante non funziona, copia e incolla questo indirizzo nel browser:<br><a href="${cta.url}" style="color:${BRAND.muted};word-break:break-all">${cta.url}</a></p>`
                : ''
            }
          </td></tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
  ${footer()}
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

/** "12 novembre 2026". */
function dataLunga(d: Date): string {
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' });
}

/** Durata del regalo a parole: "30 giorni", "3 mesi", "1 anno". */
export function durataRegalo(giorni: number): string {
  if (giorni % 365 === 0) return giorni === 365 ? '1 anno' : `${giorni / 365} anni`;
  if (giorni % 30 === 0) return giorni === 30 ? '1 mese' : `${giorni / 30} mesi`;
  return giorni === 1 ? '1 giorno' : `${giorni} giorni`;
}

export const emails = {
  async verifyEmail(to: string, name: string, token: string) {
    const url = `${config.APP_URL}/verifica-email?token=${token}`;
    await send({
      to,
      subject: 'Conferma il tuo indirizzo email',
      text: `Ciao ${name}, conferma il tuo indirizzo email: ${url}`,
      html: layout({
        title: `Ciao ${name}, benvenuto in DenQr`,
        body: p(
          'Manca solo un passaggio: conferma il tuo indirizzo email per attivare l’account e iniziare a creare QR Code dinamici e a vedere le statistiche.',
          'Il link è valido per 24 ore.',
        ),
        cta: { label: 'Conferma email', url },
        hero: 'hero-benvenuto.png',
      }),
    });
  },

  async resetPassword(to: string, name: string, token: string) {
    const url = `${config.APP_URL}/reimposta-password?token=${token}`;
    await send({
      to,
      subject: 'Reimposta la tua password',
      text: `Ciao ${name}, reimposta la password: ${url} (valido 1 ora)`,
      html: layout({
        title: `Ciao ${name},`,
        body: p(
          'Abbiamo ricevuto una richiesta di reimpostazione della password per il tuo account DenQr. Il link è valido per un’ora.',
          'Se non sei stato tu, ignora pure questa email: la password resta invariata.',
        ),
        cta: { label: 'Reimposta password', url },
      }),
    });
  },

  async welcome(to: string, name: string) {
    await send({
      to,
      subject: 'Benvenuto in DenQr',
      text: `Ciao ${name}, il tuo account è attivo. Crea il tuo primo QR Code: ${config.APP_URL}/dashboard`,
      html: layout({
        title: `Account attivo, ${name}!`,
        body: p(
          'Il tuo indirizzo è confermato. Da ora puoi creare QR Code statici illimitati e fino a 3 QR dinamici tracciabili con il piano Free.',
        ),
        cta: { label: 'Vai alla dashboard', url: `${config.APP_URL}/dashboard` },
        hero: 'hero-benvenuto.png',
      }),
    });
  },

  async quotaAlmostReached(to: string, used: number, limit: number) {
    await send({
      to,
      subject: 'Stai per esaurire i QR Code dinamici',
      text: `Hai usato ${used} dei ${limit} QR dinamici del tuo piano.`,
      html: layout({
        title: 'Quota quasi esaurita',
        body: p(
          `Hai usato <b>${used}</b> dei <b>${limit}</b> QR Code dinamici inclusi nel tuo piano. Passa a un piano superiore per continuare a crearne.`,
        ),
        cta: { label: 'Vedi i piani', url: `${config.APP_URL}/prezzi` },
      }),
    });
  },

  async paymentSucceeded(to: string, planName: string, amount: string) {
    await send({
      to,
      subject: `Pagamento ricevuto — piano ${planName}`,
      text: `Abbiamo ricevuto il pagamento di ${amount} per il piano ${planName}.`,
      html: layout({
        title: 'Pagamento ricevuto',
        body: p(
          `Abbiamo registrato il pagamento di <b>${amount}</b> per il piano <b>${planName}</b>. Trovi la fattura nella sezione Fatturazione.`,
        ),
        cta: { label: 'Vai alla fatturazione', url: `${config.APP_URL}/dashboard/fatturazione` },
      }),
    });
  },

  async paymentFailed(to: string, planName: string) {
    await send({
      to,
      subject: 'Pagamento non riuscito',
      text: `Il pagamento del piano ${planName} non è andato a buon fine.`,
      html: layout({
        title: 'Pagamento non riuscito',
        body: p(
          `Non siamo riusciti ad addebitare il rinnovo del piano <b>${planName}</b>. Aggiorna il metodo di pagamento per evitare la sospensione dei QR dinamici.`,
        ),
        cta: { label: 'Aggiorna pagamento', url: `${config.APP_URL}/dashboard/fatturazione` },
      }),
    });
  },

  async subscriptionExpired(to: string, planName: string) {
    await send({
      to,
      subject: 'Abbonamento scaduto',
      text: `Il piano ${planName} è scaduto. I dati restano al sicuro.`,
      html: layout({
        title: 'Abbonamento scaduto',
        body: p(
          `Il piano <b>${planName}</b> è terminato. I QR Code dinamici oltre la quota gratuita sono stati sospesi, ma <b>nessun dato è stato cancellato</b>: riattivando l’abbonamento tornano subito attivi.`,
        ),
        cta: { label: 'Riattiva il piano', url: `${config.APP_URL}/prezzi` },
      }),
    });
  },

  /**
   * Piano gratuito in scadenza: se non passa a un piano a pagamento entro la
   * data, l'account viene eliminato con tutto quello che contiene.
   */
  async freeAccountExpiring(to: string, input: { nome: string; giorni: number; scadenza: Date }) {
    const data = input.scadenza.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    const quando = input.giorni <= 1 ? 'domani' : `tra ${input.giorni} giorni`;
    await send({
      to,
      subject: `Il tuo account DenQr scade ${quando}`,
      text: `Ciao ${input.nome}, il tuo account gratuito DenQr scade il ${data}. Se entro quella data non passi a un piano a pagamento, l'account viene eliminato definitivamente insieme a tutti i QR Code, le statistiche e i file caricati: i codici già stampati smetteranno di funzionare. Scegli un piano: ${config.APP_URL}/prezzi`,
      html: layout({
        title: `Il tuo account scade ${quando}`,
        body: p(
          `Ciao ${esc(input.nome)}, il tuo account gratuito DenQr scade il <b>${data}</b>.`,
          `Se entro quella data non passi a un piano a pagamento, l’account viene <b>eliminato definitivamente</b> insieme a tutti i QR Code, le statistiche e i file caricati. I codici già stampati smetteranno di funzionare.`,
          `Per tenere tutto basta scegliere un piano: ci vuole un minuto e i tuoi dati restano esattamente dove sono.`,
        ),
        cta: { label: 'Scegli un piano', url: `${config.APP_URL}/prezzi` },
      }),
    });
  },

  /** Piano Free: i file caricati scadono, avviso qualche giorno prima. */
  async filesExpiring(to: string, input: { nome: string; quanti: number; scadenza: Date }) {
    const data = input.scadenza.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    const cosa = input.quanti === 1 ? 'Il file che hai caricato' : `I ${input.quanti} file che hai caricato`;
    const verbo = input.quanti === 1 ? 'verrà eliminato' : 'verranno eliminati';
    await send({
      to,
      subject: input.quanti === 1 ? 'Il tuo file su DenQr sta per scadere' : 'I tuoi file su DenQr stanno per scadere',
      text: `Ciao ${input.nome}, ${cosa.toLowerCase()} su DenQr ${verbo} il ${data}: sul piano Free i file restano online 30 giorni. Dopo quella data i QR Code che li aprono mostreranno "file non più disponibile". Per tenerli basta passare a Starter o Pro: ${config.APP_URL}/prezzi`,
      html: layout({
        title: input.quanti === 1 ? 'Il tuo file sta per scadere' : 'I tuoi file stanno per scadere',
        body: p(
          `Ciao ${esc(input.nome)}, ${esc(cosa.toLowerCase())} su DenQr ${verbo} il <b>${data}</b>: sul piano Free i file restano online 30 giorni.`,
          `Dopo quella data i QR Code che li aprono mostreranno “file non più disponibile”, e il file non si potrà recuperare.`,
          `Per tenerli basta passare a Starter o Pro prima della scadenza: i file restano dove sono e i QR continuano a funzionare.`,
        ),
        cta: { label: 'Scegli un piano', url: `${config.APP_URL}/prezzi` },
      }),
    });
  },

  /**
   * Campagna coupon: ai piani gratuiti, ogni tanto, un codice sconto per
   * passare a pagamento. Il link porta ai prezzi col codice già in tasca.
   */
  async couponPromo(to: string, input: { nome: string; codice: string; sconto: string; durata: string }) {
    const url = `${config.APP_URL}/prezzi?coupon=${encodeURIComponent(input.codice)}`;
    await send({
      to,
      subject: `${input.sconto} di sconto sul tuo piano DenQr`,
      text: `Ciao ${input.nome}, con il codice ${input.codice} hai ${input.sconto} di sconto${input.durata} su qualsiasi piano a pagamento DenQr: QR dinamici modificabili dopo la stampa, statistiche, PDF, spazio in più. Scegli il piano e inserisci il codice nel checkout: ${url}`,
      html: layout({
        title: `${input.sconto} di sconto per te`,
        body: p(
          `Ciao ${esc(input.nome)}, stai usando DenQr con il piano gratuito. Se vuoi QR dinamici da modificare anche dopo la stampa, statistiche complete, PDF pronti da stampare e più spazio, questo è il momento giusto.`,
          `Con il codice qui sotto hai <b>${esc(input.sconto)} di sconto${esc(input.durata)}</b> su qualsiasi piano a pagamento.`,
          `<span style="display:inline-block;margin-top:6px;padding:14px 26px;background:${BRAND.limePale};border:2px dashed ${BRAND.inkDeep};border-radius:16px;font-family:${DISPLAY};font-size:30px;font-weight:900;font-stretch:66%;letter-spacing:.06em;color:${BRAND.inkDeep}">${esc(input.codice)}</span>`,
          `Scegli il piano e inserisci il codice nella pagina di pagamento: lo sconto compare subito nel totale.`,
        ),
        cta: { label: 'Scegli il piano con lo sconto', url },
        hero: 'hero-coupon.png',
      }),
    });
  },

  /**
   * Piano regalato dallo staff. Parte col template pubblicato su Resend
   * (`RESEND_TEMPLATE_PIANO_REGALATO`, modificabile da resend.com senza
   * deploy) e, se Resend lo rifiuta, con l'HTML qui sotto: stesso testo,
   * stessa grafica (scripts/email-templates/build.py genera quello di Resend).
   */
  async planGifted(
    to: string,
    input: { nome: string; piano: string; scadenza: Date; daChi: string; giorni: number },
  ) {
    const data = dataLunga(input.scadenza);
    const durata = durataRegalo(input.giorni);
    const url = `${config.APP_URL}/dashboard`;
    await send({
      to,
      subject: `Ti abbiamo regalato il piano ${input.piano} di DenQr`,
      template: {
        id: config.RESEND_TEMPLATE_PIANO_REGALATO,
        variables: {
          NOME: input.nome,
          PIANO: input.piano,
          DURATA: durata,
          SCADENZA: data,
          DA_CHI: input.daChi,
        },
      },
      text: `Ciao ${input.nome}, ${input.daChi} del team DenQr ti ha regalato il piano ${input.piano} per ${durata}: è già attivo, senza carta di credito. Il regalo vale fino al ${data}. Dopo quella data, per continuare con il piano ${input.piano} basta scegliere un abbonamento; altrimenti il tuo account torna al piano gratuito e i tuoi QR Code restano dove sono. Vai alla dashboard: ${url}`,
      html: layout({
        title: `Un regalo per te: il piano ${esc(input.piano)}`,
        hero: 'hero-regalo.png',
        body: p(
          `Ciao ${esc(input.nome)}, <b>${esc(input.daChi)}</b> del team DenQr ti ha regalato il piano <b>${esc(input.piano)}</b> per <b>${durata}</b>. È già attivo sul tuo account, senza carta di credito.`,
          `Il regalo vale fino al <b>${data}</b>. Nel frattempo hai tutto quello che il piano ${esc(input.piano)} include: QR dinamici, statistiche complete e più spazio.`,
          `Dopo quella data, per continuare basta scegliere un abbonamento. Se non lo fai, l’account torna al piano gratuito: i tuoi QR Code restano dove sono.`,
        ),
        cta: { label: 'Vai alla dashboard', url },
      }),
    });
  },

  /** Il regalo finisce tra pochi giorni: invito a scegliere un piano per non perderlo. */
  async giftEndingSoon(to: string, input: { nome: string; piano: string; scadenza: Date; giorni: number }) {
    const data = dataLunga(input.scadenza);
    const quando = input.giorni <= 1 ? 'domani' : `tra ${input.giorni} giorni`;
    const url = `${config.APP_URL}/prezzi`;
    await send({
      to,
      subject: `Il tuo piano ${input.piano} in regalo finisce ${quando}`,
      text: `Ciao ${input.nome}, il piano ${input.piano} che ti abbiamo regalato finisce il ${data}. Per continuare a usarlo scegli un abbonamento: ${url}. Altrimenti l'account torna al piano gratuito.`,
      html: layout({
        title: `Il tuo regalo finisce ${quando}`,
        hero: 'hero-regalo.png',
        body: p(
          `Ciao ${esc(input.nome)}, il piano <b>${esc(input.piano)}</b> che ti abbiamo regalato finisce il <b>${data}</b>.`,
          `Per continuare a usarlo senza interruzioni scegli un abbonamento: ci vuole un minuto e tutto resta com’è. Se non lo fai, l’account torna al piano gratuito e le funzioni del piano ${esc(input.piano)} si fermano.`,
        ),
        cta: { label: 'Scegli il tuo piano', url },
      }),
    });
  },

  /**
   * Abbonamento a pagamento che finisce tra pochi giorni (annullato): parte una
   * settimana prima della fine del periodo, una sola volta (`scadenzaPianoService`).
   */
  async planExpiring(to: string, input: { nome: string; piano: string; scadenza: Date; giorni: number }) {
    const data = dataLunga(input.scadenza);
    const quando = input.giorni <= 1 ? 'domani' : `tra ${input.giorni} giorni`;
    const url = `${config.APP_URL}/dashboard/fatturazione`;
    await send({
      to,
      subject: `Il tuo piano DenQr ${input.piano} sta per scadere`,
      text: `Ciao ${input.nome}, il tuo piano ${input.piano} scade il ${data} (${quando}). Dopo quella data l'account torna al piano gratuito: i QR Code dinamici oltre la quota gratuita vengono sospesi, ma nessun dato viene cancellato. Per continuare senza interruzioni riattiva il piano: ${url}`,
      html: layout({
        title: 'Il tuo piano sta per scadere',
        hero: 'hero-scadenza.png',
        body: p(
          `Ciao ${esc(input.nome)}, il tuo piano <b>${esc(input.piano)}</b> scade il <b>${data}</b> (${quando}).`,
          `Dopo quella data l’account torna al piano gratuito: i QR Code dinamici oltre la quota gratuita vengono <b>sospesi</b>, e le funzioni del piano ${esc(input.piano)} si fermano. <b>Nessun dato viene cancellato</b>: riattivando il piano torna tutto subito attivo.`,
          `Per continuare senza interruzioni basta riattivare l’abbonamento: ci vuole un minuto.`,
        ),
        cta: { label: 'Riattiva il piano', url },
      }),
    });
  },

  /** Il regalo è finito: l'account è tornato al Free. */
  async giftEnded(to: string, input: { nome: string; piano: string }) {
    const url = `${config.APP_URL}/prezzi`;
    await send({
      to,
      subject: `Il regalo del piano ${input.piano} è terminato`,
      text: `Ciao ${input.nome}, il periodo in regalo del piano ${input.piano} è terminato e il tuo account è tornato al piano gratuito. I tuoi QR Code e i tuoi dati sono al sicuro. Per riavere il piano ${input.piano} scegli un abbonamento: ${url}`,
      html: layout({
        title: 'Il tuo regalo è terminato',
        body: p(
          `Ciao ${esc(input.nome)}, il periodo in regalo del piano <b>${esc(input.piano)}</b> è terminato e il tuo account è tornato al <b>piano gratuito</b>.`,
          `I tuoi QR Code e i tuoi dati sono al sicuro. Per riavere tutte le funzioni del piano ${esc(input.piano)} basta scegliere un abbonamento.`,
        ),
        cta: { label: `Continua con ${esc(input.piano)}`, url },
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
    const blocco = (r: (typeof input.risposte)[number]) =>
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;background:${BRAND.sage};border-radius:16px"><tr><td style="padding:16px 18px">
        ${r.punteggio ? `<p style="margin:0 0 10px;font-size:15px;font-weight:700;color:${BRAND.inkDeep}">Punteggio: ${esc(r.punteggio)}</p>` : ''}
        ${r.righe
          .slice(0, 30)
          .map(
            (x) =>
              `<p style="margin:0 0 8px;font-size:14px;line-height:20px;color:${BRAND.muted}">${esc(x.domanda)}<br><span style="font-size:16px;line-height:22px;color:${BRAND.ink};font-weight:600">${esc(x.risposta.slice(0, 600)) || '&mdash;'}</span></p>`,
          )
          .join('')}
      </td></tr></table>`;
    const una = input.totale === 1;
    const extra = input.totale > input.risposte.length ? p(`Ne vedi ${input.risposte.length} qui; le altre ${input.totale - input.risposte.length} sono nella dashboard.`) : '';
    await send({
      to,
      subject: una ? `Nuova risposta a “${input.modulo}”` : `${input.totale} nuove risposte a “${input.modulo}”`,
      text: `${una ? 'Nuova risposta' : `${input.totale} nuove risposte`} al modulo “${input.modulo}”. Aprile qui: ${input.url}`,
      html: layout({
        title: una ? 'Nuova risposta' : `${input.totale} nuove risposte`,
        body: p(`Qualcuno ha compilato il modulo <strong>${esc(input.modulo)}</strong>.`) + `<div style="margin:18px 0 0">${input.risposte.map(blocco).join('')}</div>` + extra,
        cta: { label: 'Apri le risposte', url: input.url },
      }),
    });
  },

  async scanAlert(to: string, qrName: string, scans: number) {
    await send({
      to,
      subject: `"${qrName}" ha superato ${scans} scansioni`,
      text: `Il QR Code "${qrName}" ha raggiunto ${scans} scansioni.`,
      html: layout({
        title: 'Nuova soglia raggiunta',
        body: p(`Il QR Code <b>${qrName}</b> ha raggiunto <b>${scans}</b> scansioni.`),
        cta: { label: 'Vedi le statistiche', url: `${config.APP_URL}/dashboard/analytics` },
      }),
    });
  },

  async teamInvitation(to: string, orgName: string, token: string) {
    const url = `${config.APP_URL}/invito?token=${token}`;
    await send({
      to,
      subject: `Invito a collaborare su ${orgName}`,
      text: `Sei stato invitato in ${orgName}: ${url}`,
      html: layout({
        title: 'Sei stato invitato',
        body: p(`Ti hanno invitato a collaborare nell’area di lavoro <b>${orgName}</b> su DenQr.`),
        cta: { label: 'Accetta invito', url },
      }),
    });
  },

  /**
   * Messaggio del modulo contatti, recapitato alla casella dello staff.
   * Il mittente resta no-reply@denqr.com (l'unico dominio che sappiamo
   * firmare con SPF/DKIM), ma `replyTo` punta a chi ha scritto: premendo
   * "Rispondi" si risponde davvero al cliente.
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
    await send({
      to,
      subject: `Richiesta #${numero} ricevuta: ${oggetto}`,
      text: `Ciao ${nome}, abbiamo ricevuto la tua richiesta #${numero} "${oggetto}". Ti rispondiamo il prima possibile.`,
      html: layout({
        title: `Richiesta #${numero} ricevuta`,
        body:
          `<p style="margin:0 0 12px">Ciao ${esc(nome)}, abbiamo ricevuto la tua richiesta:</p>` +
          `<p style="margin:0 0 16px;font-size:15px"><b>${esc(oggetto)}</b></p>` +
          `<p style="margin:0">Ti rispondiamo il prima possibile. Se hai un account DenQr, trovi la conversazione nella sezione Supporto della dashboard.</p>`,
        cta: { label: 'Vai al supporto', url: `${config.APP_URL}/dashboard/supporto` },
      }),
    });
  },

  /** Al cliente: risposta dello staff a un ticket. */
  async ticketRisposta(to: string, nome: string, numero: number, oggetto: string, testo: string, ticketId: string) {
    await send({
      to,
      replyTo: config.CONTACT_TO,
      subject: `Re: richiesta #${numero}: ${oggetto}`,
      text: `Ciao ${nome}, l'assistenza DenQr ha risposto alla tua richiesta #${numero}:\n\n${testo}\n\nRispondi da: ${config.APP_URL}/dashboard/supporto/${ticketId}`,
      html: layout({
        title: `Risposta alla richiesta #${numero}`,
        body:
          `<p style="margin:0 0 12px">Ciao ${esc(nome)}, l'assistenza DenQr ha risposto a <b>${esc(oggetto)}</b>:</p>` +
          `<div style="border-left:3px solid #9FE870;padding:2px 0 2px 14px;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(testo)}</div>`,
        cta: { label: 'Leggi e rispondi', url: `${config.APP_URL}/dashboard/supporto/${ticketId}` },
      }),
    });
  },

  /** Allo staff: alert rosso dal monitoraggio. */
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
