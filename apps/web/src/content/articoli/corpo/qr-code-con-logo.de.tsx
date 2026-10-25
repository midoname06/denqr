import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Ein QR-Code mit Logo in der Mitte wird sofort erkannt, wirkt vertrauenswürdiger und passt zu deiner
        Marke. Es gibt aber ein Risiko: Das Logo verdeckt einen Teil des Musters, und wenn es zu viel
        verdeckt, lässt sich der Code nicht mehr scannen. Hier erfährst du, wie das funktioniert und wie du
        ein Logo sicher einfügst.
      </p>

      <h2>Warum ein QR-Code ein Logo verträgt</h2>
      <p>
        QR-Codes enthalten eine <strong>Fehlerkorrektur</strong>: Ein Teil der Daten ist doppelt gespeichert,
        damit der Code auch dann lesbar bleibt, wenn er leicht beschädigt oder verdeckt ist. Auf der höchsten
        Stufe dürfen bis zu etwa 30 % des Musters fehlen. Genau diesen Spielraum nutzt das Logo: Es verdeckt
        einige Module, und das Handy rekonstruiert die fehlenden.
      </p>
      <p>
        Wenn du bei DenQr ein Logo hinzufügst, wird die Fehlerkorrektur automatisch auf{' '}
        <strong>hoch</strong> gestellt, und das Logo nimmt etwa ein Fünftel der Code-Breite ein: genug, um
        gesehen zu werden, aber nicht so viel, dass das Scannen leidet.
      </p>

      <h2>So fügst du das Logo ein, Schritt für Schritt</h2>
      <ol>
        <li>
          Öffne den <Link href="/genera">QR-Code-Generator</Link> und wähle den passenden Typ.
        </li>
        <li>Öffne in der Gestaltung den Tab <strong>Logo</strong> und lade die Datei hoch.</li>
        <li>Prüfe die Vorschau: Das Logo bleibt in der Mitte, die drei Quadrate in den Ecken müssen gut sichtbar sein.</li>
        <li>Wähle Farben mit gutem Kontrast: dunkler Code, heller Hintergrund.</li>
        <li>Lade den Code herunter und <strong>teste ihn</strong> vor dem Druck mit mindestens zwei Handys.</li>
      </ol>

      <h2>Welches Logo am besten funktioniert</h2>
      <ul>
        <li><strong>Einfach und kompakt:</strong> das Symbol oder die Initiale, nicht das ganze Logo mit langem Schriftzug.</li>
        <li><strong>Quadratisch oder rund:</strong> Sehr breite Formen verdecken bei gleicher Höhe mehr Module.</li>
        <li><strong>Mit einfarbigem Hintergrund</strong> (Weiß oder deine Markenfarbe) und etwas Rand: So hebt es sich besser vom Muster ab.</li>
        <li><strong>Eine gute Datei:</strong> PNG mit transparentem Hintergrund oder SVG, kein körniges Foto.</li>
      </ul>

      <h2>Regeln, damit der Code funktioniert</h2>
      <ul>
        <li><strong>Verdecke nicht die „Augen“:</strong> An den drei Quadraten in den Ecken erkennt das Handy den Code.</li>
        <li><strong>Vergrößere das Logo nicht:</strong> Bei DenQr ist die Größe schon festgelegt; wenn du den Code in einem Grafikprogramm bearbeitest, mach das Logo nicht größer, das ist der häufigste Grund, warum ein Code nicht mehr gelesen wird.</li>
        <li>
          <strong>Nimm lieber einen dynamischen Code:</strong> Er enthält eine kurze Adresse, das Muster hat
          weniger Module und verträgt ein Logo besser. Ein statischer Code mit langer Adresse ist dichter und
          empfindlicher. Mehr dazu unter{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">statischer oder dynamischer QR-Code</Link>.
        </li>
        <li><strong>Druck ihn groß genug:</strong> Das Logo kostet etwas Spielraum beim Scannen, geh nicht unter 2,5 bis 3 cm.</li>
        <li><strong>Kontrast zuerst:</strong> Auch das schönste Logo rettet keinen hellgrauen Code auf Weiß.</li>
      </ul>

      <h2>Woran du erkennst, dass es zu viel ist</h2>
      <p>
        Braucht das Handy länger als eine Sekunde, oder lesen ihn nur manche Handys, ist der Code an der
        Grenze: Vereinfache das Logo, erhöhe den Kontrast oder die Druckgröße. Beim Speichern verwirft DenQr
        Designs, die den Code unlesbar machen würden; der Test mit verschiedenen Handys bleibt trotzdem die
        Prüfung, die zählt.
      </p>
      <p>
        Ein Logo passt auch auf einen <Link href="/genera/vcard">vCard-QR-Code</Link> oder einen{' '}
        <Link href="/genera/wifi">WLAN-QR-Code</Link>: Die Regeln sind für alle Typen gleich.
      </p>
    </>
  );
}
