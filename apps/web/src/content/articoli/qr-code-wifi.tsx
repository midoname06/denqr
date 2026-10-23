import Link from '@/components/i18n/Link';
import type { Articolo } from './tipi';

function Corpo() {
  return (
    <>
      <p>
        Un QR Code per il Wi-Fi permette agli ospiti di collegarsi alla tua rete inquadrandolo con il
        telefono: niente password da dettare, da leggere su un foglietto o da digitare sbagliando una
        lettera. È utile in un bar, un B&amp;B, uno studio, un negozio o a casa quando arrivano amici.
      </p>
      <p>
        Questa guida spiega come crearlo, come scegliere le impostazioni giuste, cosa scrivere sul
        cartello da stampare e come evitare i problemi più comuni.
      </p>

      <h2>Cosa ti serve</h2>
      <ul>
        <li>Il <strong>nome esatto della rete</strong> (SSID), maiuscole e minuscole comprese.</li>
        <li>La <strong>password</strong>, scritta esattamente come la digiti sul telefono.</li>
        <li>Il tipo di protezione: quasi sempre <strong>WPA</strong> (comprende WPA2 e WPA3). Lo trovi nelle impostazioni del router.</li>
        <li>Sapere se la rete è <strong>nascosta</strong> (non compare nell’elenco delle reti disponibili).</li>
      </ul>

      <h2>Come creare il QR Code Wi-Fi, passo dopo passo</h2>
      <ol>
        <li>
          Apri il <Link href="/genera/wifi">generatore di QR Code per il Wi-Fi</Link>.
        </li>
        <li>
          Scrivi il <strong>nome della rete</strong> e la <strong>password</strong>. Controlla ogni
          carattere: un errore qui significa un codice che non collega nessuno.
        </li>
        <li>
          Scegli la <strong>protezione</strong> (WPA per quasi tutte le reti; “nessuna” solo se la rete è
          aperta) e, se serve, spunta l’opzione per la rete nascosta.
        </li>
        <li>
          Personalizza i colori o aggiungi il logo, se vuoi, tenendo il codice scuro su fondo chiaro:
          con poco contrasto i telefoni faticano a leggerlo.
        </li>
        <li>
          Scarica il file. Per la stampa scegli SVG o un PNG ad alta risoluzione.
        </li>
        <li>
          <strong>Provalo</strong> prima di stampare: inquadralo con un iPhone e con un telefono
          Android e verifica che si colleghi davvero.
        </li>
      </ol>

      <h2>Come si usa dal lato degli ospiti</h2>
      <p>
        Gli ospiti aprono la <strong>fotocamera</strong> e inquadrano il codice: compare la proposta
        “Collegati alla rete…” e con un tocco sono dentro. Su iPhone funziona dalla fotocamera di serie;
        sulla maggior parte degli Android recenti anche. Non serve nessuna app. Su un computer non
        funziona: lì la password va digitata.
      </p>

      <h2>Il cartello da stampare</h2>
      <p>
        Il codice da solo non basta: un buon cartello dice che cosa fare e ha una soluzione di riserva
        per chi non riesce a inquadrarlo. Una versione che funziona, da adattare al tuo locale:
      </p>
      <ul>
        <li><strong>Titolo:</strong> “Wi-Fi per gli ospiti”.</li>
        <li><strong>Istruzione:</strong> “Apri la fotocamera e inquadra il codice per collegarti”.</li>
        <li><strong>Riserva, in piccolo:</strong> “Rete: NomeDellaRete · Password: …”.</li>
        <li><strong>Il codice</strong>, grande, al centro, con un margine bianco tutto attorno.</li>
      </ul>
      <p>
        Dimensioni e posizione: almeno 4 × 4 cm sui tavoli, più grande (8 cm o più) su una locandina o
        un cartello appeso. Mettilo dove la gente si ferma: alla reception, al bancone, sul tavolo, sul
        comodino in camera. Plastifica il foglio con una finitura opaca, perché i riflessi sulla carta
        lucida ostacolano la lettura.
      </p>

      <h2>Sicurezza: due cose da sapere</h2>
      <ul>
        <li>
          <strong>La password è dentro il codice.</strong> L’ospite non la vede né la digita, ma chi
          decodifica il QR Code può leggerla. Per questo conviene creare una <strong>rete ospiti</strong>{' '}
          separata dalla rete principale: quasi tutti i router la offrono.
        </li>
        <li>
          <strong>Se cambi la password, il codice stampato non funziona più.</strong> Il QR Code del
          Wi-Fi è per sua natura <Link href="/risorse/qr-code-statico-o-dinamico">statico</Link>: tutto ciò
          che serve è scritto nel disegno. Dopo un cambio di password devi crearne uno nuovo e
          sostituire i fogli. Tienilo in conto prima di stampare cento cartelli.
        </li>
      </ul>

      <h2>Gli errori più comuni</h2>
      <ul>
        <li>Nome della rete scritto in modo diverso da quello reale (maiuscole, spazi finali, “l” e “I”).</li>
        <li>Protezione sbagliata: se la rete è WPA e scegli “nessuna”, il telefono non si collega.</li>
        <li>Rete nascosta senza aver spuntato l’opzione corrispondente.</li>
        <li>Codice troppo piccolo, poco contrastato o coperto da un riflesso.</li>
        <li>Non averlo provato con un telefono diverso dal tuo.</li>
      </ul>

      <h2>E se vuoi aggiungere il menu?</h2>
      <p>
        Nei bar e nei ristoranti il Wi-Fi e il menu stanno spesso sullo stesso tavolo. Il QR Code del
        menu, a differenza di quello del Wi-Fi, è dinamico: puoi cambiare piatti e prezzi senza
        ristampare. Se vuoi sapere come fare, c’è la guida{' '}
        <Link href="/risorse/menu-qr-code-ristorante">Come creare un menu con QR Code per il tuo ristorante</Link>.
      </p>
    </>
  );
}

