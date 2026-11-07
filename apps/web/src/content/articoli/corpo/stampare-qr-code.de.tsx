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
      <h2>Einen QR-Code in 3 Schritten drucken</h2>
      <ol>
        <li>
          <strong>Erstelle den Code</strong> mit dem <Link href="/genera">QR-Code-Generator</Link>: Wähle den Typ
          (Website, Speisekarte, WLAN, Visitenkarte …), gib den Inhalt ein und passe Farben und Logo an.
        </li>
        <li>
          <strong>Lade ihn zum Drucken herunter</strong>: als <strong>SVG</strong>, kostenlos und in jeder Größe
          scharf, oder als <strong>PDF</strong>, bereits auf einer A4-Seite für den Drucker angeordnet (in den
          kostenpflichtigen Tarifen). Für einen kleinen Druck reicht auch ein großes PNG.
        </li>
        <li>
          <strong>Druck ein Testexemplar</strong> in Originalgröße und scanne es mit zwei Handys, bevor du alle
          Exemplare druckst.
        </li>
      </ol>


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
      <p>
        Ein <strong>Vektor-QR-Code</strong> besteht nicht aus Pixeln, sondern aus Formen: Du kannst ihn vom Etikett
        bis zur Plakatwand vergrößern, und die Kanten bleiben perfekt. Deshalb verlangen Druckereien dieses
        Format. Bei DenQr lädst du das SVG kostenlos herunter, auch für statische Codes; das druckfertige PDF gibt
        es ab dem Starter-Tarif und EPS mit Pro. Bei 300 dpi, der üblichen Druckauflösung, ist ein PNG mit 1024
        Pixeln etwa 8,7 cm breit und eines mit 2048 Pixeln etwa 17 cm: Darüber werden die Kanten unscharf.
      </p>

      <h2>5. Material und Veredelung</h2>
      <ul>
        <li><strong>Mattes</strong> Papier oder matte Laminierung: Spiegelungen auf glänzendem Papier sind Fehlerquelle Nummer eins.</li>
        <li>Vermeide Folien, Heißprägung, Prägedruck und Lack direkt auf dem Code.</li>
        <li>Auf gewölbten Flächen (Flaschen, Tassen) halte ihn im Verhältnis zur Wölbung klein, sonst verzerrt er.</li>
        <li>Draußen sonnenbeständige Materialien verwenden: Ein verblasster Code verliert Kontrast.</li>
      </ul>
      <h2>QR-Codes auf Aufkleber und Etiketten drucken</h2>
      <p>
        Aufkleber sind einer der praktischsten Wege, einen QR-Code in die echte Welt zu bringen: ins Schaufenster,
        an die Kasse, auf ein Produkt oder eine Maschine. Ein paar konkrete Tipps:
      </p>
      <ul>
        <li><strong>Größe:</strong> Der Code sollte mindestens 2 × 2 cm groß sein, ohne den weißen Rand. Bei einem runden Aufkleber muss das Quadrat des Codes vollständig im Kreis liegen.</li>
        <li><strong>Material:</strong> mattes Vinyl oder mattes Klebepapier; glänzendes Vinyl spiegelt und erschwert das Scannen.</li>
        <li><strong>Auf Glas:</strong> Wenn der Aufkleber an ein Schaufenster kommt, druck ihn mit deckend weißem Hintergrund: Ein Code auf transparenter Folie lässt sich vor einem dunklen Innenraum nicht scannen.</li>
        <li><strong>Etikettenbögen:</strong> Lade den Code als SVG oder PDF herunter und setze ihn in die Vorlage deines Etikettenbogens, um viele auf einmal zu drucken.</li>
        <li><strong>Draußen:</strong> Verwende UV-beständiges, laminiertes Vinyl, damit der Code in der Sonne nicht an Kontrast verliert.</li>
      </ul>
      <p>
        Wenn die Aufkleber lange hängen bleiben, nimm einen{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamischen QR-Code</Link>: Ändern sich Website oder Angebot,
        aktualisierst du das Ziel, ohne etwas abzulösen oder neu zu drucken.
      </p>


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
