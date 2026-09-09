import { config } from '../config.js';
import { mailer, type MailMessage } from '../adapters/mail.js';

/**
 * Template delle email transazionali. HTML volutamente semplice e inline:
 * i client di posta non gestiscono bene CSS esterno.
 */

const BRAND = { navy: '#0C1B29', yellow: '#FDB312', muted: '#64748B' };

function layout(title: string, body: string, cta?: { label: string; url: string }): string {
  return `<!doctype html><html lang="it"><body style="margin:0;background:#FBFBFB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:${BRAND.navy}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:520px;background:#fff;border:1px solid #EDEEF0;border-radius:12px;overflow:hidden">
        <tr><td style="background:${BRAND.navy};padding:20px 28px">
          <span style="color:#fff;font-size:18px;font-weight:800;letter-spacing:-0.01em">QR<span style="color:${BRAND.yellow}">·</span>VERIFY</span>
        </td></tr>
        <tr><td style="padding:28px">
          <h1 style="margin:0 0 12px;font-size:20px;font-weight:800">${title}</h1>
          <div style="font-size:14px;line-height:1.6;color:#334155">${body}</div>
          ${
            cta
              ? `<div style="margin-top:24px"><a href="${cta.url}" style="display:inline-block;background:${BRAND.yellow};color:${BRAND.navy};text-decoration:none;font-weight:700;font-size:13px;letter-spacing:0.04em;text-transform:uppercase;padding:14px 28px;border-radius:999px">${cta.label}</a></div>
                 <p style="margin-top:20px;font-size:12px;color:${BRAND.muted}">Se il pulsante non funziona, copia questo indirizzo nel browser:<br><span style="word-break:break-all">${cta.url}</span></p>`
              : ''
          }
        </td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #EDEEF0;font-size:12px;color:${BRAND.muted}">
          Hai ricevuto questa email perché esiste un account DenQr collegato a questo indirizzo.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

async function send(message: MailMessage): Promise<void> {
  await mailer.send(message);
}

export const emails = {
  async verifyEmail(to: string, name: string, token: string) {
    const url = `${config.APP_URL}/verifica-email?token=${token}`;
    await send({
      to,
      subject: 'Conferma il tuo indirizzo email',
      text: `Ciao ${name}, conferma il tuo indirizzo email: ${url}`,
      html: layout(
        `Ciao ${name},`,
        'Benvenuto in DenQr. Conferma il tuo indirizzo email per attivare i QR Code dinamici e le statistiche.',
        { label: 'Conferma email', url },
      ),
    });
  },

  async resetPassword(to: string, name: string, token: string) {
    const url = `${config.APP_URL}/reimposta-password?token=${token}`;
    await send({
      to,
      subject: 'Reimposta la tua password',
      text: `Ciao ${name}, reimposta la password: ${url} (valido 1 ora)`,
      html: layout(
        `Ciao ${name},`,
        'Abbiamo ricevuto una richiesta di reimpostazione della password. Il link è valido per un’ora. Se non sei stato tu, ignora questa email.',
        { label: 'Reimposta password', url },
      ),
    });
  },

  async welcome(to: string, name: string) {
    await send({
      to,
      subject: 'Benvenuto in DenQr',
      text: `Ciao ${name}, il tuo account è attivo. Crea il tuo primo QR Code: ${config.APP_URL}/dashboard`,
      html: layout(
        `Account attivo, ${name}!`,
        'Puoi creare QR Code statici illimitati e fino a 3 QR dinamici tracciabili con il piano Free.',
        { label: 'Vai alla dashboard', url: `${config.APP_URL}/dashboard` },
      ),
    });
  },

  async quotaAlmostReached(to: string, used: number, limit: number) {
    await send({
      to,
      subject: 'Stai per esaurire i QR Code dinamici',
      text: `Hai usato ${used} dei ${limit} QR dinamici del tuo piano.`,
      html: layout(
        'Quota quasi esaurita',
        `Hai usato <b>${used}</b> dei <b>${limit}</b> QR Code dinamici inclusi nel tuo piano. Passa a un piano superiore per continuare a crearne.`,
        { label: 'Vedi i piani', url: `${config.APP_URL}/prezzi` },
      ),
    });
  },

  async paymentSucceeded(to: string, planName: string, amount: string) {
    await send({
      to,
      subject: `Pagamento ricevuto — piano ${planName}`,
      text: `Abbiamo ricevuto il pagamento di ${amount} per il piano ${planName}.`,
      html: layout(
        'Pagamento ricevuto',
        `Abbiamo registrato il pagamento di <b>${amount}</b> per il piano <b>${planName}</b>. Trovi la fattura nella sezione Fatturazione.`,
        { label: 'Vai alla fatturazione', url: `${config.APP_URL}/dashboard/fatturazione` },
      ),
    });
  },

  async paymentFailed(to: string, planName: string) {
    await send({
      to,
      subject: 'Pagamento non riuscito',
      text: `Il pagamento del piano ${planName} non è andato a buon fine.`,
      html: layout(
        'Pagamento non riuscito',
        `Non siamo riusciti ad addebitare il rinnovo del piano <b>${planName}</b>. Aggiorna il metodo di pagamento per evitare la sospensione dei QR dinamici.`,
        { label: 'Aggiorna pagamento', url: `${config.APP_URL}/dashboard/fatturazione` },
      ),
    });
  },

  async subscriptionExpired(to: string, planName: string) {
    await send({
      to,
      subject: 'Abbonamento scaduto',
      text: `Il piano ${planName} è scaduto. I dati restano al sicuro.`,
      html: layout(
        'Abbonamento scaduto',
        `Il piano <b>${planName}</b> è terminato. I QR Code dinamici oltre la quota gratuita sono stati sospesi, ma <b>nessun dato è stato cancellato</b>: riattivando l’abbonamento tornano subito attivi.`,
        { label: 'Riattiva il piano', url: `${config.APP_URL}/prezzi` },
      ),
    });
  },

  async scanAlert(to: string, qrName: string, scans: number) {
    await send({
      to,
      subject: `"${qrName}" ha superato ${scans} scansioni`,
      text: `Il QR Code "${qrName}" ha raggiunto ${scans} scansioni.`,
      html: layout(
        'Nuova soglia raggiunta',
        `Il QR Code <b>${qrName}</b> ha raggiunto <b>${scans}</b> scansioni.`,
        { label: 'Vedi le statistiche', url: `${config.APP_URL}/dashboard/analytics` },
      ),
    });
  },

  async teamInvitation(to: string, orgName: string, token: string) {
    const url = `${config.APP_URL}/invito?token=${token}`;
    await send({
      to,
      subject: `Invito a collaborare su ${orgName}`,
      text: `Sei stato invitato in ${orgName}: ${url}`,
      html: layout(
        'Sei stato invitato',
        `Ti hanno invitato a collaborare nell’area di lavoro <b>${orgName}</b> su DenQr.`,
        { label: 'Accetta invito', url },
      ),
    });
  },
};
