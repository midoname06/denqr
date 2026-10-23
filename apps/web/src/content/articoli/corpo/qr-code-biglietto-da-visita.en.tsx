import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        A QR Code on a business card does what a paper card cannot: whoever scans it gets your contact details
        already on their phone, with no need to copy numbers and addresses. The type of QR Code you need is
        called a <strong>vCard</strong>, after the standard contact format that iPhone and Android understand
        on their own.
      </p>
      <p>
        In this guide you will see how to create it, which data to put in it, how to choose between the fixed
        and the updatable version, and how to print it so that it always scans.
      </p>

      <h2>Two ways to make a QR Code for a business card</h2>
      <h3>Static vCard: the contact is inside the code</h3>
      <p>
        Your details are written in the pattern. Whoever scans the code sees the contact card and saves it to
        the address book with a tap.
      </p>
      <ul>
        <li>It works forever and depends on no service.</li>
        <li>It cannot be edited: if you change number or role, the printed code stays the old one.</li>
        <li>The more fields you add, the denser the pattern becomes and the harder to read on a small card.</li>
      </ul>
      <h3>Dynamic vCard: a profile page you can update</h3>
      <p>
        The code contains a short address that opens a page with your details and your links. You can change
        the page whenever you like, even after printing the cards.
      </p>
      <ul>
        <li>You update phone, role, website and social profiles without reprinting.</li>
        <li>The pattern stays simple, so it scans better.</li>
        <li>You see how many times the code is scanned.</li>
        <li>It depends on the service: the code works as long as the account is active.</li>
      </ul>
      <p>
        If you print many cards, or if your role and contact details may change, choose the{' '}
        <strong>dynamic</strong> version. If it is a few cards and the details are the same as always, the
        static one is enough. To understand the difference better, see the guide{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">Static vs dynamic QR Codes</Link>.
      </p>

      <h2>Which data to include</h2>
      <p>
        The card is small and attention is short: include what is needed to get you called back.
      </p>
      <ul>
        <li><strong>First and last name</strong>, and if needed the role and the company.</li>
        <li><strong>One phone number</strong> (the one you really want to be called on) and <strong>one email</strong>.</li>
        <li><strong>The website</strong>, if you have one.</li>
        <li><strong>Professional social profiles</strong> (for example LinkedIn), if you use them for work.</li>
        <li>The address only if clients come to you.</li>
      </ul>
      <p>
        Mind your privacy: the data in a static vCard is <strong>readable by anyone</strong> who scans the code,
        even a stranger who photographs it on a table. Use professional contact details, not your personal
        mobile or your home address.
      </p>

      <h2>How to create the vCard QR Code, step by step</h2>
      <ol>
        <li>
          Open the <Link href="/genera/vcard">vCard QR Code generator</Link>.
        </li>
        <li>Fill in the fields: name, role, company, phone, email, website and social profiles.</li>
        <li>
          Choose the style: your brand colors or black on white. Contrast matters more than looks.
        </li>
        <li>Download the code as SVG or high-resolution PNG, both suitable for printing.</li>
        <li>
          <strong>Test it</strong> with an iPhone and an Android before sending the cards to the printer: it
          should offer to save the contact with the right details.
        </li>
      </ol>

      <h2>How to print it on the card</h2>
      <ul>
        <li>
          <strong>Size:</strong> at least 2 × 2 cm. On the back of a standard card a 2.5 cm code fits well.
        </li>
        <li>
          <strong>Contrast and margin:</strong> dark code on a light background, with white space all around it
          and no text touching it.
        </li>
        <li>
          <strong>Materials and finishes:</strong> matte paper. Avoid foils, hot stamping or embossing on the
          code: reflections make it unreadable.
        </li>
        <li>
          <strong>A line next to it:</strong> “Save my contact” or “Scan to save me to your contacts”. Many
          people do not know the camera is enough.
        </li>
        <li>
          <strong>Print test:</strong> print one sample and scan it with two different phones before ordering
          copies.
        </li>
      </ul>

      <h2>Where else to use the same QR Code</h2>
      <ul>
        <li>In your email signature and on presentations.</li>
        <li>On a roll-up banner or at your stand at a trade fair.</li>
        <li>On a shop window or company vehicle, for people who want the number without copying it.</li>
      </ul>

      <h2>The most common mistakes</h2>
      <ul>
        <li>Putting too many fields in a static vCard: the code becomes unreadable at 2 cm.</li>
        <li>Printing the code too small or on a glossy finish.</li>
        <li>Entering a personal mobile and then changing it with no way to update the code.</li>
        <li>Not testing the printed card with a phone other than your own.</li>
      </ul>

      <h2>What if you want more than a contact?</h2>
      <p>
        If you need a page with several links, a “Save contact” button and your social profiles, there is{' '}
        <Link href="/denqr-page">DenQr Page</Link>: a page you connect to your QR Code, ready in a few minutes.
      </p>
    </>
  );
}
