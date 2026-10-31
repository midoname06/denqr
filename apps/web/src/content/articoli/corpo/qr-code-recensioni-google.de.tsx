import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Zufriedene Kunden schreiben selten von sich aus eine Bewertung: nicht weil sie nicht wollen, sondern
        weil es zu viele Schritte sind, dein Profil bei Google zu suchen, zu finden und das Formular zu öffnen.
        Ein QR-Code, der direkt das Fenster „Rezension schreiben“ öffnet, nimmt fast die ganze Mühe weg:
        scannen, Sterne wählen, zwei Zeilen schreiben, fertig.
      </p>

      <h2>1. Hol dir den Bewertungslink bei Google</h2>
      <ol>
        <li>Melde dich in deinem <strong>Google-Unternehmensprofil</strong> an (das Profil, das in Google Maps und in der Suche erscheint).</li>
        <li>Such die Schaltfläche <strong>„Nach Rezensionen fragen“</strong> (oder „Mehr Rezensionen erhalten“).</li>
        <li>Kopiere den Link, den Google anbietet: eine kurze Adresse, die direkt das Bewertungsformular öffnet.</li>
      </ol>
      <p>
        Bevor du weitermachst, öffne den Link am Handy und prüfe, ob er das richtige Profil mit dem Namen
        deines Geschäfts öffnet.
      </p>

      <h2>2. Erstelle den QR-Code</h2>
      <ol>
        <li>
          Öffne den <Link href="/genera/recensioni">QR-Code-Generator für Google-Bewertungen</Link> und füge den
          Link ein.
        </li>
        <li>Passe Farben und Logo an, wenn du möchtest, und achte auf guten Kontrast.</li>
        <li>Füge einen Rahmen mit Handlungsaufforderung hinzu, zum Beispiel „Hat es dir gefallen? Bewerte uns“.</li>
        <li>Lade die Datei als SVG oder PDF für den Druck herunter und teste sie mit dem Handy.</li>
      </ol>
      <p>
        Ein dynamischer QR-Code lohnt sich: Wechselst du eines Tages das Profil oder willst auf eine andere
        Seite verweisen, änderst du das Ziel, ohne neu zu drucken, und siehst nebenbei, wie oft er gescannt
        wird.
      </p>

      <h2>3. Wo du ihn platzierst</h2>
      <ul>
        <li><strong>Im richtigen Moment:</strong> wenn der Kunde gerade zufrieden ist. Am Tisch nach dem Essen, an der Kasse, bei der Lieferung.</li>
        <li><strong>Auf dem Kassenbon</strong> und auf der Dankeskarte im Paket.</li>
        <li><strong>An der Theke oder am Empfang</strong>, auf einem gut sichtbaren Tischaufsteller.</li>
        <li><strong>In E-Mails</strong> zur Bestellbestätigung oder als Dankeschön, als anklickbares Bild.</li>
      </ul>
      <p>
        Es gelten die üblichen Druckregeln: mindestens 3-4 cm auf einem Tischaufsteller, dunkel auf hell, matte
        Oberfläche. Du findest sie alle im Ratgeber{' '}
        <Link href="/risorse/stampare-qr-code">QR-Code drucken, der sich immer scannen lässt</Link>.
      </p>

      <h2>4. Wie du fragst (ohne gegen Googles Regeln zu verstoßen)</h2>
      <p>
        Google hat genaue Regeln für Rezensionen, und wer dagegen verstößt, riskiert gelöschte Bewertungen
        oder Einschränkungen für das Profil. Konkret:
      </p>
      <ul>
        <li><strong>Biete keine Gegenleistung</strong> für eine Bewertung an: keine Rabatte, Geschenke oder Gewinnspiele.</li>
        <li><strong>Frag alle</strong>, nicht nur die Kunden, die du für zufrieden hältst.</li>
        <li><strong>Schreib keine Bewertungen</strong> im Namen von Kunden und lass sie nicht von Mitarbeitern oder Freunden schreiben.</li>
        <li>Frag einfach und ehrlich: „Wenn es dir gefallen hat, hilft uns eine Bewertung sehr“.</li>
      </ul>

      <h2>5. Danach: auf Bewertungen antworten</h2>
      <p>
        Wer auf jede Bewertung antwortet, auch auf kritische, zeigt Lesern, dass das Geschäft präsent und
        aufmerksam ist. Eine kurze, höfliche Antwort auf eine negative Bewertung zählt oft mehr als zehn
        positive.
      </p>

      <h2>Die häufigsten Fehler</h2>
      <ul>
        <li>Den Link zum Profil statt zum Bewertungsformular nutzen: Der Kunde muss die Schaltfläche suchen.</li>
        <li>Den Code dort platzieren, wo niemand stehen bleibt, oder so klein, dass er nicht auffällt.</li>
        <li>Nicht sagen, was beim Scannen passiert.</li>
        <li>Einen Rabatt für die Bewertung anbieten.</li>
      </ul>
    </>
  );
}
