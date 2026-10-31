import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Einen QR-Code zu erstellen dauert eine Minute, und du musst nichts installieren: Du brauchst nur
        einen Online-Generator, den Inhalt (einen Link, das WLAN-Passwort, einen Kontakt …) und einen kurzen
        Test mit dem Handy vor dem Druck. So gehst du Schritt für Schritt vor, und diese Fehler solltest du
        vermeiden.
      </p>

      <h2>Was du brauchst</h2>
      <ul>
        <li><strong>Den Inhalt:</strong> eine Website-Adresse, einen Text, ein WLAN, eine Telefonnummer, eine Datei …</li>
        <li><strong>Einen QR-Code-Generator:</strong> zum Beispiel den <Link href="/genera">kostenlosen Generator von DenQr</Link>, der im Browser läuft, auch auf dem Handy.</li>
        <li><strong>Ein Handy,</strong> um den Code vor der Verwendung zu testen.</li>
      </ul>

      <h2>QR-Code erstellen in 6 Schritten</h2>
      <ol>
        <li>
          <strong>Wähle den Typ.</strong> „Website“ für einen Link, „WLAN“ für dein Netzwerk, „vCard“ für
          deine Kontaktdaten, „Datei“ für ein PDF oder ein Foto, „Text“ für eine Nachricht. Der Typ bestimmt,
          was beim Scannen passiert.
        </li>
        <li><strong>Gib den Inhalt ein.</strong> Füge den Link ein oder fülle die Felder aus: Die Vorschau ändert sich, während du tippst.</li>
        <li>
          <strong>Wähle statisch oder dynamisch.</strong> Ein statischer QR enthält die Daten selbst: Er ist
          für immer kostenlos, lässt sich aber nicht ändern. Ein dynamischer enthält eine kurze Adresse: Du
          kannst das Ziel nach dem Druck ändern und die Scans sehen. Im Zweifel lies{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">statischer oder dynamischer QR-Code</Link>.
        </li>
        <li><strong>Gestalte ihn.</strong> Markenfarben, Form der Module, Logo in der Mitte und ein Rahmen mit „Scan mich“.</li>
        <li><strong>Lade ihn herunter.</strong> PNG für Bildschirme und Dokumente, SVG (Vektor) für die Druckerei.</li>
        <li><strong>Teste ihn.</strong> Scanne ihn mit zwei verschiedenen Handys, in der Größe, in der du ihn druckst.</li>
      </ol>

      <h2>QR-Code am Handy oder am Computer erstellen</h2>
      <p>
        Der Ablauf ist gleich: Der Generator öffnet sich im Browser und funktioniert daher auf iPhone,
        Android, PC und Mac. Am Computer lässt sich der Code bequemer gestalten und als SVG herunterladen; am
        Handy testest du ihn sofort mit der Kamera.
      </p>

      <h2>QR-Code kostenlos erstellen: was wirklich gratis ist</h2>
      <p>
        Bei DenQr sind statische QR-Codes kostenlos, laufen nie ab und haben keine Scan-Grenze; zum
        Herunterladen reicht ein kostenloses Konto. Mit demselben Konto kannst du bis zu 3 dynamische
        QR-Codes ausprobieren, die 6 Monate aktiv bleiben. Bezahlte Tarife brauchst du nur für viele
        dynamische Codes, längere Statistiken oder Funktionen wie die digitale Speisekarte.
      </p>

      <h2>Die häufigsten Fehler</h2>
      <ul>
        <li><strong>Falscher oder vorläufiger Link:</strong> Prüfe die Adresse vor dem Druck; bei einem statischen QR gibt es kein Zurück.</li>
        <li><strong>Zu wenig Kontrast:</strong> immer dunkle Module auf hellem Grund. Hellgelb oder Grau auf Weiß lässt sich nicht scannen.</li>
        <li><strong>Zu klein:</strong> mindestens 2 cm Seitenlänge auf Visitenkarten und Flyern, mehr, wenn aus der Ferne gescannt wird.</li>
        <li><strong>Kein Rand:</strong> Lass rund um den Code einen freien Rand, ohne Text oder Bilder, die ihn berühren.</li>
        <li><strong>Keine Handlungsaufforderung:</strong> Ein Satz wie „Scannen für die Speisekarte“ sagt, warum man scannen soll.</li>
      </ul>
      <p>
        Wie du auch dein Logo einfügst, ohne die Lesbarkeit zu gefährden, steht im Ratgeber{' '}
        <Link href="/risorse/qr-code-con-logo">Logo in einen QR-Code einfügen</Link>.
      </p>
    </>
  );
}
