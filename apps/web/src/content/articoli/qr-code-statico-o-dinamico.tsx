import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';
import type { Articolo } from './tipi';

const euro = (n: number) => n.toFixed(2).replace('.', ',');

function Corpo() {
  return (
    <>
      <p>
        Quando crei un QR Code online ti viene chiesto, prima o poi, se lo vuoi <strong>statico</strong> o{' '}
        <strong>dinamico</strong>. Il disegno è lo stesso: cambia quello che succede dopo la stampa.
        Questa guida spiega la differenza in due minuti e ti aiuta a scegliere senza ristampare
        niente a distanza di mesi.
      </p>

      <h2>Che cos’è un QR Code statico</h2>
      <p>
        In un QR Code statico l’informazione è <strong>scritta dentro il disegno</strong>: un indirizzo
        web, un testo, una password Wi-Fi. Chi lo inquadra legge direttamente quel contenuto.
      </p>
      <ul>
        <li>Funziona per sempre: non dipende da nessun servizio, nemmeno dal sito che lo ha creato.</li>
        <li>Non si può modificare. Se cambia l’indirizzo, il codice stampato è da buttare.</li>
        <li>Non si possono contare le scansioni, perché nessuno vede chi lo inquadra.</li>
        <li>Più il contenuto è lungo, più il disegno diventa fitto e difficile da leggere.</li>
      </ul>

      <h2>Che cos’è un QR Code dinamico</h2>
      <p>
        Un QR Code dinamico contiene un <strong>indirizzo breve</strong>, gestito dal servizio che lo crea.
        Quando qualcuno lo inquadra, passa da lì e viene mandato alla destinazione che hai scelto. La
        destinazione la puoi cambiare quando vuoi: il codice stampato resta lo stesso.
      </p>
      <ul>
        <li>Cambi il link, il menu o il file senza ristampare.</li>
        <li>Vedi quante scansioni ricevi, in quali giorni e a che ora, da quali paesi e da quali dispositivi.</li>
        <li>Il disegno resta semplice, perché dentro c’è solo un indirizzo breve.</li>
        <li>Puoi metterlo in pausa o impostare una scadenza.</li>
        <li>
          Dipende dal servizio che lo gestisce: se l’account viene chiuso, il codice smette di
          funzionare. Per questo conta chi scegli.
        </li>
      </ul>

      <h2>Le differenze, in breve</h2>
      <ul>
        <li><strong>Modificare dopo la stampa:</strong> statico no, dinamico sì.</li>
        <li><strong>Statistiche sulle scansioni:</strong> statico no, dinamico sì.</li>
        <li><strong>Funziona anche se il servizio chiude:</strong> statico sì, dinamico no.</li>
        <li><strong>Leggibilità:</strong> il dinamico ha un disegno più semplice, soprattutto con contenuti lunghi.</li>
        <li><strong>Costo:</strong> lo statico è gratis ovunque, il dinamico di solito ha dei limiti o un abbonamento.</li>
      </ul>

      <h2>Quale scegliere</h2>
      <p>Poniti una sola domanda: <strong>questo codice potrebbe dover cambiare dopo la stampa?</strong></p>
      <ul>
        <li>
          <strong>Dinamico</strong> per tutto ciò che si aggiorna o che vuoi misurare: menu di un
          ristorante, volantini e manifesti, biglietti da visita, packaging, campagne, eventi, link a
          un sito che potrebbe cambiare.
        </li>
        <li>
          <strong>Statico</strong> per contenuti che non cambieranno mai e che non ti serve misurare: la
          password del Wi-Fi di casa, un testo breve, un contatto personale, un’etichetta interna.
        </li>
      </ul>
      <p>
        Il dubbio tipico: “lo stampo su mille volantini”. Se ci sono mille copie in giro, scegli
        dinamico. Un errore nel link, scoperto dopo la stampa, con uno statico costa mille volantini.
      </p>

      <h2>Come capire se un QR Code è dinamico</h2>
      <p>
        Inquadralo e guarda l’indirizzo prima che si apra la pagina. Se è un indirizzo breve del
        servizio (qualcosa come <code>qr.denqr.com/abc123</code>) è dinamico. Se è direttamente il
        sito di destinazione, è statico.
      </p>

      <h2>Come funziona con DenQr</h2>
      <p>
        Con DenQr puoi creare QR Code statici senza limiti e senza abbonamento, e QR Code dinamici nel
        piano <strong>Free</strong> (fino a 3) o nei piani <strong>Starter</strong> (da {euro(PREZZI_SEO.starter.mese)} € al
        mese) e <strong>Pro</strong> (da {euro(PREZZI_SEO.pro.mese)} € al mese), che ne includono di più e tolgono il limite di
        scansioni. Se un piano scade, i QR Code dinamici oltre il limite del piano gratuito vengono messi
        in pausa, non cancellati, e tornano attivi quando riattivi il piano. I dettagli sono nella
        pagina <Link href="/prezzi">Prezzi</Link>.
      </p>
      <p>
        Puoi provare subito con un{' '}
        <Link href="/genera/sito-web">QR Code per un sito web</Link>: lo crei, lo stampi, e poi cambi la
        destinazione dalla dashboard quando ti serve.
      </p>
    </>
  );
}

export const qrCodeStaticoODinamico: Articolo = {
  slug: 'qr-code-statico-o-dinamico',
  titolo: 'QR Code statico o dinamico: cosa cambia e quale scegliere',
  descrizione:
    'Differenza tra QR Code statico e dinamico, in modo semplice: cosa si modifica dopo la stampa, come si contano le scansioni e quale scegliere.',
  pubblicato: '2026-10-23',
  minuti: 5,
  Corpo,
  domande: [
    {
      question: 'Posso trasformare un QR Code statico in dinamico?',
      answer:
        'No: il contenuto di uno statico è scritto dentro il disegno e non si cambia. Devi creare un nuovo QR Code dinamico e sostituire quello stampato.',
    },
    {
      question: 'Un QR Code dinamico smette di funzionare?',
      answer:
        'Funziona finché l’account e il piano che lo include sono attivi. Su DenQr, se il piano scade, il codice viene messo in pausa, non cancellato, e torna attivo riattivando il piano.',
    },
    {
      question: 'Come faccio a vedere quante persone scansionano il mio QR Code?',
      answer:
        'Solo con un QR Code dinamico: dalla dashboard vedi le scansioni nel tempo, i paesi, i dispositivi e gli orari. Uno statico non permette di contare nulla.',
    },
    {
      question: 'Quale scelgo per il Wi-Fi di casa?',
      answer:
        'Uno statico va benissimo: la password non cambia spesso e non serve contare le scansioni. Se la cambi, ristampi il foglio.',
    },
    {
      question: 'Il QR Code dinamico si legge peggio?',
      answer:
        'Al contrario: contiene solo un indirizzo breve, quindi il disegno è più semplice e si legge meglio di uno statico con un indirizzo lungo.',
    },
  ],
  cta: {
    titolo: 'Crea il tuo QR Code',
    accento: 'dinamico',
    testo: 'Cambi la destinazione quando vuoi e vedi le scansioni, senza ristampare.',
    label: 'Crea un QR Code dinamico',
    to: '/genera/sito-web',
  },
};
