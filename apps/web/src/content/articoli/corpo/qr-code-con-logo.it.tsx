import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        Un QR Code con il logo al centro si riconosce subito, sembra più affidabile e si lega al tuo
        marchio. Ma c’è un rischio: il logo copre una parte del disegno, e se ne copre troppa il codice non
        si legge più. Ecco come funziona e come metterlo senza problemi.
      </p>

      <h2>Perché un QR Code regge un logo</h2>
      <p>
        I QR Code contengono una <strong>correzione d’errore</strong>: una parte dei dati è ripetuta in modo
        che il codice si legga anche se è un po’ rovinato o coperto. Al livello più alto, si può perdere
        fino a circa il 30% del disegno. Il logo sfrutta proprio questo margine: copre alcuni moduli e il
        telefono ricostruisce quelli mancanti.
      </p>
      <p>
        Su DenQr, quando aggiungi un logo, la correzione d’errore viene portata in automatico al livello
        <strong> alto</strong> e il logo occupa circa un quinto della larghezza del codice: abbastanza per
        vedersi, non tanto da rompere la lettura.
      </p>

      <h2>Come aggiungere il logo, passo dopo passo</h2>
      <ol>
        <li>
          Apri il <Link href="/genera">generatore di QR Code</Link> e scegli il tipo che ti serve.
        </li>
        <li>Nella sezione di personalizzazione apri la scheda <strong>Logo</strong> e carica il file.</li>
        <li>Controlla l’anteprima: il logo resta al centro e i tre quadrati agli angoli devono vedersi bene.</li>
        <li>Scegli colori con un buon contrasto: codice scuro, sfondo chiaro.</li>
        <li>Scarica il codice e <strong>provalo</strong> con almeno due telefoni prima di stamparlo.</li>
      </ol>

      <h2>Quale logo funziona meglio</h2>
      <ul>
        <li><strong>Semplice e compatto:</strong> il simbolo o l’iniziale, non il logo esteso con la scritta lunga.</li>
        <li><strong>Quadrato o rotondo:</strong> le forme molto larghe coprono più moduli a parità di altezza.</li>
        <li><strong>Con un fondo pieno</strong> (bianco o del colore del marchio) e un po’ di margine attorno: si stacca meglio dal disegno.</li>
        <li><strong>File di buona qualità:</strong> PNG con sfondo trasparente o SVG, non una foto sgranata.</li>
      </ul>

      <h2>Le regole per non rovinare il codice</h2>
      <ul>
        <li><strong>Non coprire gli “occhi”:</strong> i tre quadrati agli angoli servono al telefono per trovare il codice.</li>
        <li><strong>Non ingrandire il logo:</strong> su DenQr la dimensione è già fissata; se rielabori il codice in un programma grafico, non allargarlo, perché è il primo motivo per cui un codice smette di leggersi.</li>
        <li>
          <strong>Preferisci un codice dinamico:</strong> contiene un indirizzo breve, quindi il disegno ha meno
          moduli e regge meglio il logo. Un codice statico con un indirizzo lungo è più fitto e più
          fragile. Vedi <Link href="/risorse/qr-code-statico-o-dinamico">statico o dinamico</Link>.
        </li>
        <li><strong>Stampalo abbastanza grande:</strong> il logo toglie un po’ di margine alla lettura, quindi non scendere sotto i 2,5-3 cm.</li>
        <li><strong>Contrasto prima di tutto:</strong> anche il logo più bello non salva un codice grigio chiaro su bianco.</li>
      </ul>

      <h2>Come capire se è troppo</h2>
      <p>
        Se il telefono impiega più di un secondo a riconoscerlo, o se solo alcuni telefoni lo leggono, il
        codice è al limite: semplifica il logo, aumenta il contrasto o la dimensione di stampa. Quando salvi,
        DenQr scarta i disegni che renderebbero il codice illeggibile; la prova con telefoni diversi resta
        comunque il controllo che conta.
      </p>
      <p>
        Per tutte le altre regole di stampa c’è la guida{' '}
        <Link href="/risorse/stampare-qr-code">Come stampare un QR Code che si legge sempre</Link>.
      </p>
    </>
  );
}
