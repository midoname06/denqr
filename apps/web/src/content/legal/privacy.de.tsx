import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Datenschutzerklärung, deutsche Fassung (gleicher Inhalt wie die italienische). */
export function PrivacyDe() {
  return (
    <>
      <p>
        Diese Erklärung beschreibt, wie <strong>DenQr</strong> („wir“) personenbezogene Daten von
        Personen erhebt und verarbeitet, die <a href="https://denqr.com">denqr.com</a> besuchen, ein
        Konto erstellen, einen mit dem Dienst erstellten QR-Code scannen oder eine mit einem QR-Code
        verknüpfte Seite ausfüllen (Formulare, Quiz, Abstimmungen, Ideen, Fundsachen). Sie erfolgt
        gemäß Art. 13 und 14 der Verordnung (EU) 2016/679 („DSGVO“) und dem italienischen
        Datenschutzgesetz (Gesetzesdekret 196/2003).
      </p>

      <h2>1. Verantwortlicher</h2>
      <p>
        Verantwortlicher ist <strong>[ANGABEN ZUM VERANTWORTLICHEN: Name oder Firma, Anschrift,
        USt-IdNr. oder Steuernummer]</strong>, der den Dienst DenQr betreibt. Für alle Anfragen zu
        Ihren Daten können Sie an <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> oder an{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a> schreiben. Wir haben keinen
        Datenschutzbeauftragten (DSB) benannt, da dies für unsere Tätigkeit nicht vorgeschrieben ist.
      </p>

      <h2>2. Welche Daten wir erheben</h2>
      <h3>Wenn Sie ein Konto erstellen</h3>
      <ul>
        <li>Name, E-Mail-Adresse und Passwort (nur verschlüsselt gespeichert, nie im Klartext).</li>
        <li>
          Bei Anmeldung mit Google: Name, E-Mail, Profilbild und eine technische Kennung von Google.
          Wir erhalten Ihr Google-Passwort nicht und können darüber hinaus nicht auf Ihre
          Google-Daten zugreifen.
        </li>
        <li>
          IP-Adresse und Browsertyp bei der Anmeldung und bei Anmeldeversuchen, zur Sicherheit des
          Kontos; die IP erscheint auch im Aktivitätsprotokoll Ihres Arbeitsbereichs.
        </li>
        <li>Inhalte, die Sie in die QR-Codes eintragen (Links, Texte, hochgeladene Dateien, Kontakte einer vCard).</li>
        <li>E-Mail-Adressen der Personen, die Sie in Ihren Arbeitsbereich einladen.</li>
        <li>Rechnungsdaten, wenn Sie einen kostenpflichtigen Tarif abschließen.</li>
      </ul>
      <h3>Wenn Sie einen dynamischen QR-Code scannen</h3>
      <ul>
        <li>
          Datum und Uhrzeit des Scans, ungefähres Land und ungefähre Stadt (aus der IP abgeleitet),
          Gerätetyp, Betriebssystem, Browser, Sprache und verweisende Website. Die vollständige
          IP-Adresse wird <strong>nicht gespeichert</strong>: Um eindeutige Besucher zu zählen,
          speichern wir nur einen verschlüsselten Fingerabdruck (einen Hash mit einem täglich
          wechselnden geheimen Schlüssel), aus dem sich die IP nicht wiederherstellen lässt. Die
          ungefähre Standortbestimmung nutzt die Datenbank{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (Lizenz CC BY 4.0), lokal abgefragt: Die IP wird nicht an DB-IP gesendet.
        </li>
      </ul>
      <h3>Wenn Sie eine mit einem QR-Code verknüpfte Seite ausfüllen</h3>
      <p>
        Unsere Kunden können mit DenQr Formulare (DenQr Form), Quiz, Abstimmungen, Ideenräume
        (IdeaLab), Seiten mit mehreren Links (DenQr Page) und QR-Codes für Fundsachen (DenQr Lost)
        erstellen. Wenn Sie sie nutzen, verarbeiten wir die Daten, die Sie eingeben (zum Beispiel
        Antworten, Name, E-Mail, Telefon, Stimme, Idee oder Nachricht), sowie einen verschlüsselten
        Fingerabdruck der IP und ein technisches Cookie, die doppelte Stimmen oder Einsendungen
        verhindern. Verantwortlicher für diese Daten ist der Kunde, der die Seite erstellt hat: Wir
        verarbeiten sie in seinem Auftrag als Auftragsverarbeiter (Art. 28 DSGVO) und nur, um den
        Dienst zu betreiben. Um Ihre Rechte auszuüben, wenden Sie sich an denjenigen, der Ihnen den
        QR-Code angeboten hat; wenn Sie nicht wissen, wer das ist, schreiben Sie uns und wir helfen Ihnen. Bei
        DenQr Lost leiten wir Ihre Nachricht mit den Kontaktdaten, die Sie angeben möchten, an den
        Eigentümer des Gegenstands weiter, ohne Ihnen seine Daten zu zeigen.
      </p>
      <h3>Wenn Sie uns schreiben oder den Newsletter abonnieren</h3>
      <ul>
        <li>Name, E-Mail, Telefon (falls angegeben) und Inhalt der Nachricht.</li>
        <li>Für den Newsletter: E-Mail-Adresse, Anmeldedatum und IP als Nachweis der Einwilligung.</li>
      </ul>
      <h3>Welche Daten erforderlich sind</h3>
      <p>
        Name, E-Mail und Passwort (oder die Anmeldung mit Google) sind für die Erstellung des Kontos
        erforderlich: Ohne sie können wir den Dienst nicht erbringen. Rechnungsdaten werden nur für
        kostenpflichtige Tarife benötigt. Alles andere (Telefon, Newsletter-Anmeldung, Statistik-
        und Marketing-Cookies) ist freiwillig, und der Dienst funktioniert auch ohne.
      </p>

      <h2>3. Wozu wir sie verarbeiten</h2>
      <ul>
        <li>
          <strong>Zur Erbringung des Dienstes</strong> (Rechtsgrundlage: Vertragserfüllung, Art.
          6 Abs. 1 lit. b DSGVO): Ihr Konto erstellen und verwalten, QR-Codes und verknüpfte Seiten
          erzeugen und betreiben, Ihnen Statistiken anzeigen.
        </li>
        <li>
          <strong>Zur Sicherheit</strong> (berechtigtes Interesse, Art. 6 Abs. 1 lit. f): Missbrauch,
          unbefugte Zugriffe und Betrug verhindern.
        </li>
        <li>
          <strong>Für Servicemitteilungen</strong> (Vertragserfüllung): Bestätigung der E-Mail,
          Zurücksetzen des Passworts, Hinweise zu Konto, Tarifen und Fristen.
        </li>
        <li>
          <strong>Für Newsletter und Tipps per E-Mail</strong> (Einwilligung, Art. 6 Abs. 1 lit. a):
          nur wenn Sie bei der Registrierung das Kästchen ankreuzen oder in den Einstellungen
          „Neuigkeiten“ aktivieren. Sie können die Einwilligung jederzeit in den Einstellungen oder
          über den Link in jeder E-Mail widerrufen.
        </li>
        <li>
          <strong>Für Website-Statistiken und Anzeigenmessung</strong> (Einwilligung): nur wenn Sie
          im Cookie-Banner zustimmen (siehe Punkt 8).
        </li>
        <li>
          <strong>Aufgrund gesetzlicher Pflichten</strong> (Art. 6 Abs. 1 lit. c): Aufbewahrung von
          Steuerunterlagen und Beantwortung behördlicher Anfragen.
        </li>
      </ul>
      <p>
        Wir treffen keine ausschließlich auf automatisierter Verarbeitung beruhenden Entscheidungen,
        die Ihnen gegenüber rechtliche Wirkung entfalten, und erstellen keine Profile zu
        Werbezwecken.
      </p>

      <h2>4. Wer Daten in unserem Auftrag verarbeitet</h2>
      <p>
        Wir arbeiten mit Anbietern, die als Auftragsverarbeiter tätig sind und durch einen
        Auftragsverarbeitungsvertrag gebunden sind:
      </p>
      <ul>
        <li><strong>Railway</strong> (USA) — Hosting der Anwendung und der Datenbank.</li>
        <li><strong>Cloudflare</strong> (USA) — Content Delivery, Schutz der Website, Speicherung hochgeladener Dateien und der Backups, E-Mail-Weiterleitung.</li>
        <li><strong>Resend</strong> (USA) — Versand der Service-E-Mails und, nur mit Ihrer Einwilligung, des Newsletters.</li>
        <li><strong>Stripe</strong> (Irland/USA) — Zahlungsabwicklung; Kartendaten werden ausschließlich von Stripe verarbeitet und laufen nie über unsere Server.</li>
        <li><strong>Anthropic</strong> (USA) — künstliche Intelligenz, um eine fotografierte Speisekarte zu lesen, eine Speisekarte zu übersetzen und Fragen für ein Formular vorzuschlagen; erhält nur die Datei oder den Text, den Sie für diese Funktion senden, und nutzt sie nicht zum Training seiner Modelle.</li>
        <li><strong>Google</strong> (Irland/USA) — nur wenn Sie sich mit Google anmelden, die Google-Karte im Standort-QR nutzen oder Statistik- bzw. Marketing-Cookies akzeptieren.</li>
      </ul>
      <p>
        Datenbank und Anwendung befinden sich in den <strong>Vereinigten Staaten</strong>: Ihre
        Daten werden daher außerhalb des Europäischen Wirtschaftsraums übermittelt. Die Übermittlung
        erfolgt, soweit verfügbar, an Anbieter, die nach dem EU-U.S. Data Privacy Framework
        zertifiziert sind, und in jedem Fall auf Grundlage der von der Europäischen Kommission
        genehmigten Standardvertragsklauseln (Art. 46 DSGVO). Eine Kopie dieser Garantien können Sie
        unter <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> anfordern.
      </p>
      <p>Wir verkaufen Ihre Daten nicht und geben sie nicht an Dritte für deren eigenes Marketing weiter.</p>

      <h2>5. Wie lange wir sie speichern</h2>
      <ul>
        <li>Kontodaten: solange das Konto besteht, danach innerhalb von 30 Tagen nach der Löschung entfernt.</li>
        <li>Konten im Free-Tarif: 365 Tage nach der Registrierung mit QR-Codes, Statistiken und Dateien gelöscht, nach einem Hinweis per E-Mail (außer bei Wechsel zu einem kostenpflichtigen Tarif).</li>
        <li>Im Free-Tarif hochgeladene Dateien: 30 Tage, danach mit Hinweis gelöscht.</li>
        <li>QR-Codes im Papierkorb: nach 30 Tagen endgültig gelöscht.</li>
        <li>Scan-Statistiken, Antworten auf Formulare und Quiz, Stimmen und Ideen: solange der zugehörige QR-Code besteht oder bis der Kunde sie löscht.</li>
        <li>Nachrichten von DenQr Lost: 12 Monate.</li>
        <li>Anmeldeversuche (E-Mail, IP, Browser): 90 Tage. Abgelaufene Sitzungen: 30 Tage. IP-Adressen im Aktivitätsprotokoll: 12 Monate.</li>
        <li>Supportanfragen und Nachrichten aus dem Kontaktformular: 24 Monate nach Abschluss.</li>
        <li>Newsletter-Anmeldung: bis zum Widerruf der Einwilligung.</li>
        <li>Steuerunterlagen: 10 Jahre, wie gesetzlich vorgeschrieben.</li>
        <li>Sicherungskopien: Gelöschte Daten bleiben höchstens 14 Tage in den automatischen Backups.</li>
      </ul>

      <h2>6. Ihre Rechte</h2>
      <p>
        Sie können jederzeit Auskunft über Ihre Daten, deren Berichtigung oder Löschung, die
        Einschränkung der Verarbeitung und die Datenübertragbarkeit verlangen oder der auf
        berechtigtem Interesse beruhenden Verarbeitung widersprechen. Erteilte Einwilligungen
        (Newsletter, Statistik- und Marketing-Cookies) können Sie jederzeit widerrufen, ohne dass
        dies die bereits erfolgte Verarbeitung berührt. Schreiben Sie an{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: Wir antworten innerhalb von 30
        Tagen. Manches können Sie selbst im Dashboard erledigen (Profil bearbeiten, Statistiken und
        Antworten als CSV exportieren); um Ihr Konto zu löschen, schreiben Sie uns.
      </p>
      <p>
        Sie haben außerdem das Recht, Beschwerde bei der italienischen Datenschutzbehörde (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>)
        oder bei der Aufsichtsbehörde des EU-Landes einzulegen, in dem Sie leben oder arbeiten.
      </p>

      <h2>7. Mindestalter</h2>
      <p>
        Der Dienst ist Personen ab 16 Jahren vorbehalten. Wir erheben wissentlich keine Daten von
        Minderjährigen unter 16 Jahren: Wenn Sie glauben, dass uns ein Minderjähriger
        personenbezogene Daten übermittelt hat, schreiben Sie uns und wir löschen sie.
      </p>

      <h2 id="cookie">8. Cookies und Dienste Dritter</h2>
      <p>
        <strong>Technische Cookies (immer aktiv).</strong> Auf der Website: das Sitzungscookie{' '}
        <code>qrv_session</code>, das Sie angemeldet hält (läuft nach 8 Stunden oder beim Abmelden
        ab), und während der Anmeldung mit Google die temporären Cookies{' '}
        <code>qrv_oauth_state</code>, <code>qrv_oauth_next</code>, <code>qrv_oauth_lingua</code> und{' '}
        <code>qrv_oauth_newsletter</code> (10 Minuten), die die Anmeldung schützen und Seite,
        Sprache und Newsletter-Wahl speichern. Auf den Seiten der QR-Codes (
        <code>qr.denqr.com</code>): <code>dq_vote</code>, <code>dq_votante</code> und{' '}
        <code>dq_quiz</code>, die doppeltes Abstimmen oder Antworten verhindern. Außerdem speichern
        wir im Browser einige lokale Einstellungen (Cookie-Wahl, Filter, zuletzt besuchte Seite),
        die Ihr Gerät nie verlassen.
      </p>
      <p>
        <strong>Statistik (nur mit Ihrer Einwilligung).</strong> Wenn Sie die Kategorie
        „Statistik“ aktivieren, nutzen wir Google Analytics (Google Ireland Ltd.), um in
        aggregierter Form zu verstehen, welche Seiten besucht werden und woher die Besucher kommen.
        Wir deaktivieren die Signale für personalisierte Werbung, und Google verknüpft die Daten
        nicht mit einem Werbeprofil von Ihnen; Analytics 4 speichert keine IP-Adressen. Ohne
        Einwilligung wird das Tool nicht geladen. Sie können Ihre Wahl über{' '}
        <PreferenzeCookieLink>Cookie-Einstellungen</PreferenzeCookieLink>{' '}
        in der Fußzeile ändern.
      </p>
      <p>
        <strong>Marketing (nur mit Ihrer Einwilligung).</strong> Wenn Sie die Kategorie
        „Marketing“ aktivieren, laden wir das Google-Ads-Tag (Google Ireland Ltd.), um zu messen,
        welche Anzeigen neue Registrierungen und Tarifkäufe bringen, und um Ihnen unsere Anzeigen bei
        Google zu zeigen. Google kann Werbe-Cookies setzen (zum Beispiel <code>_gcl_au</code>) und
        Ihre IP-Adresse sowie Browserdaten erhalten; bei einem Kauf senden wir nur den Betrag, nie
        Kartendaten. Ohne Einwilligung wird das Tag nicht geladen. Sie können Ihre Wahl jederzeit
        über{' '}
        <PreferenzeCookieLink>Cookie-Einstellungen</PreferenzeCookieLink>{' '}
        in der Fußzeile ändern. Hinweise von Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Dienste Dritter, die nur bei Nutzung geladen werden.</strong> Die Karte im
        Standort-QR und im Geofencing (Google Maps oder OpenStreetMap mit der Adresssuche Nominatim:
        gesuchte Adresse und IP werden an den Kartenanbieter gesendet); Stripe auf der
        Zahlungsseite (Kartendaten werden direkt bei Stripe eingegeben, wir sehen sie nicht);
        Unsplash für Stockfotos in der digitalen Speisekarte (Vorschaubilder aus deren CDN);
        YouTube-Videos in einer DenQr Page (im erweiterten Datenschutzmodus, youtube-nocookie.com).
        Die Schrift von denqr.com wird von unseren eigenen Servern geliefert; die QR-Code-Seiten auf
        qr.denqr.com und einige E-Mails laden sie von Google Fonts, das dabei die IP-Adresse erhält.
      </p>

      <h2>9. Nutzer in Brasilien und anderen Ländern</h2>
      <p>
        Wenn Sie in Brasilien leben, verarbeiten wir Ihre Daten auch gemäß der Lei Geral de Proteção
        de Dados (LGPD, Gesetz 13.709/2018) auf denselben oben genannten Rechtsgrundlagen. Sie haben
        das Recht auf Bestätigung der Verarbeitung, Auskunft, Berichtigung, Anonymisierung, Sperrung
        oder Löschung nicht erforderlicher Daten, Datenübertragbarkeit, Information über die
        Weitergabe an Dritte und Widerruf der Einwilligung, indem Sie an{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> schreiben, und können Beschwerde
        bei der Autoridade Nacional de Proteção de Dados (ANPD) einlegen. Nutzer im Vereinigten
        Königreich und in der Schweiz haben dieselben Rechte wie nach der DSGVO, mit Beschwerde beim
        ICO bzw. beim EDÖB.
      </p>

      <h2>10. Sicherheit</h2>
      <p>
        Wir schützen die Daten mit verschlüsselten Verbindungen (HTTPS), mit Hash-Verfahren
        gespeicherten Passwörtern, optionaler Zwei-Schritt-Verifizierung, auf befugtes Personal
        beschränkten Zugriffen und täglichen Backups. Sollte es zu einer Datenschutzverletzung
        kommen, die Ihre Rechte gefährden kann, melden wir sie der italienischen
        Datenschutzbehörde und, wo vorgesehen, auch Ihnen.
      </p>

      <h2>11. Änderungen</h2>
      <p>
        Wir können diese Erklärung aktualisieren. Das Datum oben zeigt die letzte Überarbeitung; bei
        wesentlichen Änderungen informieren wir Sie per E-Mail oder mit einem Hinweis im Dienst.
      </p>
    </>
  );
}
