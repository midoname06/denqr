import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Ein runder QR-Code wirkt besser auf einem Aufkleber, einem Flaschendeckel, einem Button oder neben
        einem runden Logo. Der Code selbst bleibt ein quadratisches Raster, denn so liest ihn das Handy, aber
        du kannst ihn auf drei Arten rund machen: mit abgerundeten Modulen, runden Ecken und einem
        Kreisrahmen. So geht es, ohne dass die Lesbarkeit leidet.
      </p>

      <h2>Warum ein QR-Code nicht wirklich rund sein kann</h2>
      <p>
        Das Handy erkennt einen QR an den drei Quadraten in den Ecken (den „Augen“) und liest die Daten aus
        einem Raster kleiner Quadrate, den Modulen. Schneidest du den Code kreisförmig zu, verlierst du Ecken
        und Module, und der Code funktioniert nicht mehr. Was du tun kannst: die{' '}
        <strong>Formen abrunden</strong> und den Code in einen Kreis setzen, ohne das Raster anzutasten.
      </p>

      <h2>Runden QR-Code mit DenQr erstellen</h2>
      <ol>
        <li>Öffne den <Link href="/genera">Generator</Link>, wähle den Typ und gib den Inhalt ein.</li>
        <li>Wähle unter <strong>Vorlage</strong> eine weiche Modulform, zum Beispiel <strong>Abgerundet</strong> oder <strong>Floral</strong>.</li>
        <li>Wähle unter <strong>Augen</strong> die Form <strong>Kreis</strong>: Die Ecken werden rund, und der Code sieht sofort anders aus.</li>
        <li>Wähle unter <strong>Rahmen</strong> <strong>Kreis</strong>, <strong>Gefüllter Kreis</strong>, <strong>Ring</strong> oder <strong>Gepunkteter Kreis</strong> und schreib eine Aufforderung wie „Scan mich“.</li>
        <li>Lade das SVG herunter, wenn der Code in die Druckerei oder auf einen gestanzten Aufkleber kommt, und teste ihn mit dem Handy.</li>
      </ol>

      <h2>Welche Form sich am besten scannen lässt</h2>
      <p>
        Nicht alle Formen sind gleich. Verbundene Module wie <strong>Standard</strong> und{' '}
        <strong>Floral</strong> lesen fast alle Apps. Getrennte Module wie <strong>Punkte</strong>,{' '}
        <strong>Sterne</strong> oder <strong>Diamant</strong> lassen weiße Lücken dazwischen: Viele
        Handykameras lesen sie trotzdem, manche Apps und Online-Scanner haben aber Probleme. Muss der Code bei
        allen funktionieren, nimm verbundene Module und runde Augen: Der runde Look entsteht schon dadurch.
      </p>

      <h2>Regeln für einen runden QR-Code, der funktioniert</h2>
      <ul>
        <li><strong>Schneide den Code nicht kreisförmig zu</strong> in einem Grafikprogramm: Der Kreis gehört um den Code, nicht darüber.</li>
        <li><strong>Halte den Rand frei:</strong> Zwischen Code und Kreisrand braucht es freien Platz.</li>
        <li><strong>Hoher Kontrast:</strong> dunkle Module auf hellem Grund, auch in einem farbigen Rahmen.</li>
        <li><strong>Richtige Größe:</strong> Auf einem runden Aufkleber sollte das Quadrat des Codes mindestens 2 cm messen.</li>
        <li><strong>Teste mit mehreren Handys</strong> und mindestens einer anderen App als der Kamera, bevor du in Serie druckst.</li>
      </ul>
      <p>
        Wie du zusätzlich dein Logo in die Mitte setzt, steht im Ratgeber{' '}
        <Link href="/risorse/qr-code-con-logo">Logo in einen QR-Code einfügen</Link>.
      </p>
    </>
  );
}
