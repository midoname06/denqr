import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Ein QR-Code für ein Video startet einen Film, sobald jemand ihn mit dem Handy scannt: die
        Produktvorstellung auf der Verpackung, eine Montageanleitung im Handbuch, der Gruß des Brautpaars
        auf der Tischkarte, die virtuelle Besichtigung eines Hauses auf dem „Zu verkaufen“-Schild. Kein
        Link zum Abtippen und kein Titel, den man auf YouTube suchen muss.
      </p>
      <p>
        Dieser Leitfaden erklärt die beiden Möglichkeiten (ein Video auf YouTube oder Vimeo oder eine
        MP4-Datei, die bereits online ist), wie du den Code Schritt für Schritt erstellst und wie du
        vermeidest, dass jemand nach dem Scannen vor einem leeren Bildschirm steht.
      </p>

      <h2>Zwei Wege, ein Video zu verknüpfen</h2>
      <ul>
        <li>
          <strong>Ein Link zu YouTube oder Vimeo.</strong> Das Video bleibt dort, wo du es veröffentlicht
          hast, und die QR-Seite zeigt es abspielbereit an. Das ist die richtige Wahl für lange oder
          hochwertige Videos: keine Größenbeschränkung und schnelle Wiedergabe in jedem Netz.
        </li>
        <li>
          <strong>Ein direkter Link zu einer Datei (MP4 oder WebM).</strong> Wenn das Video bereits auf
          deiner Website oder in einem Speicherdienst online ist, füge den Link zur Datei ein: Die
          QR-Seite spielt es ab, ohne über andere Websites zu gehen, ohne Werbung und ohne empfohlene Videos
          am Ende. Das Video bleibt, wo es ist, und belegt bei DenQr keinen Speicherplatz.
        </li>
      </ul>

      <h2>So erstellst du den QR-Code für das Video, Schritt für Schritt</h2>
      <ol>
        <li>
          Öffne den <Link href="/genera/video">QR-Code-Generator für Videos</Link>.
        </li>
        <li>
          Füge den <strong>Link zum Video</strong> ein: YouTube, Vimeo oder den direkten Link zu einer
          .mp4- oder .webm-Datei.
        </li>
        <li>
          Füge einen <strong>Titel</strong> und auf Wunsch zwei Zeilen Beschreibung hinzu: Sie
          erscheinen unter dem Video und erklären, was man gerade sieht.
        </li>
        <li>
          Wenn ein nächster Schritt nötig ist, füge einen <strong>Button</strong> mit Link hinzu:
          „Produkt kaufen“, „Besichtigung buchen“, „Schreib uns auf WhatsApp“.
        </li>
        <li>
          Wähle, ob das Video <strong>von selbst starten</strong> soll. Dann startet es ohne Ton:
          Handys blockieren automatischen Ton, und man schaltet ihn mit einem Tippen ein.
        </li>
        <li>
          Gestalte den Code (Farben, Form, Logo, Rahmen mit Text) und lade ihn als PNG oder SVG
          herunter.
        </li>
        <li>
          <strong>Teste ihn</strong> mit einem iPhone und einem Android-Handy, auch mit mobilen Daten
          und nicht nur im WLAN zu Hause.
        </li>
      </ol>

      <h2>Warum der Video-QR-Code dynamisch ist</h2>
      <p>
        Ein Video lässt sich nicht in einen QR-Code „schreiben“: Der Code enthält nur eine kurze Adresse,
        die zur Seite des Videos führt. Deshalb ist der Video-QR bei DenQr immer{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamisch</Link>, und der Vorteil ist konkret:
        Wenn du morgen eine bessere Version drehst, tauschst du das Video im Dashboard aus und der
        bereits gedruckte Code zeigt sofort die neue. In den{' '}
        <Link href="/risorse/statistiche-qr-code">Statistiken</Link> siehst du außerdem, wie viele
        Menschen ihn scannen, wann und mit welchem Gerät.
      </p>

      <h2>Wo du ihn einsetzt: ein paar konkrete Ideen</h2>
      <ul>
        <li><strong>Verpackungen und Etiketten:</strong> wie man das Produkt benutzt, in 30 Sekunden.</li>
        <li><strong>Handbücher und Anleitungen:</strong> die Montage gezeigt statt beschrieben.</li>
        <li><strong>Immobilien:</strong> die Hausbesichtigung auf dem Aushang im Schaufenster oder an der Tür.</li>
        <li><strong>Events und Hochzeiten:</strong> ein Gruß, der Trailer oder das Erinnerungsvideo.</li>
        <li><strong>Geschäfte und Messen:</strong> die Vorführung eines Produkts neben dem Regal oder am Stand.</li>
        <li><strong>Lebensläufe und Portfolios:</strong> eine kurze Videovorstellung, auf das Blatt gedruckt.</li>
      </ul>

      <h2>So bereitest du das Video für das Handy vor</h2>
      <ul>
        <li>
          <strong>Kurz:</strong> Wer auf der Straße oder im Laden einen Code scannt, schaut nur wenige
          Sekunden. Bring das Wichtigste an den Anfang.
        </li>
        <li>
          <strong>Leicht:</strong> Bei einer MP4-Datei reichen 720p und eine normale Kompression (H.264
          funktioniert überall). Eine riesige Datei lädt mit mobilen Daten langsam.
        </li>
        <li>
          <strong>Ohne Ton verständlich:</strong> Viele schauen mit stummgeschaltetem Ton. Füge
          Untertitel oder Texteinblendungen hinzu.
        </li>
        <li>
          <strong>Hochkant oder quadratisch</strong>, wenn es nur auf dem Handy angesehen wird: Es füllt den
          ganzen Bildschirm.
        </li>
      </ul>

      <h2>Die häufigsten Fehler</h2>
      <ul>
        <li>YouTube-Video auf „privat“ gestellt: Wer den Code scannt, sieht es nicht. Verwende „öffentlich“ oder „nicht gelistet“.</li>
        <li>Ein Code, der direkt zu einer Datei zum Herunterladen führt statt zu einer Seite, die sie abspielt.</li>
        <li>Kein Text neben dem Code: Schreib „Video ansehen“ oder „Scannen und sehen, wie es aufgebaut wird“.</li>
        <li>Ein zu kleiner oder kontrastarmer Code. Die richtigen Maße findest du im Leitfaden <Link href="/risorse/stampare-qr-code">QR-Code drucken</Link>.</li>
        <li>Ihn nicht außerhalb des heimischen WLANs getestet zu haben.</li>
      </ul>
    </>
  );
}
