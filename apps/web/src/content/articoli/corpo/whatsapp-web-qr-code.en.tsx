import Link from '@/components/i18n/Link';
import { RiquadroGuida } from '@/components/site/RiquadroGuida';

export function CorpoEn() {
  return (
    <>
      <p>
        To use WhatsApp on a computer you scan, with your phone, the QR Code shown on WhatsApp Web or in
        the desktop app. It takes a few seconds, but the menu you need is not where you would expect it.
        Here are the steps for iPhone and Android, what to do if the code won’t scan, and how not to fall
        for the WhatsApp QR scam.
      </p>

      <h2>How to scan the WhatsApp Web QR Code</h2>
      <ol>
        <li>On the computer open <strong>web.whatsapp.com</strong> in the browser, or the WhatsApp app for Windows or Mac: a QR Code appears.</li>
        <li>
          On the phone open WhatsApp. On <strong>Android</strong> tap the three dots at the top right; on{' '}
          <strong>iPhone</strong> go to <strong>Settings</strong>.
        </li>
        <li>Tap <strong>Linked devices</strong> and then <strong>Link a device</strong>. If asked, unlock with your face, fingerprint or passcode.</li>
        <li>The camera opens: point it at the QR Code on the computer screen. In a moment your chats appear there too.</li>
      </ol>
      <p>
        You don’t use the phone’s regular camera: the WhatsApp Web QR has to be scanned from inside
        WhatsApp, otherwise nothing happens.
      </p>

      <RiquadroGuida
        slug="whatsapp"
        titolo="Run a business? Let customers message you on WhatsApp"
        testo="Create a QR Code that opens a chat with your number and a ready-made message, for your shop window, business cards and flyers."
        label="Create a WhatsApp QR"
      />

      <h2>WhatsApp on a PC: browser or app?</h2>
      <p>
        On a computer you can use WhatsApp in two ways: in the browser, by opening <strong>web.whatsapp.com</strong>
        with nothing to install, or with the <strong>WhatsApp app for Windows or Mac</strong>. Either way the
        QR Code appears as soon as you open the page or the app, and you link it from your phone in the same
        way. The app notifies you of messages even with the browser closed; on a shared computer the browser
        is better, as long as you log out at the end. If you are already linked and want to see the QR again,
        log out from the WhatsApp Web menu: the code comes back.
      </p>

      <h2>If the QR Code won’t scan</h2>
      <ul>
        <li><strong>The code has expired:</strong> it refreshes by itself after a while; if it stays grey, reload the page.</li>
        <li><strong>The screen reflects or is too dark:</strong> turn up the brightness, move the phone closer or further away and clean the camera.</li>
        <li><strong>The code is too small:</strong> zoom in the browser page (Ctrl or Cmd and the + key).</li>
        <li><strong>Phone or app out of date:</strong> update WhatsApp and try again.</li>
        <li><strong>You already have 4 linked devices:</strong> that is the maximum; unlink one from “Linked devices”.</li>
      </ul>
      <p>
        If the camera just won’t work, the QR screen also offers the option to link with your phone
        number: WhatsApp shows a code to enter on your phone.
      </p>

      <h2>How long it stays linked</h2>
      <p>
        The computer stays linked even when the phone is off or offline, up to 4 devices at once. However,
        you need to open WhatsApp on your main phone at least every 14 days, otherwise linked devices are
        logged out and you have to scan the QR again. On a computer that isn’t yours, log out from the
        WhatsApp Web menu or unlink the device from your phone when you are done.
      </p>

      <h2>Beware of the WhatsApp QR scam</h2>
      <p>
        Scanning the WhatsApp Web QR gives <strong>all your chats</strong> to whoever opened that page. So
        never scan a WhatsApp QR that someone sends you, not even a friend or a so-called customer service:
        only scan the code you see on your own computer. Check “Linked devices” from time to time and unlink
        any you don’t recognise.
      </p>

      <h2>What about a QR Code to get messages on WhatsApp?</h2>
      <p>
        That is something else: a QR to print on shop windows, business cards and flyers that opens a chat
        with your number, even with a pre-written message. Customers don’t need to save your contact: they
        scan and write. You can create it with the{' '}
        <Link href="/genera/whatsapp">WhatsApp QR Code generator</Link>.
      </p>
    </>
  );
}
