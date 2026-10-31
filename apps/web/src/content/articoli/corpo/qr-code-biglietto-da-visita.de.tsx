import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Ein QR-Code auf der Visitenkarte kann, was eine Papierkarte nicht kann: Wer ihn scannt, hat deine
        Kontaktdaten sofort im Handy, ohne Nummern und Adressen abzutippen. Der passende QR-Code-Typ heißt{' '}
        <strong>vCard</strong>, nach dem Standardformat für Kontakte, das iPhone und Android von sich aus
        verstehen.
      </p>
      <p>
        In dieser Anleitung siehst du, wie du ihn erstellst, welche Daten hineingehören, wie du zwischen der
        festen und der aktualisierbaren Version wählst und wie du ihn so druckst, dass er sich immer scannen
        lässt.
      </p>

      <h2>Zwei Wege zum QR-Code für die Visitenkarte</h2>
      <h3>Statische vCard: Der Kontakt steckt im Code</h3>
      <p>
        Deine Daten stehen im Muster. Wer den Code scannt, sieht die Kontaktkarte und speichert sie mit einem
        Tipp im Adressbuch.
      </p>
      <ul>
        <li>Sie funktioniert für immer und hängt von keinem Dienst ab.</li>
        <li>Sie lässt sich nicht ändern: Wechselst du Nummer oder Position, bleibt der gedruckte Code der alte.</li>
        <li>Je mehr Felder du einträgst, desto dichter wird das Muster und desto schwerer lesbar auf einer kleinen Karte.</li>
      </ul>
      <h3>Dynamische vCard: eine Profilseite, die du aktualisieren kannst</h3>
      <p>
        Der Code enthält eine kurze Adresse, die eine Seite mit deinen Daten und Links öffnet. Die Seite
        kannst du jederzeit ändern, auch nachdem die Karten gedruckt sind.
      </p>
      <ul>
        <li>Du aktualisierst Telefon, Position, Website und Social-Media-Profile, ohne neu zu drucken.</li>
        <li>Das Muster bleibt einfach und lässt sich deshalb besser scannen.</li>
        <li>Du siehst, wie oft der Code gescannt wird.</li>
        <li>Sie hängt vom Dienst ab: Der Code funktioniert, solange das Konto aktiv ist.</li>
      </ul>
      <p>
        Wenn du viele Karten druckst oder sich Position und Kontaktdaten ändern können, nimm die{' '}
        <strong>dynamische</strong> Version. Sind es wenige Karten und bleiben die Daten gleich, reicht die
        statische. Den Unterschied erklärt der Ratgeber{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">statischer oder dynamischer QR-Code</Link>.
      </p>

      <h2>Welche Daten hineingehören</h2>
      <p>
        Die Karte ist klein und die Aufmerksamkeit kurz: Nimm auf, was nötig ist, damit man dich zurückruft.
      </p>
      <ul>
        <li><strong>Vor- und Nachname</strong>, bei Bedarf Position und Firma.</li>
        <li><strong>Eine Telefonnummer</strong> (die, unter der du wirklich angerufen werden willst) und <strong>eine E-Mail-Adresse</strong>.</li>
        <li><strong>Die Website</strong>, falls du eine hast.</li>
        <li><strong>Berufliche Profile</strong> (zum Beispiel LinkedIn), wenn du sie für die Arbeit nutzt.</li>
        <li>Die Adresse nur, wenn Kunden zu dir kommen.</li>
      </ul>
      <p>
        Denk an den Datenschutz: Die Daten einer statischen vCard sind <strong>für alle lesbar</strong>, die
        den Code scannen, auch für Fremde, die ihn auf einem Tisch fotografieren. Verwende geschäftliche
        Kontaktdaten, nicht dein privates Handy oder deine Wohnadresse.
      </p>

      <h2>vCard-QR-Code erstellen, Schritt für Schritt</h2>
      <ol>
        <li>
          Öffne den <Link href="/genera/vcard">vCard-QR-Code-Generator</Link>.
        </li>
        <li>Fülle die Felder aus: Name, Position, Firma, Telefon, E-Mail, Website und Social-Media-Profile.</li>
        <li>
          Wähle den Stil: deine Markenfarben oder Schwarz auf Weiß. Kontrast ist wichtiger als Optik.
        </li>
        <li>Lade den Code als SVG oder hochauflösendes PNG herunter, beides eignet sich für den Druck.</li>
        <li>
          <strong>Teste ihn</strong> mit einem iPhone und einem Android-Handy, bevor die Karten in die
          Druckerei gehen: Es sollte anbieten, den Kontakt mit den richtigen Daten zu speichern.
        </li>
      </ol>

      <h2>So druckst du ihn auf die Karte</h2>
      <ul>
        <li>
          <strong>Größe:</strong> mindestens 2 × 2 cm. Auf der Rückseite einer Standardkarte passt ein Code
          mit 2,5 cm gut.
        </li>
        <li>
          <strong>Kontrast und Rand:</strong> dunkler Code auf hellem Grund, mit weißem Platz rundherum und
          ohne Text, der ihn berührt.
        </li>
        <li>
          <strong>Papier und Veredelung:</strong> mattes Papier. Vermeide Folien, Heißprägung oder Prägedruck
          auf dem Code: Spiegelungen machen ihn unlesbar.
        </li>
        <li>
          <strong>Ein Satz daneben:</strong> „Kontakt speichern“ oder „Scannen und in den Kontakten speichern“.
          Viele wissen nicht, dass die Kamera reicht.
        </li>
        <li>
          <strong>Probedruck:</strong> Druck ein Exemplar und scanne es mit zwei verschiedenen Handys, bevor du
          die Karten bestellst.
        </li>
      </ul>

      <h2>Wo du denselben QR-Code noch nutzen kannst</h2>
      <ul>
        <li>In deiner E-Mail-Signatur und in Präsentationen.</li>
        <li>Auf einem Roll-up oder an deinem Messestand.</li>
        <li>Auf einem Schaufenster oder Firmenwagen, für alle, die die Nummer nicht abschreiben wollen.</li>
      </ul>

      <h2>Die häufigsten Fehler</h2>
      <ul>
        <li>Zu viele Felder in eine statische vCard packen: Bei 2 cm wird der Code unlesbar.</li>
        <li>Den Code zu klein oder auf glänzender Veredelung drucken.</li>
        <li>Ein privates Handy angeben und es später wechseln, ohne den Code aktualisieren zu können.</li>
        <li>Die gedruckte Karte nicht mit einem anderen Handy als dem eigenen testen.</li>
      </ul>

      <h2>Und wenn du mehr als einen Kontakt willst?</h2>
      <p>
        Brauchst du eine Seite mit mehreren Links, einem Button „Kontakt speichern“ und deinen
        Social-Media-Profilen, gibt es <Link href="/denqr-page">DenQr Page</Link>: eine Seite, die du mit
        deinem QR-Code verbindest, in wenigen Minuten fertig.
      </p>
    </>
  );
}
