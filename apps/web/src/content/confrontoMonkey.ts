/**
 * /confronto/qr-code-monkey: DenQr e QRCode Monkey a confronto.
 *
 * Solo fatti verificabili. Quelli su QRCode Monkey vengono dal suo sito
 * ufficiale (qrcode-monkey.com), letto il 30 ottobre 2026: se si aggiorna la
 * pagina, va riletto il loro sito e cambiata anche `VERIFICATO_IL`. Quelli su
 * DenQr vengono da `packages/db/src/plans.ts`. Nessun giudizio sul servizio
 * altrui oltre a quello che il servizio dichiara di sé.
 */

export const VERIFICATO_IL = '30 ottobre 2026';

/** Cella della tabella: `true`/`false` diventano una spunta o una croce. */
export type Cella = string | boolean;

export interface RigaConfronto {
  voce: string;
  monkey: Cella;
  denqr: Cella;
}

/** Righe della tabella; `{starter}` e `{pro}` diventano i prezzi mensili di `PREZZI_SEO`. */
export const RIGHE_CONFRONTO: RigaConfronto[] = [
  { voce: 'QR Code statici gratis, senza scadenza e senza limiti di scansione', monkey: true, denqr: true },
  { voce: 'Registrazione per scaricare', monkey: 'Non serve', denqr: 'Account gratuito' },
  { voce: 'Logo, colori, sfumature e forme dei moduli', monkey: true, denqr: true },
  { voce: 'Formati di download', monkey: 'PNG fino a 2000 px e SVG; PDF ed EPS senza logo né sfumature', denqr: 'PNG e SVG gratis; PDF con Starter, EPS con Pro' },
  { voce: 'QR dinamici (contenuto modificabile dopo la stampa)', monkey: 'No: rimanda a un servizio a pagamento separato', denqr: '3 con l’account gratuito, 12 con Starter, 100 con Pro' },
  { voce: 'Statistiche delle scansioni', monkey: 'No: rimanda a un servizio a pagamento separato', denqr: 'Sì, con i QR dinamici: giorni, dispositivi e città' },
  { voce: 'Pagine dietro al QR (menu, vCard con foto, PDF, più link)', monkey: 'No: questi tipi rimandano al servizio a pagamento', denqr: 'Sì: menu digitale, vCard, file e PDF, video, più link, App Store' },
  { voce: 'Dashboard per ritrovare e organizzare i codici', monkey: 'No: i codici non vengono salvati', denqr: 'Sì, con cartelle' },
  { voce: 'Moduli, quiz, votazioni e pagina personale', monkey: false, denqr: true },
  { voce: 'Prezzo', monkey: 'Gratis per i QR statici', denqr: 'Gratis; Starter {starter} €/mese, Pro {pro} €/mese' },
];

export const FAQ_MONKEY = [
  {
    question: 'QR Code Monkey è gratis?',
    answer: 'Sì: QRCode Monkey crea QR Code statici gratis, anche per uso commerciale, senza registrazione. I codici non scadono e non hanno limiti di scansione. Le funzioni in più, come QR dinamici e statistiche, rimandano a un servizio a pagamento separato.',
  },
  {
    question: 'I QR Code creati con QR Code Monkey scadono?',
    answer: 'No. Sono QR statici: il contenuto è scritto nel codice e non passa da un server, quindi funzionano per sempre. Per lo stesso motivo però non si possono modificare dopo la stampa.',
  },
  {
    question: 'QR Code Monkey ha i QR Code dinamici?',
    answer: 'No. Sul sito l’opzione «Statistics and Editability» e i tipi come PDF, video, App Store e galleria immagini rimandano alla registrazione a un altro prodotto a pagamento. Con DenQr i QR dinamici sono nello stesso account: 3 con il piano gratuito, di più con Starter e Pro.',
  },
  {
    question: 'Posso modificare un QR Code creato con QR Code Monkey?',
    answer: 'No: un QR statico non si può cambiare, bisogna crearne uno nuovo e ristamparlo. Se pensi che il link o i dati possano cambiare, crea un QR dinamico: il codice stampato resta lo stesso e la destinazione la modifichi dalla dashboard.',
  },
  {
    question: 'Qual è una buona alternativa a QR Code Monkey?',
    answer: 'Dipende da cosa ti serve. Se vuoi anche QR dinamici e statistiche senza passare a un altro servizio, DenQr fa le stesse cose per i QR statici (logo, colori, forme, PNG e SVG) e aggiunge QR modificabili, scansioni, menu digitale, vCard, file e pagine personali, tutto nello stesso account.',
  },
  {
    question: 'I QR Code che ho già creato con QR Code Monkey continuano a funzionare se passo a DenQr?',
    answer: 'Sì: sono statici e non dipendono da nessun servizio, quindi funzionano comunque. Con DenQr crei i codici nuovi; quelli già stampati puoi lasciarli dove sono.',
  },
];
