import nodemailer from 'nodemailer';
import { config } from '../config.js';

/**
 * Invio email transazionali.
 * `log` stampa il messaggio in console con i link cliccabili: in sviluppo è
 * sufficiente per verificare l'account, senza dipendere da un server SMTP.
 */
export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  /**
   * Indirizzo a cui va la risposta quando è diverso dal mittente. Serve al
   * modulo contatti: l'email parte da no-reply@denqr.com (l'unico dominio che
   * possiamo firmare), ma premendo "Rispondi" si scrive a chi ha compilato.
   */
  replyTo?: string;
  /**
   * Template pubblicato su Resend (id o alias) con le sue variabili. Solo il
   * driver `resend` lo usa: se Resend lo rifiuta (non pubblicato, alias
   * sbagliato, variabile mancante) l'email parte comunque con `html`/`text`.
   * Gli altri driver mandano sempre `html`/`text`.
   */
  template?: { id: string; variables: Record<string, string> };
}

export interface Mailer {
  readonly driver: 'log' | 'smtp' | 'resend';
  send(message: MailMessage): Promise<void>;
}

class LogMailer implements Mailer {
  readonly driver = 'log' as const;

  async send(message: MailMessage): Promise<void> {
    const links = [...message.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    console.log(
      [
        '',
        '┌──────────────────────────── EMAIL ────────────────────────────',
        `│ A:       ${message.to}`,
        ...(message.replyTo ? [`│ Rispondi a: ${message.replyTo}`] : []),
        `│ Oggetto: ${message.subject}`,
        ...message.text.split('\n').map((line) => `│ ${line}`),
        ...(links.length ? ['│', ...links.map((l) => `│ 🔗 ${l}`)] : []),
        '└───────────────────────────────────────────────────────────────',
        '',
      ].join('\n'),
    );
  }
}

class SmtpMailer implements Mailer {
  readonly driver = 'smtp' as const;
  private readonly transport = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_SECURE,
    auth: config.SMTP_USER
      ? { user: config.SMTP_USER, pass: config.SMTP_PASSWORD }
      : undefined,
  });

  async send(message: MailMessage): Promise<void> {
    const { replyTo, template: _template, ...rest } = message;
    await this.transport.sendMail({ from: config.MAIL_FROM, replyTo, ...rest });
  }
}

/**
 * Invio via API HTTP di Resend (https://api.resend.com). Usa la porta 443,
 * che nessun host blocca — a differenza delle porte SMTP (25/465/587), spesso
 * filtrate in uscita su Railway, Render e simili.
 */
class ResendMailer implements Mailer {
  readonly driver = 'resend' as const;

  async send(message: MailMessage): Promise<void> {
    if (message.template) {
      try {
        await this.post({
          from: config.MAIL_FROM,
          to: [message.to],
          subject: message.subject,
          template: message.template,
          ...(message.replyTo ? { reply_to: [message.replyTo] } : {}),
        });
        return;
      } catch (error) {
        console.warn(
          `[mail] template Resend "${message.template.id}" non usabile, invio con l'HTML del codice:`,
          (error as Error).message,
        );
      }
    }
    await this.post({
      from: config.MAIL_FROM,
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(message.replyTo ? { reply_to: [message.replyTo] } : {}),
    });
  }

  private async post(body: Record<string, unknown>): Promise<void> {
    // La chiave API di Resend può stare in RESEND_API_KEY o, per riuso, nella
    // stessa SMTP_PASSWORD già impostata quando si usava il driver smtp.
    const apiKey = config.RESEND_API_KEY ?? config.SMTP_PASSWORD ?? '';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Resend ${res.status}: ${detail}`);
    }
  }
}

function creaMailer(): Mailer {
  switch (config.MAIL_DRIVER) {
    case 'resend':
      return new ResendMailer();
    case 'smtp':
      return new SmtpMailer();
    default:
      return new LogMailer();
  }
}

export const mailer: Mailer = creaMailer();
