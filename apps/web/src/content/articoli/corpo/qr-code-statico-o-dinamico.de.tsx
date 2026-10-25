import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoDe() {
  return (
    <>
      <p>
        Wenn du online einen QR-Code erstellst, wirst du früher oder später gefragt, ob er{' '}
        <strong>statisch</strong> oder <strong>dynamisch</strong> sein soll. Das Muster sieht gleich aus: Was
        sich ändert, ist das, was nach dem Druck passiert. Diese Anleitung erklärt den Unterschied in zwei
        Minuten und hilft dir bei der Wahl, damit du Monate später nichts neu drucken musst.
      </p>

      <h2>Was ein statischer QR-Code ist</h2>
      <p>
        Bei einem statischen QR-Code steht die Information <strong>direkt im Muster</strong>: eine
        Webadresse, ein Text, ein WLAN-Passwort. Wer ihn scannt, liest genau diesen Inhalt.
      </p>
      <ul>
        <li>Er funktioniert für immer: Er hängt von keinem Dienst ab, nicht einmal von der Seite, die ihn erstellt hat.</li>
        <li>Er lässt sich nicht ändern. Ändert sich die Adresse, ist der gedruckte Code wertlos.</li>
        <li>Scans lassen sich nicht zählen, weil niemand sieht, wer ihn scannt.</li>
        <li>Je länger der Inhalt, desto dichter und schwerer lesbar wird das Muster.</li>
      </ul>

      <h2>Was ein dynamischer QR-Code ist</h2>
      <p>
        Ein dynamischer QR-Code enthält eine <strong>kurze Adresse</strong>, die der Dienst verwaltet, mit dem
        du ihn erstellst. Beim Scannen geht es über diese Adresse zu dem Ziel, das du festgelegt hast. Das
        Ziel kannst du jederzeit ändern: Der gedruckte Code bleibt gleich.
      </p>
      <ul>
        <li>Du änderst Link, Speisekarte oder Datei, ohne neu zu drucken.</li>
        <li>Du siehst, wie viele Scans du bekommst, an welchen Tagen, zu welcher Uhrzeit, aus welchen Ländern und von welchen Geräten.</li>
        <li>Das Muster bleibt einfach, weil nur eine kurze Adresse darin steckt.</li>
        <li>Du kannst ihn pausieren oder ihm ein Ablaufdatum geben.</li>
        <li>
          Er hängt vom Dienst ab, der ihn verwaltet: Wird das Konto geschlossen, funktioniert der Code nicht
          mehr. Deshalb ist die Wahl des Dienstes wichtig.
        </li>
      </ul>

      <h2>Die Unterschiede kurz erklärt</h2>
      <ul>
        <li><strong>Ändern nach dem Druck:</strong> statisch nein, dynamisch ja.</li>
        <li><strong>Scan-Statistiken:</strong> statisch nein, dynamisch ja.</li>
        <li><strong>Funktioniert auch, wenn der Dienst endet:</strong> statisch ja, dynamisch nein.</li>
        <li><strong>Lesbarkeit:</strong> Das dynamische Muster ist einfacher, vor allem bei langem Inhalt.</li>
        <li><strong>Kosten:</strong> Statisch ist überall kostenlos, dynamisch hat meist Grenzen oder ein Abo.</li>
      </ul>

      <h2>Welchen du wählen solltest</h2>
      <p>Stell dir eine einzige Frage: <strong>Könnte sich dieser Code nach dem Druck ändern müssen?</strong></p>
      <ul>
        <li>
          <strong>Dynamisch</strong> für alles, was sich ändert oder was du messen willst: die Speisekarte
          eines Restaurants, Flyer und Plakate, Visitenkarten, Verpackungen, Kampagnen, Events, ein Link zu
          einer Seite, die sich ändern kann.
        </li>
        <li>
          <strong>Statisch</strong> für Inhalte, die sich nie ändern und die du nicht messen musst: das WLAN
          zu Hause, ein kurzer Text, ein privater Kontakt, ein internes Etikett.
        </li>
      </ul>
      <p>
        Der typische Zweifel: „Ich drucke ihn auf tausend Flyer.“ Wenn tausend Exemplare im Umlauf sind,
        nimm den dynamischen. Ein Fehler im Link, den du nach dem Druck entdeckst, kostet mit einem
        statischen Code tausend Flyer.
      </p>

      <h2>Woran du einen dynamischen QR-Code erkennst</h2>
      <p>
        Scanne ihn und sieh dir die Adresse an, bevor sich die Seite öffnet. Ist es eine kurze Adresse des
        Dienstes (etwa <code>qr.denqr.com/abc123</code>), ist er dynamisch. Ist es direkt die Zielseite, ist
        er statisch.
      </p>

      <h2>So funktioniert es mit DenQr</h2>
      <p>
        Mit DenQr erstellst du statische QR-Codes ohne Grenzen und ohne Abo. Dynamische QR-Codes gibt es im{' '}
        <strong>Free</strong>-Tarif (bis zu 3, je 500 Scans, 6 Monate aktiv) und in den Tarifen{' '}
        <strong>Starter</strong> (ab {euro(PREZZI_SEO.starter.mese)} im Monat) und <strong>Pro</strong> (ab{' '}
        {euro(PREZZI_SEO.pro.mese)} im Monat), die mehr davon enthalten, ohne Scan-Limit und ohne Ablauf. Alle
        Details findest du auf der Seite <Link href="/prezzi">Preise</Link>.
      </p>
      <p>
        Probier es gleich mit einem <Link href="/genera/sito-web">QR-Code für eine Website</Link> aus: Du
        erstellst ihn, druckst ihn und änderst das Ziel im Dashboard, wann immer du willst. Das klappt auch
        für eine <Link href="/genera/file">PDF</Link> oder eine{' '}
        <Link href="/genera/menu">digitale Speisekarte</Link>.
      </p>
    </>
  );
}
