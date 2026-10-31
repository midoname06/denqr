import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Ein QR-Code, der sich nicht scannen lässt, ist schlimmer als gar keiner: Die Leute versuchen es zweimal
        und geben auf. Das Problem ist fast nie der Code selbst, sondern der Druck: zu klein, zu wenig
        Kontrast, Spiegelungen, ein Rand, der beim Schneiden verloren geht. Diese Anleitung sammelt die
        Regeln, die zählen, bevor du hundert Exemplare in die Druckerei schickst.
      </p>

      <h2>1. Die richtige Größe hängt vom Abstand ab</h2>
      <p>
        Die Faustregel: Die Seite des QR-Codes sollte mindestens <strong>ein Zehntel des Abstands</strong>{' '}
        betragen, aus dem gescannt wird. Ein paar Richtwerte:
      </p>
      <ul>
        <li><strong>Visitenkarte, Etikett, Verpackung:</strong> mindestens 2 × 2 cm (gescannt aus 20 cm).</li>
        <li><strong>Tisch, Flyer, Speisekarte:</strong> 3-4 cm (gescannt aus 30-40 cm).</li>
        <li><strong>A4- oder A3-Plakat im Schaufenster:</strong> 8-10 cm (gescannt aus 1 m).</li>
        <li><strong>Großes Plakat oder Werbetafel:</strong> 20 cm und mehr (gescannt aus einigen Metern).</li>
      </ul>
      <p>
        Je länger der Inhalt, desto dichter das Muster und desto mehr Platz braucht es. Ein{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamischer QR-Code</Link> enthält nur eine kurze
        Adresse, bleibt deshalb einfach und lässt sich auch klein gut scannen.
      </p>

      <h2>2. Kontrast: dunkel auf hell</h2>
      <ul>
        <li>Dunkler Code auf hellem Grund. Umgekehrt (hell auf dunkel) lesen ihn nicht alle Handys.</li>
        <li>Nutzt du Markenfarben, nimm den dunkelsten Ton für den Code und einen sehr hellen für den Hintergrund.</li>
        <li>Keine Bilder, Fotos oder Muster hinter dem Code.</li>
        <li>Vorsicht mit Verläufen: in Ordnung, wenn der ganze Code dunkel bleibt, nicht, wenn ein Teil zu hell wird.</li>
      </ul>

      <h2>3. Der weiße Rand rundherum</h2>
      <p>
        Der Standard verlangt einen leeren Bereich rund um den Code, die „Ruhezone“, von mindestens 4 Modulen
        (den kleinen Quadraten, aus denen er besteht). Lass keinen Text, keine Linien oder Rahmen den Code
        berühren und halte auch Abstand zum Schnittrand: Schneidemaschinen weichen um ein paar Millimeter ab.
      </p>

      <h2>4. Das Dateiformat</h2>
      <ul>
        <li><strong>SVG oder PDF</strong> (Vektor) für den professionellen Druck: Sie bleiben in jeder Größe scharf.</li>
        <li><strong>PNG</strong> für Web, E-Mails oder den Bürodrucker; lade es groß herunter und vergrößere es danach nicht.</li>
        <li>Verwende keinen Screenshot des Codes und komprimiere ihn nicht als JPG: Die Kanten werden unscharf.</li>
      </ul>

      <h2>5. Material und Veredelung</h2>
      <ul>
        <li><strong>Mattes</strong> Papier oder matte Laminierung: Spiegelungen auf glänzendem Papier sind Fehlerquelle Nummer eins.</li>
        <li>Vermeide Folien, Heißprägung, Prägedruck und Lack direkt auf dem Code.</li>
        <li>Auf gewölbten Flächen (Flaschen, Tassen) halte ihn im Verhältnis zur Wölbung klein, sonst verzerrt er.</li>
        <li>Draußen sonnenbeständige Materialien verwenden: Ein verblasster Code verliert Kontrast.</li>
      </ul>

      <h2>6. Ein Satz, der sagt, was zu tun ist</h2>
      <p>
        Schreib neben den Code, was passiert: „Scannen für die Speisekarte“, „Scannen und Kontakt speichern“,
        „Mit dem WLAN verbinden“. Viele wissen nicht, dass die Kamera reicht, und ein klarer Satz bringt mehr
        Scans. Ein Rahmen mit Handlungsaufforderung, den du im Generator hinzufügen kannst, erfüllt denselben
        Zweck.
      </p>

      <h2>7. Testen vor der Auflage</h2>
      <ol>
        <li>Druck ein Exemplar in echter Größe auf dem echten Material.</li>
        <li>Scanne es mit mindestens zwei verschiedenen Handys, einem iPhone und einem Android, einem neuen und einem älteren.</li>
        <li>Probier es aus dem echten Abstand und im Licht des Ortes, an dem es hängen wird, auch abends.</li>
        <li>Prüfe, ob es zur richtigen Seite führt. Erst dann bestellst du die Auflage.</li>
      </ol>

      <h2>Kurz zusammengefasst</h2>
      <ul>
        <li>Seite des Codes ≥ ein Zehntel des Scan-Abstands.</li>
        <li>Dunkel auf hell, kein unruhiger Hintergrund.</li>
        <li>Weißer Rand rundherum, weg vom Schnitt.</li>
        <li>SVG oder PDF für den Druck, matte Oberfläche.</li>
        <li>Ein Satz mit Handlungsaufforderung und ein Test vor dem Druck.</li>
      </ul>
      <p>
        Deinen Code erstellst du mit dem <Link href="/genera">QR-Code-Generator</Link>: Beim Speichern prüft
        DenQr das Design und lehnt Varianten ab, die den Code unlesbar machen würden, zum Beispiel mit zu
        wenig Kontrast.
      </p>
    </>
  );
}
