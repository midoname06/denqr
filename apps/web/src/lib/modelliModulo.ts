import type { DenqrFormData, FormField } from '@qrv/core';

/**
 * Modelli pronti per DenQr Form: moduli già scritti da cui partire. Ogni
 * modello è un `DenqrFormData` completo; chi lo sceglie lo trova nell'editor e
 * lo cambia come vuole. Testi in italiano, nessun dato inventato.
 */
export interface ModelloModulo {
  id: string;
  nome: string;
  categoria: 'Eventi' | 'Feedback' | 'Prenotazioni' | 'Lavoro' | 'Sondaggi';
  descrizione: string;
  dati: DenqrFormData;
}

const c = (id: string, kind: FormField['kind'], label: string, extra: Partial<FormField> = {}): FormField => ({
  id,
  kind,
  label,
  required: false,
  options: [],
  ...extra,
});

const base = { submitLabel: 'Invia', accent: '#163300', bgColor: '#E8EBE6', headerType: 'pieno' as const, headerColor: '#163300', logo: '', headerImage: '', backdrop: '' };

export const MODELLI_MODULO: ModelloModulo[] = [
  {
    id: 'iscrizione-evento',
    nome: 'Iscrizione a un evento',
    categoria: 'Eventi',
    descrizione: 'Nome, contatti, sessione scelta e richieste particolari.',
    dati: {
      ...base,
      title: 'Iscrizione all’evento',
      description: 'Compila il modulo per riservare il tuo posto. Ti confermiamo via email.',
      submitLabel: 'Iscriviti',
      thanksTitle: 'Sei iscritto!',
      thanksText: 'Ti abbiamo registrato. Riceverai una conferma via email.',
      fields: [
        c('nome', 'nome', 'Nome e cognome', { required: true }),
        c('email', 'email', 'Email', { required: true }),
        c('tel', 'telefono', 'Telefono'),
        c('sess', 'scelta', 'A quale sessione partecipi?', { required: true, options: ['Mattina', 'Pomeriggio', 'Tutto il giorno'] }),
        c('ospiti', 'numero', 'Quante persone vengono con te?', { placeholder: '0' }),
        c('esig', 'paragrafo', 'Allergie o esigenze particolari', { help: 'Facoltativo' }),
      ],
    },
  },
  {
    id: 'feedback-cliente',
    nome: 'Feedback dei clienti',
    categoria: 'Feedback',
    descrizione: 'Valutazione a stelle, cosa è piaciuto e cosa migliorare.',
    dati: {
      ...base,
      title: 'Com’è andata?',
      description: 'Ci servono due minuti: la tua opinione ci aiuta a migliorare.',
      thanksTitle: 'Grazie del tuo parere!',
      thanksText: 'Leggiamo ogni risposta con attenzione.',
      fields: [
        c('voto', 'stelle', 'Come valuti la tua esperienza?', { required: true }),
        c('sod', 'scelta', 'Quanto sei soddisfatto?', { required: true, options: ['Molto soddisfatto', 'Soddisfatto', 'Poco soddisfatto', 'Insoddisfatto'] }),
        c('piaciuto', 'paragrafo', 'Cosa ti è piaciuto di più?'),
        c('migl', 'paragrafo', 'Cosa possiamo migliorare?'),
        c('rit', 'scelta', 'Torneresti da noi?', { options: ['Sì', 'Forse', 'No'] }),
        c('email', 'email', 'Email', { help: 'Solo se vuoi che ti rispondiamo' }),
      ],
    },
  },
  {
    id: 'prenotazione-tavolo',
    nome: 'Prenotazione di un tavolo',
    categoria: 'Prenotazioni',
    descrizione: 'Data, orario, numero di persone e contatto.',
    dati: {
      ...base,
      title: 'Prenota un tavolo',
      description: 'Scegli giorno e orario: ti confermiamo appena possibile.',
      submitLabel: 'Richiedi la prenotazione',
      thanksTitle: 'Richiesta inviata',
      thanksText: 'Ti contatteremo per confermare la prenotazione.',
      fields: [
        c('nome', 'nome', 'Nome e cognome', { required: true }),
        c('tel', 'telefono', 'Telefono', { required: true }),
        c('data', 'data', 'Data', { required: true }),
        c('ora', 'ora', 'Orario', { required: true }),
        c('pers', 'tendina', 'Quante persone?', { required: true, options: ['1', '2', '3', '4', '5', '6', '7', '8 o più'], placeholder: 'Seleziona…' }),
        c('note', 'paragrafo', 'Note', { help: 'Facoltativo: seggiolone, intolleranze, occasione speciale' }),
      ],
    },
  },
  {
    id: 'richiesta-preventivo',
    nome: 'Richiesta di preventivo',
    categoria: 'Prenotazioni',
    descrizione: 'Contatti, tipo di servizio e descrizione della richiesta.',
    dati: {
      ...base,
      title: 'Richiedi un preventivo',
      description: 'Raccontaci cosa ti serve: ti rispondiamo entro un giorno lavorativo.',
      submitLabel: 'Invia la richiesta',
      thanksTitle: 'Richiesta ricevuta',
      thanksText: 'Ti scriveremo presto con una proposta.',
      fields: [
        c('nome', 'nome', 'Nome e cognome', { required: true }),
        c('email', 'email', 'Email', { required: true }),
        c('tel', 'telefono', 'Telefono'),
        c('serv', 'tendina', 'Di cosa hai bisogno?', { required: true, options: ['Servizio A', 'Servizio B', 'Servizio C', 'Altro'], placeholder: 'Seleziona…' }),
        c('desc', 'paragrafo', 'Descrivi la tua richiesta', { required: true }),
        c('quando', 'data', 'Entro quando ti serve?', { help: 'Facoltativo' }),
      ],
    },
  },
  {
    id: 'candidatura',
    nome: 'Candidatura di lavoro',
    categoria: 'Lavoro',
    descrizione: 'Dati di contatto, ruolo, disponibilità e presentazione.',
    dati: {
      ...base,
      title: 'Candidati con noi',
      description: 'Compila il modulo: leggiamo ogni candidatura.',
      submitLabel: 'Invia la candidatura',
      thanksTitle: 'Candidatura inviata',
      thanksText: 'Ti contatteremo se il tuo profilo è in linea con la posizione.',
      fields: [
        c('s1', 'sezione', 'I tuoi dati'),
        c('nome', 'nome', 'Nome e cognome', { required: true }),
        c('email', 'email', 'Email', { required: true }),
        c('tel', 'telefono', 'Telefono', { required: true }),
        c('s2', 'sezione', 'La candidatura'),
        c('ruolo', 'tendina', 'Per quale ruolo ti candidi?', { required: true, options: ['Ruolo 1', 'Ruolo 2', 'Ruolo 3'], placeholder: 'Seleziona…' }),
        c('disp', 'data', 'Da quando sei disponibile?'),
        c('pres', 'paragrafo', 'Presentati in poche righe', { required: true }),
        c('link', 'testo', 'Link al tuo profilo o portfolio', { help: 'Facoltativo' }),
      ],
    },
  },
  {
    id: 'sondaggio-rapido',
    nome: 'Sondaggio rapido',
    categoria: 'Sondaggi',
    descrizione: 'Poche domande a scelta e un commento libero.',
    dati: {
      ...base,
      title: 'Il tuo parere conta',
      description: 'Tre domande veloci, nessun dato personale.',
      submitLabel: 'Invia il sondaggio',
      thanksTitle: 'Grazie!',
      thanksText: 'Le tue risposte sono anonime.',
      fields: [
        c('q1', 'scelta', 'Con che frequenza ci scegli?', { required: true, options: ['Ogni settimana', 'Ogni mese', 'Qualche volta all’anno', 'È la prima volta'] }),
        c('q2', 'multipla', 'Cosa apprezzi di più?', { options: ['Qualità', 'Prezzo', 'Servizio', 'Posizione', 'Altro'] }),
        c('q3', 'stelle', 'Quanto ci consiglieresti a un amico?'),
        c('q4', 'paragrafo', 'Vuoi aggiungere qualcosa?'),
      ],
    },
  },
  {
    id: 'contatto',
    nome: 'Richiesta di contatto',
    categoria: 'Feedback',
    descrizione: 'Il modulo più semplice: nome, email e messaggio.',
    dati: {
      ...base,
      title: 'Scrivici',
      description: 'Lasciaci un messaggio: ti rispondiamo il prima possibile.',
      submitLabel: 'Invia il messaggio',
      thanksTitle: 'Messaggio inviato',
      thanksText: 'Ti risponderemo il prima possibile.',
      fields: [
        c('nome', 'nome', 'Nome e cognome', { required: true }),
        c('email', 'email', 'Email', { required: true }),
        c('msg', 'paragrafo', 'Messaggio', { required: true }),
      ],
    },
  },
];

export const modelloModulo = (id: string | null | undefined) => MODELLI_MODULO.find((m) => m.id === id) ?? null;
