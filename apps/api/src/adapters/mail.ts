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
}

export interface Mailer {
  readonly driver: 'log' | 'smtp';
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
    await this.transport.sendMail({ from: config.MAIL_FROM, ...message });
  }
}

export const mailer: Mailer =
  config.MAIL_DRIVER === 'smtp' ? new SmtpMailer() : new LogMailer();
