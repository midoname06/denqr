import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        Un QR Code per un video fa partire un filmato appena qualcuno lo inquadra con il telefono: la
        presentazione di un prodotto su una confezione, un tutorial di montaggio nel manuale, il saluto
        degli sposi sul segnaposto, la visita virtuale di una casa sul cartello “vendesi”. Niente link da
        copiare né titoli da cercare su YouTube.
      </p>
      <p>
        Questa guida spiega le due strade possibili (video su YouTube o Vimeo, oppure file MP4 già
        online), come creare il codice passo dopo passo e come evitare che chi lo inquadra resti davanti
        a uno schermo bianco.
      </p>

      <h2>Due modi per collegare un video</h2>
      <ul>
        <li>
          <strong>Link di YouTube o Vimeo.</strong> Il video resta dove l’hai pubblicato e la pagina del QR
          lo mostra già pronto da avviare. È la scelta giusta per i video lunghi o in alta qualità: non
          ci sono limiti di peso e la riproduzione è veloce su qualsiasi rete.
        </li>
        <li>
          <strong>Link diretto a un file (MP4 o WebM).</strong> Se il video è già online sul tuo sito o su
          uno spazio di archiviazione, incolla il link al file: la pagina del QR lo riproduce senza
          passare da altri siti, senza pubblicità e senza video consigliati alla fine. Il video resta
          dov’è, quindi su DenQr non occupa spazio.
        </li>
      </ul>

      <h2>Come creare il QR Code del video, passo dopo passo</h2>
      <ol>
        <li>
          Apri il <Link href="/genera/video">generatore di QR Code per video</Link>.
        </li>
        <li>
          Incolla il <strong>link del video</strong>: YouTube, Vimeo oppure il link diretto a un file
          .mp4 o .webm.
        </li>
        <li>
          Aggiungi un <strong>titolo</strong> e, se vuoi, due righe di descrizione: compaiono sotto il
          video e spiegano a chi lo apre che cosa sta guardando.
        </li>
        <li>
          Se ti serve un passo successivo, aggiungi un <strong>pulsante</strong> con il suo link: “Compra
          il prodotto”, “Prenota una visita”, “Scrivici su WhatsApp”.
        </li>
        <li>
          Scegli se far <strong>partire il video da solo</strong>. In quel caso parte senza audio: i
          telefoni bloccano l’audio automatico, e chi guarda lo attiva con un tocco.
        </li>
        <li>
          Personalizza il codice (colori, forma, logo, cornice con scritta) e scaricalo in PNG o SVG.
        </li>
        <li>
          <strong>Provalo</strong> con un iPhone e con un Android, anche con la connessione mobile e non
          solo con il Wi-Fi di casa.
        </li>
      </ol>

      <h2>Perché il QR Code del video è dinamico</h2>
      <p>
        Un video non si può “scrivere” dentro un QR Code: il codice contiene solo un indirizzo breve
        che porta alla pagina del video. Per questo su DenQr il QR Video è sempre{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dinamico</Link>, e il vantaggio è concreto: se
        domani giri una versione migliore, cambi il video dalla dashboard e il codice già stampato
        mostra subito quella nuova. Nelle <Link href="/risorse/statistiche-qr-code">statistiche</Link>{' '}
        vedi anche quante persone lo inquadrano, quando e da quale dispositivo.
      </p>

      <h2>Dove usarlo: qualche idea concreta</h2>
      <ul>
        <li><strong>Confezioni e etichette:</strong> come si usa il prodotto, in 30 secondi.</li>
        <li><strong>Manuali e istruzioni:</strong> il montaggio mostrato invece che descritto.</li>
        <li><strong>Immobili:</strong> la visita della casa sul cartello in vetrina o sul portone.</li>
        <li><strong>Eventi e matrimoni:</strong> un saluto, il trailer o il video ricordo.</li>
        <li><strong>Negozi e fiere:</strong> la dimostrazione di un prodotto accanto allo scaffale o allo stand.</li>
        <li><strong>Curriculum e portfolio:</strong> una breve presentazione video stampata sul foglio.</li>
      </ul>

      <h2>Come preparare il video perché si veda bene sul telefono</h2>
      <ul>
        <li>
          <strong>Breve:</strong> chi inquadra un codice per strada o in negozio guarda pochi secondi.
          Metti l’informazione importante all’inizio.
        </li>
        <li>
          <strong>Leggero:</strong> se usi un file MP4 bastano 720p e una compressione normale
          (H.264 va bene ovunque). Un file enorme si carica lentamente con la rete mobile.
        </li>
        <li>
          <strong>Comprensibile senza audio:</strong> molti lo guardano con il volume a zero. Aggiungi
          i sottotitoli o delle scritte nel video.
        </li>
        <li>
          <strong>Verticale o quadrato</strong> se lo guarderanno solo da telefono: occupa tutto lo schermo.
        </li>
      </ul>

      <h2>Gli errori più comuni</h2>
      <ul>
        <li>Video di YouTube impostato come “privato”: chi inquadra il codice non lo vede. Usa “pubblico” o “non in elenco”.</li>
        <li>Codice che porta direttamente a un file da scaricare invece che a una pagina che lo riproduce.</li>
        <li>Nessuna scritta accanto al codice: aggiungi “Guarda il video” o “Inquadra per vedere come si monta”.</li>
        <li>Codice troppo piccolo o poco contrastato. Per le misure giuste c’è la guida su <Link href="/risorse/stampare-qr-code">come stampare un QR Code</Link>.</li>
        <li>Non averlo provato fuori dal Wi-Fi di casa.</li>
      </ul>
    </>
  );
}
