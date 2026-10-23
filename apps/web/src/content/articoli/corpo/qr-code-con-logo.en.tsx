import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        A QR Code with a logo in the middle is recognised instantly, looks more trustworthy and ties in with
        your brand. But there is a risk: the logo covers part of the pattern, and if it covers too much the
        code stops scanning. Here is how it works and how to add one safely.
      </p>

      <h2>Why a QR Code can hold a logo</h2>
      <p>
        QR Codes contain <strong>error correction</strong>: part of the data is repeated so that the code can be
        read even when it is slightly damaged or covered. At the highest level, up to about 30% of the
        pattern can be lost. The logo uses exactly this margin: it covers some modules and the phone
        rebuilds the missing ones.
      </p>
      <p>
        On DenQr, when you add a logo, error correction is automatically set to <strong>high</strong> and the
        logo takes up about a fifth of the code’s width: enough to be seen, not so much that it breaks
        scanning.
      </p>

      <h2>How to add the logo, step by step</h2>
      <ol>
        <li>
          Open the <Link href="/genera">QR Code generator</Link> and choose the type you need.
        </li>
        <li>In the customisation section open the <strong>Logo</strong> tab and upload the file.</li>
        <li>Check the preview: the logo stays in the middle and the three squares in the corners must be clearly visible.</li>
        <li>Choose colors with good contrast: dark code, light background.</li>
        <li>Download the code and <strong>test it</strong> with at least two phones before printing.</li>
      </ol>

      <h2>Which logo works best</h2>
      <ul>
        <li><strong>Simple and compact:</strong> the symbol or initial, not the full logo with a long wordmark.</li>
        <li><strong>Square or round:</strong> very wide shapes cover more modules for the same height.</li>
        <li><strong>With a solid background</strong> (white or your brand color) and a little padding around it: it stands out better from the pattern.</li>
        <li><strong>A good-quality file:</strong> PNG with a transparent background or SVG, not a grainy photo.</li>
      </ul>

      <h2>Rules to avoid breaking the code</h2>
      <ul>
        <li><strong>Do not cover the “eyes”:</strong> the three squares in the corners are what the phone uses to find the code.</li>
        <li><strong>Do not enlarge the logo:</strong> on DenQr the size is already fixed; if you rework the code in a graphics program, do not make it bigger, as it is the main reason a code stops scanning.</li>
        <li>
          <strong>Prefer a dynamic code:</strong> it contains a short address, so the pattern has fewer modules
          and holds a logo better. A static code with a long address is denser and more fragile. See{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">static vs dynamic</Link>.
        </li>
        <li><strong>Print it large enough:</strong> the logo takes away some of the scanning margin, so do not go below 2.5-3 cm.</li>
        <li><strong>Contrast first:</strong> even the nicest logo will not save a light-grey code on white.</li>
      </ul>

      <h2>How to tell if it is too much</h2>
      <p>
        If the phone takes more than a second to recognise it, or only some phones read it, the code is at
        its limit: simplify the logo, increase the contrast or the print size. When you save, DenQr
        discards designs that would make the code unreadable; testing with different phones is still the
        check that counts.
      </p>
      <p>
        For all the other printing rules see the guide{' '}
        <Link href="/risorse/stampare-qr-code">How to print a QR Code that always scans</Link>.
      </p>
    </>
  );
}
