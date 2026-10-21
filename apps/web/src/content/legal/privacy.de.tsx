import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Datenschutzerklärung, deutsche Fassung (gleicher Inhalt wie die italienische). */
export function PrivacyDe() {
  return (
    <>
      <p>
        Diese Erklärung beschreibt, wie <strong>DenQr</strong> („wir“) die personenbezogenen Daten
        von Personen erhebt und verarbeitet, die <a href="https://denqr.com">denqr.com</a>{' '}
        besuchen, ein Konto anlegen oder einen mit dem Dienst erstellten QR-Code scannen. Sie wird
        gemäß der Verordnung (EU) 2016/679 („DSGVO“) bereitgestellt.
      </p>

      <h2>1. Verantwortlicher</h2>
      <p>
        Verantwortlich ist DenQr. Für alle Anfragen zu Ihren Daten können Sie an{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> oder an{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a> schreiben.
      </p>

      <h2>2. Welche Daten wir erheben</h2>
      <h3>Wenn Sie ein Konto anlegen</h3>
      <ul>
        <li>Name, E-Mail-Adresse und Passwort (nur verschlüsselt gespeichert, nie im Klartext).</li>
        <li>
          Wenn Sie sich mit Google anmelden: Name, E-Mail, Profilbild und eine technische Kennung
          von Google. Wir erhalten Ihr Google-Passwort nicht und haben über diese Angaben hinaus
          keinen Zugriff auf Ihre Google-Daten.
        </li>
        <li>IP-Adresse und Browsertyp bei der Anmeldung, für die Sicherheit des Kontos.</li>
        <li>Inhalte, die Sie in QR-Codes eingeben (Links, Texte, hochgeladene Dateien, Kontaktdaten einer vCard).</li>
        <li>Rechnungsdaten, wenn Sie einen kostenpflichtigen Tarif abschließen.</li>
      </ul>
      <h3>Wenn Sie einen dynamischen QR-Code scannen</h3>
      <ul>
        <li>
          Datum und Uhrzeit des Scans, ungefähres Land und ungefähre Stadt (aus der IP abgeleitet),
          Gerätetyp, Betriebssystem und Browser. Die vollständige IP-Adresse{' '}
          <strong>wird nicht gespeichert</strong>. Die ungefähre Geolokalisierung nutzt die
          Datenbank{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (Lizenz CC BY 4.0), die lokal abgefragt wird: Die IP wird nicht an DB-IP gesendet.
        </li>
      </ul>
      <h3>Wenn Sie uns schreiben oder den Newsletter abonnieren</h3>
      <ul>
        <li>Name, E-Mail, Telefonnummer (falls angegeben) und der Inhalt Ihrer Nachricht.</li>
        <li>Für den Newsletter: E-Mail-Adresse, Anmeldedatum und IP als Nachweis der Einwilligung.</li>
      </ul>

      <h2>3. Warum wir sie verarbeiten</h2>
      <ul>
        <li>
          <strong>Zur Erbringung des Dienstes</strong> (Rechtsgrundlage: Vertragserfüllung): Ihr
          Konto anlegen und verwalten, QR-Codes erzeugen und betreiben, Ihnen die Statistiken
          anzeigen.
        </li>
        <li>
          <strong>Für die Sicherheit</strong> (berechtigtes Interesse): Missbrauch, unbefugte
          Zugriffe und Betrug verhindern.
        </li>
        <li>
          <strong>Für Servicemitteilungen</strong> (Vertragserfüllung): Bestätigung der E-Mail,
          Zurücksetzen des Passworts, Hinweise zum Konto.
        </li>
        <li>
          <strong>Für den Newsletter</strong> (Einwilligung): nur wenn Sie ihn abonnieren, und Sie
          können sich jederzeit über den Link in jeder E-Mail abmelden.
        </li>
        <li>
          <strong>Für gesetzliche Pflichten</strong>: Aufbewahrung steuerlicher Unterlagen.
        </li>
      </ul>

      <h2>4. Wer Daten in unserem Auftrag verarbeitet</h2>
      <p>
        Wir setzen Dienstleister ein, die als Auftragsverarbeiter handeln, alle vertraglich
        gebunden und DSGVO-konform:
      </p>
      <ul>
        <li><strong>Railway</strong> — Hosting der Anwendung und der Datenbank.</li>
        <li><strong>Cloudflare</strong> — Content-Delivery-Netzwerk, Schutz der Website, Speicherung hochgeladener Dateien und E-Mail-Weiterleitung.</li>
        <li><strong>Resend</strong> — Versand der Service-E-Mails und des Newsletters.</li>
        <li><strong>Google</strong> — nur wenn Sie sich mit Ihrem Google-Konto anmelden.</li>
        <li><strong>Stripe</strong> — Zahlungsabwicklung; Kartendaten werden ausschließlich von Stripe verarbeitet und laufen nie über unsere Server.</li>
      </ul>
      <p>
        Einige dieser Anbieter können Daten außerhalb der Europäischen Union verarbeiten, auf
        Grundlage der von der Europäischen Kommission genehmigten Standardvertragsklauseln.
      </p>

      <h2>5. Wie lange wir sie speichern</h2>
      <ul>
        <li>Kontodaten: solange das Konto besteht, danach Löschung innerhalb von 30 Tagen nach seiner Löschung.</li>
        <li>Scan-Statistiken: solange der QR-Code besteht, auf den sie sich beziehen.</li>
        <li>Nachrichten aus dem Kontaktformular: 24 Monate.</li>
        <li>Newsletter-Anmeldung: bis zur Abmeldung.</li>
        <li>Steuerliche Unterlagen: 10 Jahre, wie gesetzlich vorgeschrieben.</li>
      </ul>

      <h2>6. Ihre Rechte</h2>
      <p>
        Sie können jederzeit Auskunft über Ihre Daten, deren Berichtigung oder Löschung, die
        Einschränkung der Verarbeitung und die Datenübertragbarkeit verlangen oder der auf einem
        berechtigten Interesse beruhenden Verarbeitung widersprechen. Sie können Ihre Einwilligung
        zum Newsletter widerrufen, ohne dass dies bereits erfolgte Verarbeitungen berührt.
        Schreiben Sie an <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: Wir antworten
        innerhalb von 30 Tagen.
      </p>
      <p>
        Sie haben außerdem das Recht, bei einer Datenschutzaufsichtsbehörde Beschwerde
        einzulegen, zum Beispiel beim italienischen Garante (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>
        ) oder bei der Behörde Ihres Wohnsitzlandes.
      </p>

      <h2 id="cookie">7. Cookies und Drittanbieter-Dienste</h2>
      <p>
        <strong>Technische Cookies (immer aktiv).</strong> Das Sitzungs-Cookie{' '}
        <code>qrv_session</code>, das Sie angemeldet hält (läuft nach 8 Stunden oder beim Abmelden
        ab), und das temporäre Cookie <code>qrv_oauth_state</code> (10 Minuten), das die Anmeldung
        mit Google schützt. Im Browser speichern wir außerdem einige lokale Einstellungen
        (Cookie-Auswahl, Filter, zuletzt besuchte Seite), die Ihr Gerät nie verlassen.
      </p>
      <p>
        <strong>Statistik (nur mit Ihrer Einwilligung).</strong> Wenn Sie die Kategorie
        „Statistik“ aktivieren, nutzen wir Google Analytics (Google Ireland Ltd.), um in
        aggregierter Form zu verstehen, welche Seiten besucht werden und woher die Besucher
        kommen. Wir deaktivieren die Signale für personalisierte Werbung, und Google verknüpft die
        Daten nicht mit einem Werbeprofil von Ihnen; Analytics 4 speichert keine IP-Adresse. Ohne
        Einwilligung wird das Tool nicht geladen. Ihre Auswahl können Sie über{' '}
        <PreferenzeCookieLink>Cookie-Einstellungen</PreferenzeCookieLink> in der Fußzeile ändern.
      </p>
      <p>
        <strong>Marketing (nur mit Ihrer Einwilligung).</strong> Wenn Sie die Kategorie
        „Marketing“ aktivieren, laden wir das Google-Ads-Tag (Google Ireland Ltd.), um zu messen,
        welche Anzeigen zu neuen Registrierungen und zum Kauf eines Tarifs führen, und um Ihnen
        unsere Anzeigen bei Google zu zeigen. Google kann Werbe-Cookies setzen (zum Beispiel{' '}
        <code>_gcl_au</code>) und Ihre IP-Adresse sowie Browserdaten erhalten; beim Kauf senden wir
        nur den Betrag, nie Kartendaten. Ohne Einwilligung wird das Tag nicht geladen. Ihre
        Auswahl können Sie jederzeit über{' '}
        <PreferenzeCookieLink>Cookie-Einstellungen</PreferenzeCookieLink> in der Fußzeile ändern.
        Hinweise von Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Drittanbieter-Dienste, die nur bei Nutzung geladen werden.</strong> Google Maps im
        Generator für den Standort-QR und im Geofencing (gesuchte Adresse und IP werden an Google
        gesendet); Stripe auf der Zahlungsseite (Kartendaten werden direkt bei Stripe eingegeben,
        wir sehen sie nicht); Unsplash für Stockfotos im digitalen Menü (Vorschaubilder von deren
        CDN). Die Schrift der Website wird von unseren eigenen Servern ausgeliefert, nicht von
        Google Fonts.
      </p>

      <h2>8. Änderungen</h2>
      <p>
        Wir können diese Erklärung aktualisieren. Das Datum oben zeigt die letzte Überarbeitung;
        bei wesentlichen Änderungen informieren wir Sie per E-Mail oder mit einem Hinweis im
        Dienst.
      </p>
    </>
  );
}
