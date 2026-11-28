import Link from '@/components/i18n/Link';
import { RiquadroGuida } from '@/components/site/RiquadroGuida';

export function CorpoDe() {
  return (
    <>
      <p>
        Um WhatsApp am Computer zu nutzen, scannst du mit dem Handy den QR-Code, der in WhatsApp Web oder in
        der Desktop-App erscheint. Das dauert ein paar Sekunden, aber das richtige Menü liegt nicht dort, wo
        man es erwartet. Hier sind die Schritte für iPhone und Android, was du tust, wenn der Code nicht
        gelesen wird, und wie du nicht auf den WhatsApp-QR-Betrug hereinfällst.
      </p>

      <h2>So scannst du den QR-Code von WhatsApp Web</h2>
      <ol>
        <li>Öffne am Computer <strong>web.whatsapp.com</strong> im Browser oder die WhatsApp-App für Windows oder Mac: Ein QR-Code erscheint.</li>
        <li>
          Öffne WhatsApp auf dem Handy. Unter <strong>Android</strong> tippst du oben rechts auf die drei
          Punkte, auf dem <strong>iPhone</strong> gehst du zu <strong>Einstellungen</strong>.
        </li>
        <li>Tippe auf <strong>Verknüpfte Geräte</strong> und dann auf <strong>Gerät hinzufügen</strong>. Falls verlangt, entsperre mit Gesicht, Fingerabdruck oder Code.</li>
        <li>Die Kamera öffnet sich: Richte sie auf den QR-Code am Bildschirm des Computers. Kurz darauf erscheinen deine Chats auch dort.</li>
      </ol>
      <p>
        Die normale Handykamera hilft hier nicht: Den QR von WhatsApp Web scannst du aus WhatsApp heraus,
        sonst passiert nichts.
      </p>

      <RiquadroGuida
        slug="whatsapp"
        titolo="Du hast ein Geschäft? Lass dir von Kunden auf WhatsApp schreiben"
        testo="Erstelle einen QR-Code, der einen Chat mit deiner Nummer und einer fertigen Nachricht öffnet – für Schaufenster, Visitenkarten und Flyer."
        label="WhatsApp-QR erstellen"
      />

      <h2>WhatsApp am PC: Browser oder App?</h2>
      <p>
        Am Computer kannst du WhatsApp auf zwei Arten nutzen: im Browser über <strong>web.whatsapp.com</strong>,
        ohne etwas zu installieren, oder mit der <strong>WhatsApp-App für Windows oder Mac</strong>. In
        beiden Fällen erscheint der QR-Code, sobald du die Seite oder die App öffnest, und du verknüpfst ihn
        genauso mit dem Handy. Die App meldet neue Nachrichten auch bei geschlossenem Browser; an einem
        gemeinsam genutzten Computer ist der Browser besser, wenn du dich am Ende abmeldest. Bist du schon
        verknüpft und willst den QR-Code noch einmal sehen, melde dich im Menü von WhatsApp Web ab: Der Code
        erscheint wieder.
      </p>

      <h2>Wenn der QR-Code nicht gelesen wird</h2>
      <ul>
        <li><strong>Der Code ist abgelaufen:</strong> Er erneuert sich nach einer Weile von selbst; bleibt er grau, lade die Seite neu.</li>
        <li><strong>Der Bildschirm spiegelt oder ist zu dunkel:</strong> Erhöhe die Helligkeit, geh mit dem Handy näher heran oder weiter weg und reinige die Kamera.</li>
        <li><strong>Der Code ist zu klein:</strong> Vergrößere die Seite im Browser (Strg oder Cmd und die Taste +).</li>
        <li><strong>Handy oder App nicht aktuell:</strong> Aktualisiere WhatsApp und versuch es noch einmal.</li>
        <li><strong>Du hast schon 4 verknüpfte Geräte:</strong> Das ist das Maximum; entferne eines unter „Verknüpfte Geräte“.</li>
      </ul>
      <p>
        Funktioniert die Kamera gar nicht, bietet der QR-Bildschirm auch die Verknüpfung mit der
        Telefonnummer an: WhatsApp zeigt einen Code, den du auf dem Handy eingibst.
      </p>

      <h2>Wie lange die Verknüpfung hält</h2>
      <p>
        Der Computer bleibt verknüpft, auch wenn das Handy aus oder offline ist, bis zu 4 Geräte gleichzeitig.
        Du musst WhatsApp auf dem Haupthandy aber mindestens alle 14 Tage öffnen, sonst werden die
        verknüpften Geräte abgemeldet und du musst den QR erneut scannen. Auf einem fremden Computer meldest
        du dich am Ende im Menü von WhatsApp Web ab oder entfernst das Gerät über das Handy.
      </p>

      <h2>Vorsicht vor dem WhatsApp-QR-Betrug</h2>
      <p>
        Wer den QR von WhatsApp Web scannt, gibt <strong>alle seine Chats</strong> an die Person frei, die
        diese Seite geöffnet hat. Scanne daher nie einen WhatsApp-QR, den dir jemand schickt, auch nicht von
        Freunden oder einem angeblichen Kundendienst: Scanne nur den Code auf deinem eigenen Computer. Schau
        ab und zu unter „Verknüpfte Geräte“ nach und entferne alle, die du nicht kennst.
      </p>

      <h2>Und der QR-Code, damit man dir auf WhatsApp schreibt?</h2>
      <p>
        Das ist etwas anderes: ein QR zum Drucken auf Schaufenster, Visitenkarten und Flyer, der einen Chat
        mit deiner Nummer öffnet, sogar mit einer vorgeschriebenen Nachricht. Kunden müssen deinen Kontakt
        nicht speichern: scannen und schreiben. Du erstellst ihn mit dem{' '}
        <Link href="/genera/whatsapp">WhatsApp-QR-Code-Generator</Link>.
      </p>
    </>
  );
}
