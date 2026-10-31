import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        A round QR Code looks better on a sticker, a bottle cap, a badge or next to a circular logo. The code
        itself is still a square grid, because that is how phones read it, but you can make it round in
        three ways: with rounded modules, circular corners and a circle frame. Here is how to do it without
        losing readability.
      </p>

      <h2>Why a QR Code can’t be truly round</h2>
      <p>
        A phone recognises a QR by the three squares in the corners (the “eyes”) and reads the data from a
        grid of small squares, the modules. If you cut the code into a circle, you lose corners and modules
        and the code stops working. What you can do is <strong>round off the shapes</strong> and place the
        code inside a circle, keeping the grid intact.
      </p>

      <h2>How to create a round QR Code with DenQr</h2>
      <ol>
        <li>Open the <Link href="/genera">generator</Link>, choose the type and enter the content.</li>
        <li>In <strong>Template</strong> pick a soft module shape, for example <strong>Rounded</strong> or <strong>Floral</strong>.</li>
        <li>In <strong>Eyes</strong> pick <strong>Circle</strong>: the corners become round and the code instantly looks different.</li>
        <li>In <strong>Frame</strong> pick <strong>Circle</strong>, <strong>Solid circle</strong>, <strong>Ring</strong> or <strong>Dotted circle</strong> and write a call to action like “Scan me”.</li>
        <li>Download the SVG if it goes to a print shop or on a die-cut sticker, then test it with your phone.</li>
      </ol>

      <h2>Which shape scans best</h2>
      <p>
        Not all shapes are equal. Connected modules, like <strong>Standard</strong> and{' '}
        <strong>Floral</strong>, are read by almost every app. Separated ones, like <strong>Dots</strong>,{' '}
        <strong>Stars</strong> or <strong>Diamond</strong>, leave white gaps between modules: many phone
        cameras still read them, but some apps and online readers struggle. If the code has to work for
        everyone, choose connected modules and round eyes: that already gives the round look.
      </p>

      <h2>Rules for a round QR Code that works</h2>
      <ul>
        <li><strong>Don’t crop the code into a circle</strong> in a design program: the circle goes around the code, not over it.</li>
        <li><strong>Keep the margin:</strong> you need clear space between the code and the edge of the circle.</li>
        <li><strong>High contrast:</strong> dark modules on a light background, even inside a coloured frame.</li>
        <li><strong>Right size:</strong> on a round sticker, the square of the code should be at least 2 cm (0.8 in).</li>
        <li><strong>Test with several phones</strong> and at least one app other than the camera before printing in bulk.</li>
      </ul>
      <p>
        To add your logo in the middle too, see the guide{' '}
        <Link href="/risorse/qr-code-con-logo">How to add a logo to a QR Code</Link>.
      </p>
    </>
  );
}
