import { config } from '../config.js';
import { mailer, type MailMessage } from '../adapters/mail.js';

/**
 * Template delle email transazionali. HTML volutamente semplice e inline:
 * i client di posta non gestiscono bene CSS esterno.
 */

/* Stile del sito (design system Wise): sabbia, card bianca da 24px, titolo
   Archivo 900 compresso, pulsante lime, footer nero-oliva. Uguale ai template
   lifecycle su Resend (scripts/email-templates/build.py). */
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
const DISPLAY = "'Archivo','Arial Narrow','Helvetica Neue',Arial,sans-serif";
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

function layout({ title, body, cta, hero }: LayoutOptions): string {
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,900&family=Inter:wght@400;600&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:${BRAND.sage};font-family:${TEXT};color:${BRAND.ink}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.sage}">
    <tr><td align="center" style="padding:32px 12px 40px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
        <tr><td style="padding:0 6px 20px">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td valign="middle"><img src="${ASSET('logo-mark-lime.png')}" width="32" height="32" alt="" style="display:block;border:0;border-radius:9px"></td>
            <td valign="middle" style="padding-left:10px;font-family:${DISPLAY};font-size:26px;font-weight:900;font-stretch:66%;color:${BRAND.ink}">Den<span style="color:${BRAND.inkDeep}">Qr</span></td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#ffffff;border-radius:24px;overflow:hidden">
          ${
            hero
              ? `<img src="${ASSET(hero)}" width="560" alt="" style="display:block;border:0;width:100%;max-width:560px;height:auto;border-radius:24px 24px 0 0">`
              : ''
          }
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:${hero ? '8px' : '36px'} 40px 40px">
            <h1 style="margin:0 0 18px;font-family:${DISPLAY};font-size:36px;line-height:34px;font-weight:900;font-stretch:66%;letter-spacing:-0.3px;text-transform:uppercase;color:${BRAND.ink}">${title}</h1>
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
        <tr><td style="padding-top:12px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.ink};border-radius:24px"><tr>
            <td style="padding:28px 40px;font-size:13px;line-height:20px;color:#B8BCB4">
              <div style="font-family:${DISPLAY};font-size:22px;font-weight:900;font-stretch:66%;color:#ffffff">Den<span style="color:${BRAND.lime}">Qr</span></div>
              <p style="margin:10px 0 0">Hai ricevuto questa email perché esiste un account DenQr collegato a questo indirizzo.</p>
              <p style="margin:10px 0 0">&copy; ${new Date().getFullYear()} DenQr &middot; <a href="${config.APP_URL}" style="color:#ffffff;text-decoration:none">denqr.com</a></p>
            </td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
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