export const qrCodeWifi: Articolo = {
  slug: 'qr-code-wifi',
  titolo: 'Come creare un QR Code per il Wi-Fi, con il cartello da stampare',
  descrizione:
    'Come creare un QR Code per il Wi-Fi che collega gli ospiti con un’inquadratura: impostazioni giuste, cartello da stampare, sicurezza ed errori da evitare.',
  pubblicato: '2026-10-23',
  minuti: 5,
  Corpo,
  domande: [
    {
      question: 'Serve un’app per collegarsi con il QR Code del Wi-Fi?',
      answer:
        'No. Gli iPhone e la maggior parte degli Android recenti lo leggono con la fotocamera: compare la proposta di collegarsi alla rete e basta un tocco. Sui computer non funziona.',
    },
    {
      question: 'Posso cambiare la password senza stampare un nuovo QR Code?',
      answer:
        'No: il QR Code del Wi-Fi è statico, la password è scritta dentro il disegno. Se la cambi devi creare un nuovo codice e sostituire quelli stampati.',
    },
    {
      question: 'Chi inquadra il QR Code può vedere la password?',
      answer:
        'Il telefono si collega senza mostrarla, ma la password è contenuta nel codice e chi lo decodifica può leggerla. Usa una rete ospiti separata da quella principale.',
    },
    {
      question: 'Funziona con le reti nascoste?',
      answer:
        'Sì, basta indicare nel generatore che la rete è nascosta. Se non lo fai, il telefono non riesce a trovarla.',
    },
    {
      question: 'Che dimensione deve avere sul tavolo?',
      answer:
        'Almeno 4 × 4 cm, con un margine bianco attorno e un buon contrasto tra codice e sfondo. Su locandine e cartelli appesi usa 8 cm o più.',
    },
  ],
  cta: {
    titolo: 'Crea il tuo',
    accento: 'QR Code Wi-Fi',
    testo: 'Inserisci rete e password, scaricalo e stampalo: ci vogliono pochi minuti.',
    label: 'Crea il QR Code Wi-Fi',
    to: '/genera/wifi',
  },
};
