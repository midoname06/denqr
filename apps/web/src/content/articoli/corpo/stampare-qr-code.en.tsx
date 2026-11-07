import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        A QR Code that does not scan is worse than no QR Code at all: people try twice and give up. The
        problem is almost never the code itself but the printing: too small, low contrast, glare, a margin
        eaten by the trim. This guide collects the rules that matter before you send a hundred copies to
        the printer.
      </p>
      <h2>Print a QR Code in 3 steps</h2>
      <ol>
        <li>
          <strong>Create the code</strong> with the <Link href="/genera">QR Code generator</Link>: choose the type
          (website, menu, Wi-Fi, business card…), enter the content and customise colours and logo.
        </li>
        <li>
          <strong>Download it for printing</strong>: as <strong>SVG</strong>, free and sharp at any size, or as a
          <strong> PDF</strong> already laid out on an A4 page ready for the printer (on paid plans). For a small
          print, a large PNG works too.
        </li>
        <li>
          <strong>Print a test copy</strong> at real size and scan it with two phones before printing all the copies.
        </li>
      </ol>


      <h2>1. The right size depends on distance</h2>
      <p>
        The rule of thumb: the side of the QR Code should be at least <strong>one tenth of the distance</strong>{' '}
        it is scanned from. A few references:
      </p>
      <ul>
        <li><strong>Business card, label, packaging:</strong> at least 2 × 2 cm (scanned at 20 cm).</li>
        <li><strong>Table, flyer, menu:</strong> 3-4 cm (scanned at 30-40 cm).</li>
        <li><strong>A4 or A3 poster in a window:</strong> 8-10 cm (scanned at 1 m).</li>
        <li><strong>Large poster or billboard:</strong> 20 cm and more (scanned from a few metres).</li>
      </ul>
      <p>
        The longer the content, the denser the pattern and the more space it needs. A{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamic QR Code</Link> only contains a short
        address, so it stays simple and scans well even when small.
      </p>

      <h2>2. Contrast: dark on light</h2>
      <ul>
        <li>Dark code on a light background. The opposite (light on dark) is not read by every phone.</li>
        <li>If you use brand colors, pick the darkest shade for the code and a very light one for the background.</li>
        <li>No images, photos or textures behind the code.</li>
        <li>Careful with gradients: fine if the whole code stays dark, not if part of it gets too light.</li>
      </ul>

      <h2>3. The white margin around it</h2>
      <p>
        The standard asks for empty space around the code, the “quiet zone”, of at least 4 modules (the
        small squares it is made of). Do not let text, lines or borders touch the code, and leave a margin
        towards the trim edge too: cutting machines are off by a few millimetres.
      </p>

      <h2>4. The file format</h2>
      <ul>
        <li><strong>SVG or PDF</strong> (vector) for professional printing: they stay sharp at any size.</li>
        <li><strong>PNG</strong> for the web, emails or office printing; download it large and do not enlarge it afterwards.</li>
        <li>Do not use a screenshot of the code and do not compress it as JPG: the edges get blurry.</li>
      </ul>
      <p>
        A <strong>vector QR Code</strong> is made of shapes, not pixels: you can scale it from a label to a billboard
        and the edges stay perfect. That’s why printers ask for it. On DenQr the SVG is a free download, static
        codes included; the print-ready PDF comes with the Starter plan and EPS with Pro. At 300 dpi, the standard
        print resolution, a 1024-pixel PNG is about 8.7 cm wide and a 2048-pixel one about 17 cm: beyond that the
        edges start to blur.
      </p>

      <h2>5. Materials and finishes</h2>
      <ul>
        <li><strong>Matte</strong> paper or lamination: glare on glossy paper is the number one cause of failed scans.</li>
        <li>Avoid foils, hot stamping, embossing and varnish right on top of the code.</li>
        <li>On curved surfaces (bottles, mugs) keep it small relative to the curve, or it gets distorted.</li>
        <li>Outdoors use sun-resistant materials: a faded code loses contrast.</li>
      </ul>
      <h2>Printing a QR Code on stickers and labels</h2>
      <p>
        Stickers are one of the most practical ways to put a QR Code into the real world: in the shop window, at the
        till, on a product or on equipment. A few specific tips:
      </p>
      <ul>
        <li><strong>Size:</strong> the code should be at least 2 × 2 cm, not counting the white margin. On a round sticker, the code’s square must sit entirely inside the circle.</li>
        <li><strong>Material:</strong> matte vinyl or matte adhesive paper; glossy vinyl reflects light and makes scanning harder.</li>
        <li><strong>On glass:</strong> if the sticker goes on a window, print it with an opaque white background: a code on clear film won’t scan with a dark interior behind it.</li>
        <li><strong>Label sheets:</strong> download the code as SVG or PDF and place it in your label sheet template to print many at once.</li>
        <li><strong>Outdoors:</strong> use UV-resistant laminated vinyl so the code doesn’t lose contrast in the sun.</li>
      </ul>
      <p>
        If the stickers will stay up for a long time, use a{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamic QR Code</Link>: if the website or the offer changes,
        you update the destination without peeling off or reprinting anything.
      </p>


      <h2>6. A line that says what to do</h2>
      <p>
        Next to the code, write what happens: “Scan to see the menu”, “Scan to save the contact”, “Join the
        Wi-Fi”. Many people do not know the camera is enough, and a clear line increases scans. A frame with
        a call to action, which you can add from the generator, does the same job.
      </p>

      <h2>7. Test before the print run</h2>
      <ol>
        <li>Print one sample at the real size, on the real material.</li>
        <li>Scan it with at least two different phones, an iPhone and an Android, one recent and one old.</li>
        <li>Try it at the real distance and in the light of the place where it will hang, evening included.</li>
        <li>Check that it leads to the right page. Only then order the copies.</li>
      </ol>

      <h2>Quick summary</h2>
      <ul>
        <li>Side of the code ≥ one tenth of the scanning distance.</li>
        <li>Dark on light, no busy backgrounds.</li>
        <li>White margin around it, away from the trim.</li>
        <li>SVG or PDF for print, matte finish.</li>
        <li>A call-to-action line and a test before printing.</li>
      </ul>
      <p>
        You can create your code with the <Link href="/genera">QR Code generator</Link>: when you save it,
        DenQr checks the design and rejects those that would make the code unreadable, for example with
        too little contrast.
      </p>
    </>
  );
}
