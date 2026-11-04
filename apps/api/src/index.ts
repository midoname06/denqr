import { initSentry, segnalaErrore } from './lib/sentry.js';
import { buildServer } from './server.js';
import { config } from './config.js';
import { cache } from './adapters/cache.js';
import { storage } from './adapters/storage.js';
import { mailer } from './adapters/mail.js';
import { billing } from './adapters/billing.js';
import { syncPlans } from '@qrv/db';
import { backupAutomaticoSeServe } from './services/backupService.js';
import { pulisciAuditVecchi } from './lib/audit.js';
import { controllaDestinazioniQr, notificaAlertRossi } from './services/monitoraggioService.js';
import { gestisciScadenzaPianoGratuito } from './services/scadenzaGratuitoService.js';
import { gestisciRegali } from './services/regaloService.js';
import { gestisciScadenzaFile } from './services/scadenzaFileService.js';
import { gestisciScadenzaQr } from './services/scadenzaQrService.js';
import { avvisaPianiInScadenza } from './services/scadenzaPianoService.js';
import { notificaRisposteModuli } from './services/notificaModuliService.js';
import { notificaIdee } from './services/notificaIdeeService.js';
import { notificaMessaggiLost, pulisciMessaggiLost } from './services/notificaLostService.js';
import { allineaVotazioni, inviaCodiciVoto, pulisciCodiciVoto } from './services/votazioniService.js';
import { svuotaCestinoScaduto } from './services/cestinoService.js';
import { applicaConservazioneDati } from './services/conservazioneDatiService.js';
import { allineaIdeaLabAlPiano } from './services/idealabPianoService.js';
import { avvisaPicchiScansioni, inviaReportSettimanali } from './services/notificheService.js';
import { inviaCampagnaCoupon } from './services/campagnaCouponService.js';
import { consegnaWebhook, pulisciEventiVecchi } from './services/webhookService.js';

// Prima di tutto il resto: gli errori di avvio devono già finire su Sentry.
initSentry();

const app = await buildServer();

// I piani sono definiti nel codice (packages/db/src/plans.ts): all'avvio la
// tabella viene allineata, così un cambio di prezzo o di limite arriva in
// produzione con il deploy, senza un seed da lanciare a mano.
try {
  const n = await syncPlans();
  app.log.info(`piani allineati: ${n}`);
} catch (error) {
  app.log.error({ error }, 'allineamento piani fallito (si continua con quelli in tabella)');
  segnalaErrore(error, { tag: 'avvio' });
}

