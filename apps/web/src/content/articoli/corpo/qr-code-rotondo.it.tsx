import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        Un QR Code rotondo sta meglio su un adesivo, un tappo, un badge o un logo circolare. Il codice in
        sé resta una griglia quadrata, perché è così che i telefoni lo leggono, ma puoi renderlo tondo in
        tre modi: con moduli arrotondati, con gli angoli circolari e con una cornice a cerchio. Ecco come
        farlo senza perdere leggibilità.
      </p>

      <h2>Perché un QR Code non può essere davvero tondo</h2>
      <p>
        Il telefono riconosce un QR dai tre quadrati agli angoli (gli «occhi») e legge i dati da una
        griglia di quadratini, i moduli. Se si taglia il codice a cerchio, si perdono angoli e moduli e
        il codice non funziona più. Quello che si può fare è <strong>arrotondare le forme</strong> e
        mettere il codice dentro un cerchio, lasciando intatta la griglia.
      </p>

      <h2>Come creare un QR Code rotondo con DenQr</h2>
      <ol>
        <li>Apri il <Link href="/genera">generatore</Link>, scegli il tipo e inserisci il contenuto.</li>
        <li>In <strong>Modello</strong> scegli una forma morbida dei moduli, per esempio <strong>Arrotondato</strong> o <strong>Floreale</strong>.</li>
        <li>In <strong>Occhi</strong> scegli <strong>Cerchio</strong>: gli angoli diventano tondi e il codice cambia subito aspetto.</li>
        <li>In <strong>Cornice</strong> scegli <strong>Cerchio</strong>, <strong>Cerchio pieno</strong>, <strong>Anello</strong> o <strong>Cerchio punteggiato</strong> e scrivi un invito come «Scansiona qui».</li>
        <li>Scarica in SVG se va in tipografia o su un adesivo fustellato, poi provalo con il telefono.</li>
      </ol>

      <h2>Quale forma si legge meglio</h2>
      <p>
        Non tutte le forme sono uguali. I moduli uniti tra loro, come quelli <strong>Standard</strong> e{' '}
        <strong>Floreale</strong>, si leggono con quasi tutte le app. Quelli staccati, come{' '}
        <strong>Punti</strong>, <strong>Stelle</strong> o <strong>Diamante</strong>, lasciano spazi bianchi
        tra un modulo e l’altro: la fotocamera di molti telefoni li legge lo stesso, ma alcune app e lettori
        online fanno fatica. Se il codice deve funzionare con chiunque, scegli moduli uniti e occhi tondi:
        l’effetto rotondo si ottiene già così.
      </p>

      <h2>Le regole per un QR Code tondo che funziona</h2>
      <ul>
        <li><strong>Non tagliare il codice a cerchio</strong> in un programma grafico: il cerchio va attorno al codice, non sopra.</li>
        <li><strong>Lascia il margine:</strong> tra il codice e il bordo del cerchio serve spazio libero.</li>
        <li><strong>Contrasto alto:</strong> moduli scuri su fondo chiaro, anche dentro la cornice colorata.</li>
        <li><strong>Misura giusta:</strong> su un adesivo tondo, il quadrato del codice deve misurare almeno 2 cm.</li>
        <li><strong>Prova con più telefoni</strong> e almeno una app diversa dalla fotocamera, prima di stampare in serie.</li>
      </ul>
      <p>
        Per vedere come cambiano forme e cornici, guarda gli{' '}
        <Link href="/esempi-qr-code">esempi di QR Code</Link>; per mettere anche il logo al centro c’è la
        guida <Link href="/risorse/qr-code-con-logo">Come mettere un logo in un QR Code</Link>.
      </p>
    </>
  );
}
