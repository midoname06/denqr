import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoDe() {
  return (
    <>
      <p>
        Eine QR-Code-Speisekarte ist ein Code auf dem Tisch, der Theke oder im Schaufenster, den Gäste mit der
        Handykamera scannen: Die Karte deines Lokals öffnet sich, ohne dass eine App nötig ist. Für ein
        Restaurant, eine Bar oder eine Pizzeria heißt das: keine neue Karte mehr drucken, sobald sich ein
        Preis oder ein Gericht ändert.
      </p>
      <p>
        Diese Anleitung führt dich von der Papierkarte zum druckfertigen QR-Code. Das dauert etwa 20 Minuten.
      </p>

      <h2>Was du vorher brauchst</h2>
      <ul>
        <li>Deine aktuelle Karte: Ein Foto oder ein PDF genügt, oder einfach die Liste der Gerichte mit Preisen.</li>
        <li>Den Namen deines Lokals und, wenn du möchtest, das Logo und ein paar Fotos der Gerichte.</li>
        <li>Für jedes Gericht die anzugebenden Allergene.</li>
      </ul>

      <h2>QR-Code-Speisekarte erstellen, Schritt für Schritt</h2>
      <ol>
        <li>
          <strong>Wähle den Typ „Speisekarte“.</strong> Starte im{' '}
          <Link href="/genera/menu">QR-Code-Generator für Speisekarten</Link> mit der fertigen Vorlage: Sie ist
          schon als digitale Karte aufgebaut, mit Abschnitten (Vorspeisen, Hauptgerichte, Getränke …) und
          Gerichten.
        </li>
        <li>
          <strong>Lade deine bestehende Karte hoch.</strong> Du kannst die Papierkarte fotografieren oder das PDF
          hochladen: DenQr liest Abschnitte, Gerichte und Preise und trägt sie für dich ein. Oder du tippst die
          Gerichte von Hand ein.
        </li>
        <li>
          <strong>Prüfe jeden Eintrag.</strong> Eine automatische Erkennung kann sich bei einem Preis oder Wort
          irren: Kontrolliere Namen, Preise und Beschreibungen vor dem Veröffentlichen. Ergänze bei jedem
          Gericht die Allergene: Gäste müssen diese Information finden können.
        </li>
        <li>
          <strong>Wähle den Stil.</strong> Layout, Farben, Schriften und Fotos deines Lokals. Die Karte muss am
          Handy gut lesbar bleiben: wenige, gut gewählte Fotos, klarer Text, gut sichtbare Preise.
        </li>
        <li>
          <strong>Füge Sprachen hinzu.</strong> Wenn du ausländische Gäste hast, kannst du die Karte übersetzen
          lassen: Jeder wählt seine Sprache, mit demselben QR-Code.
        </li>
        <li>
          <strong>Erzeuge den QR-Code und lade die Datei herunter.</strong> Für den Druck nimm das
          hochwertige Format (SVG oder PDF): Es bleibt auch auf einem großen Aufsteller scharf.
        </li>
      </ol>

      <h2>Warum sich ein dynamischer QR-Code lohnt</h2>
      <p>
        Ein <strong>statischer</strong> QR-Code enthält die Adresse direkt im Muster: Ändert sich die Adresse,
        musst du alles neu drucken. Ein <strong>dynamischer</strong> QR-Code verweist auf eine kurze Adresse,
        die DenQr verwaltet: Das Muster bleibt immer gleich, und du änderst die Karte, wann du willst, auch
        vom Handy. Du änderst um 18:00 Uhr einen Preis, und um 18:01 Uhr sehen ihn die Gäste schon
        aktualisiert, mit demselben QR-Code, der bereits auf deinen Tischen liegt. Für eine Speisekarte ist
        das fast immer die richtige Wahl.
      </p>
      <p>
        Dazu zeigen die Statistiken, wie oft die Karte geöffnet wird, an welchen Tagen und zu welcher Uhrzeit:
        ein konkretes Bild der Stoßzeiten in deinem Lokal.
      </p>

      <h2>Wie du ihn druckst und wo du ihn platzierst</h2>
      <ul>
        <li>
          <strong>Größe:</strong> mindestens 4 × 4 cm auf Tischen; im Schaufenster oder auf Plakaten größer, ab
          8 cm, damit man ihn aus einem Schritt Entfernung scannen kann.
        </li>
        <li>
          <strong>Kontrast:</strong> dunkler Code auf hellem Grund. Vermeide ähnliche Farben für Code und
          Hintergrund und setze den QR-Code nicht auf Bilder oder Muster.
        </li>
        <li>
          <strong>Rand:</strong> Lass rund um den Code weißen Platz, ohne Text, der ihn berührt.
        </li>
        <li>
          <strong>Ein Satz daneben:</strong> „Scannen für die Speisekarte“. Viele wissen nicht, dass die Kamera
          reicht.
        </li>
        <li>
          <strong>Material:</strong> matt laminiert oder ein fester Aufsteller: Spiegelungen auf glänzendem
          Papier erschweren das Scannen.
        </li>
        <li>
          <strong>Wo:</strong> auf jedem Tisch, an der Theke, im Schaufenster und auf dem Kassenbon oder
          Bierdeckel.
        </li>
      </ul>
      <p>
        Bevor du viele Exemplare druckst, teste den Code mit zwei verschiedenen Handys, einem neuen und einem
        älteren, und bei schwachem Licht.
      </p>

      <h2>Die häufigsten Fehler</h2>
      <ul>
        <li>Einen statischen QR-Code drucken, der auf ein PDF zeigt: Bei der ersten Preisänderung musst du alles neu drucken.</li>
        <li>Eine riesige PDF-Karte, die langsam lädt: Bei schwacher Verbindung gibt der Gast auf.</li>
        <li>Die Allergene vergessen oder keine Alternative für Gäste haben, die kein Handy nutzen wollen.</li>
        <li>Den gedruckten Code nicht testen, bevor du ihn verteilst.</li>
      </ul>

      <h2>Was es kostet</h2>
      <p>
        Die digitale Speisekarte ist im Tarif <strong>Starter</strong> (ab {euro(PREZZI_SEO.starter.mese)} im
        Monat) und im Tarif <strong>Pro</strong> (ab {euro(PREZZI_SEO.pro.mese)} im Monat) enthalten. Was jeder
        Tarif umfasst, siehst du auf der Seite <Link href="/prezzi">Preise</Link>.
      </p>
    </>
  );
}
