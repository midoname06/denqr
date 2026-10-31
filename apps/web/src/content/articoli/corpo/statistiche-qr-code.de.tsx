import Link from '@/components/i18n/Link';

export function CorpoDe() {
  return (
    <>
      <p>
        Du hast einen QR-Code auf einen Flyer, ein Schaufenster oder eine Speisekarte gedruckt: Wie viele
        Menschen haben ihn genutzt? Wirkt das Plakat in der Innenstadt besser als das am Bahnhof? Die Antwort
        gibt es, unter einer Bedingung: Der Code muss <strong>dynamisch</strong> sein. Diese Anleitung erklärt,
        wie die Messung funktioniert, was du sehen kannst und wie du mit den Zahlen Entscheidungen triffst.
      </p>

      <h2>Warum du einen dynamischen QR-Code brauchst</h2>
      <p>
        Ein statischer QR-Code führt direkt zum Ziel: Niemand kann zählen, wer ihn scannt. Ein dynamischer
        QR-Code läuft dagegen über eine kurze Adresse des Dienstes, der ihn verwaltet: Jeder Scan wird erfasst,
        und die Person landet in Sekundenbruchteilen auf deiner Seite. Ist dein Code schon statisch, lässt er
        sich nur messen, indem du ihn durch einen dynamischen ersetzt. Mehr dazu im Ratgeber{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">statischer oder dynamischer QR-Code</Link>.
      </p>

      <h2>Was du sehen kannst</h2>
      <p>Im Bereich Statistiken von DenQr, für alle Codes oder für einen einzelnen:</p>
      <ul>
        <li><strong>Scans gesamt und eindeutig:</strong> wie oft der Code gescannt wurde und von ungefähr wie vielen verschiedenen Personen.</li>
        <li><strong>Verlauf über die Zeit:</strong> Tag für Tag, um die Wirkung eines Events, einer Kampagne oder eines neuen Drucks zu sehen.</li>
        <li><strong>Herkunft:</strong> wichtigste Länder und Städte, ungefähr geschätzt.</li>
        <li><strong>Geräte und Betriebssysteme:</strong> Handy oder Tablet, iPhone oder Android.</li>
        <li><strong>CSV-Export:</strong> um die Daten in einer Tabelle auszuwerten oder zu teilen.</li>
      </ul>
      <p>
        Die Statistiken sind anonym: Die vollständige IP-Adresse der scannenden Person wird nicht gespeichert,
        und du erfährst nicht, <em>wer</em> gescannt hat, sondern nur wie oft, wann und ungefähr von wo.
      </p>

      <h2>Wie du zwei Standorte vergleichst</h2>
      <p>
        Der Trick ist einfach: <strong>ein eigener Code für jeden Standort</strong>. Setzt du denselben
        QR-Code auf den Flyer und ins Schaufenster, siehst du nur die Summe. Erstellst du zwei, „Flyer
        Oktober“ und „Schaufenster Hauptstraße“, die zur selben Seite führen, erfährst du, welcher besser
        funktioniert. Dasselbe gilt für zwei Flyer-Versionen oder Tische in verschiedenen Räumen.
      </p>

      <h2>Wie du die Zahlen liest</h2>
      <ul>
        <li><strong>Spitzen:</strong> Ein Tag mit viel mehr Scans als sonst hat meist einen konkreten Grund (ein Event, ein Post, eine Verteilaktion). Finde ihn und wiederhole ihn.</li>
        <li><strong>Uhrzeiten und Tage:</strong> Bei einer Speisekarte zeigen sie, wann das Lokal am vollsten ist; bei einem Plakat, wann die Leute wirklich vorbeikommen.</li>
        <li><strong>Plötzlicher Einbruch:</strong> Der Träger wurde beschädigt, verdeckt oder versetzt. Am besten vor Ort nachsehen.</li>
        <li><strong>Kleine Zahlen:</strong> Bei ein paar Dutzend Scans keine Schlüsse ziehen; warte, bis mehr Daten da sind.</li>
      </ul>

      <h2>Ein Schritt weiter: Besuche auf deiner Website</h2>
      <p>
        Die Scans zeigen, wie viele Menschen den Code gescannt haben; was sie danach auf deiner Website tun,
        siehst du in deinem Analyse-Tool (zum Beispiel Google Analytics). Um Besucher vom QR-Code zu
        unterscheiden, hängst du UTM-Parameter an die Zieladresse, etwa{' '}
        <code>?utm_source=qr&amp;utm_medium=flyer</code>. Mit einem dynamischen Code änderst du sie bei jeder
        neuen Kampagne, ohne neu zu drucken.
      </p>

      <h2>Wie lange die Daten gespeichert werden</h2>
      <p>
        Das hängt vom Tarif ab: 30 Tage bei Free, 90 bei Starter, ein Jahr bei Pro. Brauchst du Vergleiche
        zwischen Saisons oder Jahren, exportiere die CSV regelmäßig oder wähle den Tarif mit dem längeren
        Verlauf. Die Details stehen auf der Seite <Link href="/prezzi">Preise</Link>.
      </p>
      <p>
        Du kannst mit einem <Link href="/genera/sito-web">dynamischen QR-Code für deine Website</Link>{' '}
        starten und die ersten Scans noch am selben Tag sehen.
      </p>
    </>
  );
}
