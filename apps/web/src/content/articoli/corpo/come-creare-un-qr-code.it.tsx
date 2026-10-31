import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        Creare un QR Code richiede un minuto e non serve installare niente: basta un generatore online,
        il contenuto da metterci dentro (un link, la password del WiFi, un contatto…) e una prova con il
        telefono prima di stamparlo. Ecco come si fa, passo dopo passo, e gli errori da evitare.
      </p>

      <h2>Cosa ti serve</h2>
      <ul>
        <li><strong>Il contenuto:</strong> l’indirizzo di un sito, un testo, una rete WiFi, un numero di telefono, un file…</li>
        <li><strong>Un generatore di QR Code:</strong> per esempio il <Link href="/genera">generatore gratuito di DenQr</Link>, che funziona dal browser, anche dal telefono.</li>
        <li><strong>Un telefono</strong> per provare il codice prima di usarlo.</li>
      </ul>

      <h2>Come creare un QR Code in 6 passi</h2>
      <ol>
        <li>
          <strong>Scegli il tipo.</strong> «Sito web» per un link, «WiFi» per la rete, «vCard» per i tuoi
          contatti, «File» per un PDF o una foto, «Testo» per un messaggio. Il tipo decide cosa succede
          quando qualcuno lo inquadra.
        </li>
        <li><strong>Inserisci il contenuto.</strong> Incolla il link o compila i campi: l’anteprima si aggiorna mentre scrivi.</li>
        <li>
          <strong>Scegli statico o dinamico.</strong> Il QR statico contiene il dato stesso: è gratis per
          sempre ma non si può cambiare. Il dinamico contiene un indirizzo breve: puoi cambiare la
          destinazione dopo la stampa e vedere le scansioni. Se hai dubbi, leggi{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">QR Code statico o dinamico</Link>.
        </li>
        <li><strong>Personalizzalo.</strong> Colori del marchio, forma dei moduli, logo al centro e una cornice con scritto «Scansiona qui».</li>
        <li><strong>Scaricalo.</strong> PNG per lo schermo e i documenti, SVG (vettoriale) per la tipografia.</li>
        <li><strong>Provalo.</strong> Inquadralo con due telefoni diversi, alla misura a cui lo stamperai.</li>
      </ol>

      <h2>Creare un QR Code dal telefono o dal computer</h2>
      <p>
        Il procedimento è lo stesso: il generatore si apre nel browser, quindi funziona su iPhone,
        Android, PC e Mac. Dal computer è più comodo personalizzarlo e scaricarlo in SVG; dal telefono
        è più rapido provarlo subito con la fotocamera. Per controllare un QR dal computer puoi caricare
        l’immagine nel <Link href="/lettore-qr-code">lettore QR Code online</Link>.
      </p>

      <h2>Creare un QR Code gratis: cosa è davvero gratuito</h2>
      <p>
        Su DenQr i QR statici sono gratuiti, non scadono e non hanno limiti di scansione; per scaricarli
        basta un account gratuito. Con lo stesso account puoi provare fino a 3 QR dinamici, attivi per 6
        mesi. I piani a pagamento servono solo se ti servono molti codici dinamici, statistiche più lunghe
        o funzioni come il menu digitale.
      </p>

      <h2>Gli errori più comuni</h2>
      <ul>
        <li><strong>Link sbagliato o provvisorio:</strong> controlla l’indirizzo prima di stampare; con un QR statico non si torna indietro.</li>
        <li><strong>Poco contrasto:</strong> moduli scuri su fondo chiaro, sempre. Il giallo chiaro o il grigio su bianco non si leggono.</li>
        <li><strong>Troppo piccolo:</strong> almeno 2 cm di lato su biglietti e volantini, di più se va letto da lontano.</li>
        <li><strong>Niente margine:</strong> lascia un bordo libero attorno al codice, senza scritte o immagini addosso.</li>
        <li><strong>Nessuna indicazione:</strong> una riga come «Inquadra per vedere il menu» fa capire perché inquadrarlo.</li>
      </ul>
      <p>
        Per misure, materiali e controlli di stampa c’è la guida{' '}
        <Link href="/risorse/stampare-qr-code">Come stampare un QR Code che si legge sempre</Link>. Se cerchi
        idee, guarda gli <Link href="/esempi-qr-code">esempi di QR Code</Link> da inquadrare.
      </p>
    </>
  );
}
