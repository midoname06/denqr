import Link from '@/components/i18n/Link';
import type { Articolo } from './tipi';

function Corpo() {
  return (
    <>
      <p>
        Un QR Code sul biglietto da visita fa quello che un biglietto di carta non sa fare: chi lo
        inquadra ottiene i tuoi recapiti già pronti sul telefono, senza ricopiare numeri e indirizzi. Il
        tipo di QR Code che serve si chiama <strong>vCard</strong>, dal nome del formato standard dei
        contatti che iPhone e Android capiscono da soli.
      </p>
      <p>
        In questa guida vedi come crearlo, quali dati metterci, come scegliere tra la versione fissa e
        quella aggiornabile, e come stamparlo perché si legga sempre.
      </p>

      <h2>Due modi di fare un QR Code per il biglietto da visita</h2>
      <h3>vCard statica: il contatto è dentro il codice</h3>
      <p>
        I tuoi dati sono scritti nel disegno. Chi inquadra il codice vede la scheda del contatto e la
        salva in rubrica con un tocco.
      </p>
      <ul>
        <li>Funziona per sempre e non dipende da nessun servizio.</li>
        <li>Non si può modificare: se cambi numero o ruolo, il codice stampato resta quello vecchio.</li>
        <li>Più campi inserisci, più il disegno diventa fitto e difficile da leggere su un biglietto piccolo.</li>
      </ul>
      <h3>vCard dinamica: una pagina profilo che puoi aggiornare</h3>
      <p>
        Il codice contiene un indirizzo breve che apre una pagina con i tuoi dati e i tuoi link. Tu puoi
        cambiare la pagina quando vuoi, anche dopo aver stampato i biglietti.
      </p>
      <ul>
        <li>Aggiorni telefono, ruolo, sito e social senza ristampare.</li>
        <li>Il disegno resta semplice, quindi si legge meglio.</li>
        <li>Vedi quante volte il codice viene scansionato.</li>
        <li>Dipende dal servizio: il codice funziona finché l’account è attivo.</li>
      </ul>
      <p>
        Se stampi molti biglietti, o se il tuo ruolo e i tuoi recapiti possono cambiare, scegli la
        versione <strong>dinamica</strong>. Se sono pochi biglietti e i dati sono quelli di sempre, la
        statica basta. Per capire meglio la differenza c’è la guida{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code statico o dinamico</Link>.
      </p>

      <h2>Quali dati mettere</h2>
      <p>
        Il biglietto è piccolo e l’attenzione è poca: metti ciò che serve a farsi richiamare.
      </p>
      <ul>
        <li><strong>Nome e cognome</strong>, e se serve il ruolo e l’azienda.</li>
        <li><strong>Un telefono</strong> (quello su cui vuoi essere chiamato davvero) e <strong>un’email</strong>.</li>
        <li><strong>Il sito</strong>, se ne hai uno.</li>
        <li><strong>I social professionali</strong> (per esempio LinkedIn), se li usi per lavoro.</li>
        <li>L’indirizzo solo se i clienti vengono da te.</li>
      </ul>
      <p>
        Attenzione alla privacy: i dati di una vCard statica sono <strong>leggibili da chiunque</strong> scansioni il
        codice, anche un estraneo che lo fotografa su un tavolo. Usa recapiti professionali, non il
        cellulare personale né l’indirizzo di casa.
      </p>

      <h2>Come creare il QR Code vCard, passo dopo passo</h2>
      <ol>
        <li>
          Apri il <Link href="/genera/vcard">generatore di QR Code vCard</Link>.
        </li>
        <li>Compila i campi: nome, ruolo, azienda, telefono, email, sito e social.</li>
        <li>
          Scegli lo stile: colori del tuo marchio o neri su bianco. Il contrasto conta più
          dell’estetica.
        </li>
        <li>Scarica il codice in SVG o in PNG ad alta risoluzione, adatti alla stampa.</li>
        <li>
          <strong>Provalo</strong> con un iPhone e con un Android prima di mandare i biglietti in
          tipografia: deve proporti di salvare il contatto con i dati giusti.
        </li>
      </ol>

      <h2>Come stamparlo sul biglietto</h2>
      <ul>
        <li>
          <strong>Dimensione:</strong> almeno 2 × 2 cm. Sul retro di un biglietto standard ci sta bene un
          codice da 2,5 cm.
        </li>
        <li>
          <strong>Contrasto e margine:</strong> codice scuro su fondo chiaro, con uno spazio bianco tutto
          attorno e senza testo che lo tocchi.
        </li>
        <li>
          <strong>Materiali e finiture:</strong> carta opaca. Evita lamine, stampa a caldo o rilievi sul
          codice: i riflessi lo rendono illeggibile.
        </li>
        <li>
          <strong>Una frase accanto:</strong> “Salva il contatto” o “Inquadra per salvarmi in rubrica”.
          Molti non sanno che basta la fotocamera.
        </li>
        <li>
          <strong>Prova di stampa:</strong> stampa un esemplare e leggilo con due telefoni diversi prima di
          ordinare le copie.
        </li>
      </ul>

      <h2>Dove usare lo stesso QR Code, oltre al biglietto</h2>
      <ul>
        <li>Nella firma delle email e sulle presentazioni.</li>
        <li>Su un roll-up o sul banco a una fiera.</li>
        <li>Sulla vetrina o sul mezzo aziendale, per chi vuole il numero senza copiarlo.</li>
      </ul>

      <h2>Gli errori più comuni</h2>
      <ul>
        <li>Mettere troppi campi in una vCard statica: il codice diventa illeggibile a 2 cm.</li>
        <li>Stampare il codice troppo piccolo o su una finitura lucida.</li>
        <li>Inserire il cellulare personale e poi cambiarlo senza poter aggiornare il codice.</li>
        <li>Non provare il biglietto stampato con un telefono diverso dal proprio.</li>
      </ul>

      <h2>E se vuoi più di un contatto?</h2>
      <p>
        Se ti serve una pagina con più link, il pulsante “Salva contatto” e i tuoi social, c’è{' '}
        <Link href="/denqr-page">DenQr Page</Link>: una pagina da collegare al tuo QR Code, pronta in pochi
        minuti.
      </p>
    </>
  );
}

export const qrCodeBigliettoDaVisita: Articolo = {
  slug: 'qr-code-biglietto-da-visita',
  titolo: 'QR Code sul biglietto da visita: come creare una vCard e stamparla bene',
  descrizione:
    'Come creare un QR Code vCard per il biglietto da visita: statico o dinamico, quali dati inserire, dimensioni di stampa ed errori da evitare.',
  pubblicato: '2026-10-23',
  minuti: 5,
  Corpo,
  domande: [
    {
      question: 'Serve un’app per salvare il contatto da un QR Code vCard?',
      answer:
        'No. Gli iPhone e gli Android lo leggono con la fotocamera e propongono di salvare il contatto in rubrica.',
    },
    {
      question: 'Posso cambiare il numero di telefono dopo aver stampato i biglietti?',
      answer:
        'Solo con una vCard dinamica, che apre una pagina profilo aggiornabile. In una vCard statica i dati sono scritti nel disegno e non si cambiano.',
    },
    {
      question: 'Quanto deve essere grande il QR Code su un biglietto da visita?',
      answer:
        'Almeno 2 × 2 cm, con un margine bianco attorno, un buon contrasto e una carta opaca. Prova sempre una stampa prima dell’ordine.',
    },
    {
      question: 'Chi può leggere i dati che metto nella vCard?',
      answer:
        'In una vCard statica, chiunque scansioni il codice. Usa quindi recapiti professionali e non dati personali come l’indirizzo di casa.',
    },
    {
      question: 'Posso vedere quante persone scansionano il mio biglietto?',
      answer:
        'Con la vCard dinamica sì, dalla dashboard vedi le scansioni nel tempo. Con quella statica non è possibile contare nulla.',
    },
  ],
  cta: {
    titolo: 'Crea il tuo',
    accento: 'biglietto con QR Code',
    testo: 'Compila i tuoi dati, scarica il codice e mandalo in stampa insieme al biglietto.',
    label: 'Crea la tua vCard',
    to: '/genera/vcard',
  },
};
