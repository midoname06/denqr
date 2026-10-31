import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        Making a QR Code takes a minute and you don’t need to install anything: all you need is an online
        generator, the content to put in it (a link, the WiFi password, a contact…) and a quick test with
        your phone before printing. Here is how to do it step by step, and the mistakes to avoid.
      </p>

      <h2>What you need</h2>
      <ul>
        <li><strong>The content:</strong> a website address, a text, a WiFi network, a phone number, a file…</li>
        <li><strong>A QR Code generator:</strong> for example the <Link href="/genera">free DenQr generator</Link>, which works in the browser, on your phone too.</li>
        <li><strong>A phone</strong> to test the code before using it.</li>
      </ul>

      <h2>How to create a QR Code in 6 steps</h2>
      <ol>
        <li>
          <strong>Choose the type.</strong> “Website” for a link, “Wi-Fi” for your network, “vCard” for your
          contact details, “File” for a PDF or a photo, “Text” for a message. The type decides what happens
          when someone scans it.
        </li>
        <li><strong>Enter the content.</strong> Paste the link or fill in the fields: the preview updates as you type.</li>
        <li>
          <strong>Choose static or dynamic.</strong> A static QR contains the data itself: it is free forever
          but cannot be changed. A dynamic one contains a short address: you can change the destination
          after printing and see the scans. If in doubt, read{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">static or dynamic QR Code</Link>.
        </li>
        <li><strong>Customise it.</strong> Brand colours, module shape, a logo in the middle and a frame saying “Scan me”.</li>
        <li><strong>Download it.</strong> PNG for screens and documents, SVG (vector) for the print shop.</li>
        <li><strong>Test it.</strong> Scan it with two different phones, at the size you will print it.</li>
      </ol>

      <h2>Creating a QR Code on your phone or computer</h2>
      <p>
        The process is the same: the generator opens in the browser, so it works on iPhone, Android, PC and
        Mac. On a computer it is easier to customise the code and download the SVG; on a phone it is quicker
        to test it straight away with the camera.
      </p>

      <h2>Creating a QR Code for free: what is really free</h2>
      <p>
        On DenQr, static QR Codes are free, never expire and have no scan limits; to download them you just
        need a free account. With the same account you can try up to 3 dynamic QR Codes, active for 6
        months. Paid plans are only needed if you want many dynamic codes, longer statistics or features
        like the digital menu.
      </p>

      <h2>The most common mistakes</h2>
      <ul>
        <li><strong>Wrong or temporary link:</strong> check the address before printing; with a static QR there is no going back.</li>
        <li><strong>Low contrast:</strong> dark modules on a light background, always. Light yellow or grey on white won’t scan.</li>
        <li><strong>Too small:</strong> at least 2 cm (0.8 in) per side on business cards and flyers, more if it is scanned from a distance.</li>
        <li><strong>No margin:</strong> leave a clear border around the code, with no text or images touching it.</li>
        <li><strong>No call to action:</strong> a line like “Scan to see the menu” tells people why they should scan it.</li>
      </ul>
      <p>
        For sizes, materials and print checks, see the guide{' '}
        <Link href="/risorse/stampare-qr-code">How to print a QR Code that always scans</Link>.
      </p>
    </>
  );
}
