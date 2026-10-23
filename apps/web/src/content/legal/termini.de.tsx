import Link from '@/components/i18n/Link';

/** Nutzungsbedingungen, deutsche Fassung (gleicher Inhalt wie die italienische). */
export function TerminiDe() {
  return (
    <>
      <p>
        Diese Bedingungen regeln die Nutzung von <strong>DenQr</strong>, dem Dienst auf{' '}
        <a href="https://denqr.com">denqr.com</a> zum Erstellen, Gestalten und Auswerten von
        QR-Codes. Mit dem Anlegen eines Kontos oder der Nutzung des Dienstes stimmen Sie dem
        Folgenden zu.
      </p>

      <h2>1. Der Dienst</h2>
      <p>
        Mit DenQr können Sie <strong>statische</strong> QR-Codes (der Inhalt steckt im Code) und{' '}
        <strong>dynamische</strong> QR-Codes erzeugen (der Code verweist auf eine von uns
        verwaltete Kurzadresse, die Sie ändern können und für die Sie Statistiken sehen). Einige
        Funktionen sind kostenpflichtigen Tarifen vorbehalten, wie auf der Preisseite angegeben.
      </p>

      <h2>2. Konto</h2>
      <ul>
        <li>Sie müssen mindestens 16 Jahre alt sein und wahrheitsgemäße Angaben machen.</li>
        <li>Sie sind für die Vertraulichkeit Ihrer Zugangsdaten und für alles verantwortlich, was mit Ihrem Konto geschieht.</li>
        <li>Sie können sich auch mit einem Google-Konto anmelden: In diesem Fall gelten zusätzlich die Bedingungen von Google.</li>
        <li>Sie können Ihr Konto jederzeit in den Einstellungen oder per Nachricht an uns löschen.</li>
      </ul>

      <h2>3. Zulässige Nutzung</h2>
      <p>Sie dürfen DenQr nicht nutzen, um QR-Codes zu erstellen, die auf Inhalte verweisen, die:</p>
      <ul>
        <li>rechtswidrig, diffamierend, gewaltverherrlichend oder hetzerisch sind;</li>
        <li>Phishing, Schadsoftware oder Betrug darstellen oder andere imitieren;</li>
        <li>Urheberrechte, Marken oder die Privatsphäre Dritter verletzen;</li>
        <li>pornografisch oder ohne angemessenen Hinweis für ein allgemeines Publikum ungeeignet sind.</li>
      </ul>
      <p>
        Wir behalten uns vor, QR-Codes und Konten, die gegen diese Regeln verstoßen, je nach
        Schwere mit oder ohne Vorankündigung zu sperren oder zu deaktivieren.
      </p>

      <h2>4. Inhalte</h2>
      <p>
        Die Inhalte, die Sie in QR-Codes eingeben (Links, Texte, Dateien), bleiben Ihre. Sie
        räumen uns nur die technische Lizenz ein, die nötig ist, sie zu speichern, anzuzeigen und
        denjenigen auszuliefern, die den Code scannen. Für ihre Rechtmäßigkeit sind Sie
        verantwortlich.
      </p>

      <h2>5. Tarife, Zahlungen und Verlängerungen</h2>
      <ul>
        <li>Kostenpflichtige Tarife verlängern sich am Ende des gewählten Zeitraums automatisch, sofern Sie nicht vor der Verlängerung kündigen.</li>
        <li>Zahlungen werden von Stripe abgewickelt; wir speichern Ihre Kartendaten nicht.</li>
        <li>Sie können den Tarif jederzeit im Bereich Abrechnung wechseln oder kündigen: Die Kündigung wird zum Ende des bereits bezahlten Zeitraums wirksam.</li>
        <li>Soweit gesetzlich nichts anderes vorgesehen ist, werden bereits gezahlte Beträge nicht erstattet.</li>
      </ul>

      <h2>6. Dynamische QR-Codes und Kontinuität</h2>
      <p>
        Dynamische QR-Codes funktionieren, solange Ihr Konto und der Tarif, der sie enthält, aktiv
        sind. Läuft ein Tarif ab, werden dynamische QR-Codes über die Grenzen des kostenlosen
        Tarifs hinaus <strong>pausiert</strong>, nicht gelöscht: Sie sind wieder aktiv, sobald Sie
        den Tarif reaktivieren.
      </p>

      <p>
        Im <strong>Free-Tarif</strong> bleibt jeder dynamische QR-Code 6 Monate aktiv; eine Woche
        vor dem Ablauf informieren wir Sie per E-Mail. Danach sieht jeder, der ihn scannt, die Seite
        „QR abgelaufen“: Der QR bleibt in Ihrem Dashboard und ist wieder aktiv, sobald Sie zu
        Starter oder Pro wechseln. Ein Free-Konto wird 365 Tage nach der Registrierung mit allen
        QR-Codes, Statistiken und Dateien <strong>endgültig gelöscht</strong>, nachdem wir Sie per
        E-Mail informiert haben; um es zu behalten, wechseln Sie einfach vorher zu einem
        kostenpflichtigen Tarif.
      </p>

      <h2>7. Verfügbarkeit und Haftungsbeschränkung</h2>
      <p>
        Wir bemühen uns, den Dienst stets verfügbar zu halten, können aber keine Unterbrechungsfreiheit
        garantieren. Im gesetzlich zulässigen Rahmen haften wir nicht für indirekte Schäden,
        entgangenen Gewinn oder Datenverlust, die aus der Nutzung oder der Unmöglichkeit der
        Nutzung des Dienstes entstehen. In jedem Fall übersteigt unsere Gesamthaftung nicht den
        Betrag, den Sie in den vorangegangenen 12 Monaten an DenQr gezahlt haben.
      </p>

      <h2>8. Änderungen des Dienstes und der Bedingungen</h2>
      <p>
        Wir können den Dienst und diese Bedingungen ändern. Wesentliche Änderungen teilen wir
        Ihnen mindestens 15 Tage im Voraus per E-Mail mit; wenn Sie den Dienst nach diesem Datum
        weiter nutzen, akzeptieren Sie sie.
      </p>

      <h2>9. Anwendbares Recht und Gerichtsstand</h2>
      <p>
        Diese Bedingungen unterliegen italienischem Recht. Für Verbraucher bleibt der Gerichtsstand
        ihres Wohnorts unberührt; in allen anderen Fällen sind die Gerichte in Mailand zuständig.
      </p>

      <h2>10. Kontakt</h2>
      <p>
        Bei Fragen zu diesen Bedingungen:{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Zu personenbezogenen Daten
        siehe die <Link href="/privacy">Datenschutzerklärung</Link>.
      </p>
    </>
  );
}
