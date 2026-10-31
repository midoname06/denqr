import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Mit einem WLAN-QR-Code verbinden sich Gäste mit deinem Netz, indem sie ihn mit dem Handy scannen: kein
        Passwort mehr, das man diktieren, von einem Zettel ablesen oder mit einem falschen Buchstaben eintippen
        muss. Praktisch in einer Bar, einer Pension, im Büro, im Laden oder zu Hause, wenn Freunde kommen.
      </p>
      <p>
        Diese Anleitung erklärt, wie du ihn erstellst, welche Einstellungen richtig sind, was auf das
        gedruckte Schild gehört und wie du die häufigsten Probleme vermeidest.
      </p>

      <h2>Was du brauchst</h2>
      <ul>
        <li>Den <strong>genauen Netzwerknamen</strong> (SSID), inklusive Groß- und Kleinschreibung.</li>
        <li>Das <strong>Passwort</strong>, genau so, wie du es am Handy eintippen würdest.</li>
        <li>Die Verschlüsselung: fast immer <strong>WPA</strong> (das deckt WPA2 und WPA3 ab). Du findest sie in den Einstellungen des Routers.</li>
        <li>Ob das Netz <strong>versteckt</strong> ist (es erscheint nicht in der Liste der verfügbaren Netze).</li>
      </ul>

      <h2>WLAN-QR-Code erstellen, Schritt für Schritt</h2>
      <ol>
        <li>
          Öffne den <Link href="/genera/wifi">WLAN-QR-Code-Generator</Link>.
        </li>
        <li>
          Gib den <strong>Netzwerknamen</strong> und das <strong>Passwort</strong> ein. Prüfe jedes Zeichen: Ein
          Fehler hier, und der Code verbindet niemanden.
        </li>
        <li>
          Wähle die <strong>Verschlüsselung</strong> (WPA für fast alle Netze; „keine“ nur bei einem offenen
          Netz) und hake bei Bedarf die Option für ein verstecktes Netz an.
        </li>
        <li>
          Passe die Farben an oder füge dein Logo hinzu, wenn du möchtest, aber lass den Code dunkel auf hellem
          Grund: Bei wenig Kontrast tun sich Handys schwer.
        </li>
        <li>
          Lade die Datei herunter. Für den Druck nimm SVG oder ein hochauflösendes PNG.
        </li>
        <li>
          <strong>Teste ihn</strong> vor dem Druck: Scanne ihn mit einem iPhone und einem Android-Handy und
          prüfe, ob er wirklich verbindet.
        </li>
      </ol>

      <h2>Wie Gäste ihn nutzen</h2>
      <p>
        Der Gast öffnet die <strong>Kamera</strong> und richtet sie auf den Code: Ein Hinweis „Mit Netzwerk
        verbinden …“ erscheint, und mit einem Tipp ist er drin. Auf dem iPhone geht das mit der eingebauten
        Kamera, auf den meisten neueren Android-Handys ebenso. Eine App ist nicht nötig. Am Computer
        funktioniert es nicht: Dort muss das Passwort eingetippt werden.
      </p>

      <h2>Das Schild zum Ausdrucken</h2>
      <p>
        Der Code allein reicht nicht: Ein gutes Schild sagt, was zu tun ist, und hat eine Alternative für
        alle, die nicht scannen können. Eine bewährte Version, die du an dein Lokal anpasst:
      </p>
      <ul>
        <li><strong>Überschrift:</strong> „Gäste-WLAN“.</li>
        <li><strong>Anleitung:</strong> „Kamera öffnen und Code scannen, um dich zu verbinden“.</li>
        <li><strong>Alternative, klein gedruckt:</strong> „Netz: Netzwerkname · Passwort: …“.</li>
        <li><strong>Der Code</strong>, groß, in der Mitte, mit weißem Rand rundherum.</li>
      </ul>
      <p>
        Größe und Platz: mindestens 4 × 4 cm auf Tischen, größer (8 cm oder mehr) auf einem Plakat oder
        Hängeschild. Häng ihn dort auf, wo Leute stehen bleiben: am Empfang, an der Theke, auf dem Tisch, auf
        dem Nachttisch im Zimmer. Laminiere das Blatt matt, denn Spiegelungen auf glänzendem Papier
        erschweren das Scannen.
      </p>

      <h2>Sicherheit: zwei Dinge, die du wissen solltest</h2>
      <ul>
        <li>
          <strong>Das Passwort steckt im Code.</strong> Der Gast sieht und tippt es nicht, aber wer den QR-Code
          dekodiert, kann es lesen. Deshalb richtest du am besten ein eigenes <strong>Gästenetz</strong> ein,
          getrennt von deinem Hauptnetz: Fast alle Router bieten das an.
        </li>
        <li>
          <strong>Änderst du das Passwort, funktioniert der gedruckte Code nicht mehr.</strong> Der WLAN-QR-Code
          ist von Natur aus <Link href="/risorse/qr-code-statico-o-dinamico">statisch</Link>: Alles, was er
          braucht, steht im Muster. Nach einem Passwortwechsel musst du einen neuen erstellen und die Schilder
          austauschen. Denk daran, bevor du hundert Stück druckst.
        </li>
      </ul>

      <h2>Die häufigsten Fehler</h2>
      <ul>
        <li>Netzwerkname anders geschrieben als der echte (Groß- und Kleinschreibung, Leerzeichen am Ende, „l“ und „I“).</li>
        <li>Falsche Verschlüsselung: Ist das Netz WPA und du wählst „keine“, verbindet sich das Handy nicht.</li>
        <li>Ein verstecktes Netz, ohne die passende Option anzuhaken.</li>
        <li>Ein Code, der zu klein ist, zu wenig Kontrast hat oder spiegelt.</li>
        <li>Ihn nicht mit einem anderen Handy als deinem eigenen getestet zu haben.</li>
      </ul>

      <h2>Und wenn du auch die Speisekarte willst?</h2>
      <p>
        In Bars und Restaurants liegen WLAN und Speisekarte oft auf demselben Tisch. Anders als der WLAN-Code
        ist der QR-Code der Speisekarte dynamisch: Du kannst Gerichte und Preise ändern, ohne neu zu drucken.
        Wie das geht, steht im Ratgeber{' '}
        <Link href="/risorse/menu-qr-code-ristorante">QR-Code-Speisekarte für dein Restaurant erstellen</Link>.
      </p>
    </>
  );
}