try {
  await app.listen({ port: config.PORT, host: '0.0.0.0' });
  app.log.info(
    `API pronta su ${config.API_URL}  ·  cache=${cache.driver} storage=${storage.driver} mail=${mailer.driver} billing=${billing.driver}`,
  );
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

// Backup automatico giornaliero: controlla ogni ora, agisce se l'ultimo ha
// più di 24 ore (così un riavvio non ne crea uno in più).
void backupAutomaticoSeServe(app.log);
setInterval(() => void backupAutomaticoSeServe(app.log), 60 * 60 * 1000).unref();

// Registro attività: si tengono 180 giorni, il resto va via una volta al giorno.
const pulizia = () =>
  pulisciAuditVecchi()
    .then((n) => n > 0 && app.log.info(`registro attività: eliminate ${n} righe vecchie`))
    .catch((error) => {
      app.log.error({ error }, 'pulizia registro attività fallita');
      segnalaErrore(error, { tag: 'job' });
    });
void pulizia();
setInterval(() => void pulizia(), 24 * 60 * 60 * 1000).unref();

// Monitoraggio: destinazioni dei QR ogni 6 ore (il primo giro 2 minuti dopo
// l'avvio, per non pesare sul boot), alert rossi via email ogni 15 minuti.
setTimeout(() => void controllaDestinazioniQr(app.log), 2 * 60 * 1000).unref();
setInterval(() => void controllaDestinazioniQr(app.log), 6 * 60 * 60 * 1000).unref();
setInterval(() => void notificaAlertRossi(app.log), 15 * 60 * 1000).unref();

// Piano gratuito: avviso a 7 giorni dalla scadenza, poi eliminazione. Una
// volta al giorno, il primo giro 5 minuti dopo l'avvio.
setTimeout(() => void gestisciScadenzaPianoGratuito(app.log), 5 * 60 * 1000).unref();
setInterval(() => void gestisciScadenzaPianoGratuito(app.log), 24 * 60 * 60 * 1000).unref();

// Piani in regalo: promemoria 3 giorni prima della fine, poi ritorno al Free.
// Ogni ora, così la scadenza scatta al massimo un'ora dopo la data promessa.
setTimeout(() => void gestisciRegali(app.log), 6 * 60 * 1000).unref();
// File del piano Free: scadenza, avviso via email, poi eliminazione. Ogni ora.
setTimeout(() => void gestisciScadenzaFile(app.log), 8 * 60 * 1000).unref();
setInterval(() => void gestisciScadenzaFile(app.log), 60 * 60 * 1000).unref();
// QR dinamici del piano Free: 6 mesi, avviso via email, poi "scaduto" (tornano attivi passando a pagamento). Ogni ora.
setTimeout(() => void gestisciScadenzaQr(app.log), 9 * 60 * 1000).unref();
setInterval(() => void gestisciScadenzaQr(app.log), 60 * 60 * 1000).unref();
setInterval(() => void gestisciRegali(app.log), 60 * 60 * 1000).unref();
// Abbonamenti a pagamento che finiscono entro 7 giorni: un avviso per periodo. Ogni ora.
setTimeout(() => void avvisaPianiInScadenza(app.log), 10 * 60 * 1000).unref();
setInterval(() => void avvisaPianiInScadenza(app.log), 60 * 60 * 1000).unref();

// Impostazioni → Notifiche: picchi di scansioni e report del lunedì. Ogni ora.
setTimeout(() => void avvisaPicchiScansioni(app.log), 12 * 60 * 1000).unref();
setInterval(() => void avvisaPicchiScansioni(app.log), 60 * 60 * 1000).unref();
setTimeout(() => void inviaReportSettimanali(app.log), 14 * 60 * 1000).unref();
setInterval(() => void inviaReportSettimanali(app.log), 60 * 60 * 1000).unref();

// DenQr Form: email a ogni risposta, ogni minuto.
setInterval(() => void notificaRisposteModuli(app.log), 60 * 1000).unref();
/* DenQr IdeaLab: email ai partecipanti (ricevuta, approvata, rifiutata). */
setInterval(() => void notificaIdee(app.log), 60 * 1000).unref();
/* DenQr Lost: email al proprietario per i messaggi nuovi (ogni minuto) e messaggi eliminati dopo 12 mesi (una volta al giorno). */
setInterval(() => void notificaMessaggiLost(app.log), 60 * 1000).unref();
setInterval(() => void pulisciMessaggiLost(app.log), 24 * 60 * 60 * 1000).unref();
/* DenQr Vote: codici di verifica (ogni 5 secondi: chi vota aspetta), chiusure alla data e limiti del piano (ogni 5 minuti), codici vecchi (ogni giorno). */
setInterval(() => void inviaCodiciVoto(app.log), 5 * 1000).unref();
setInterval(() => void allineaVotazioni(app.log), 5 * 60 * 1000).unref();
setInterval(() => void pulisciCodiciVoto(app.log), 24 * 60 * 60 * 1000).unref();

// Cestino: i QR lasciati lì più di 30 giorni si eliminano per sempre. Ogni ora.
setTimeout(() => void svuotaCestinoScaduto(app.log), 16 * 60 * 1000).unref();
setInterval(() => void svuotaCestinoScaduto(app.log), 60 * 60 * 1000).unref();

// Tempi di conservazione della Privacy Policy (accessi, sessioni, IP del registro, ticket chiusi). Ogni giorno.
setTimeout(() => void applicaConservazioneDati(app.log), 21 * 60 * 1000).unref();
setInterval(() => void applicaConservazioneDati(app.log), 24 * 60 * 60 * 1000).unref();

// DenQr IdeaLab: dopo un passaggio a un piano inferiore, archivia gli spazi in più. Ogni ora.
setTimeout(() => void allineaIdeaLabAlPiano(app.log), 11 * 60 * 1000).unref();
setInterval(() => void allineaIdeaLabAlPiano(app.log), 60 * 60 * 1000).unref();

// Webhook in uscita: consegne ogni minuto; eventi più vecchi di 30 giorni via una volta al giorno.
setInterval(() => void consegnaWebhook(app.log), 60 * 1000).unref();
setInterval(
  () =>
    void pulisciEventiVecchi().catch((error) => {
      app.log.error({ error }, 'pulizia eventi fallita');
      segnalaErrore(error, { tag: 'job' });
    }),
  24 * 60 * 60 * 1000,
).unref();

// Campagna coupon ai piani gratuiti: una volta al giorno, 10 minuti dopo l'avvio.
setTimeout(() => void inviaCampagnaCoupon(app.log), 10 * 60 * 1000).unref();
setInterval(() => void inviaCampagnaCoupon(app.log), 24 * 60 * 60 * 1000).unref();

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    app.log.info('arresto in corso…');
    await app.close();
    await cache.close();
    process.exit(0);
  });
}
