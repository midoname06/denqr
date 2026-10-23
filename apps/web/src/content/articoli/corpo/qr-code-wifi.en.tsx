import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        A Wi-Fi QR Code lets guests join your network by scanning it with their phone: no password to dictate,
        to read from a slip of paper or to type in with one wrong letter. It is useful in a bar, a B&amp;B, an
        office, a shop, or at home when friends come over.
      </p>
      <p>
        This guide explains how to create it, how to choose the right settings, what to write on the sign you
        print and how to avoid the most common problems.
      </p>

      <h2>What you need</h2>
      <ul>
        <li>The <strong>exact name of the network</strong> (SSID), upper and lower case included.</li>
        <li>The <strong>password</strong>, written exactly as you would type it on a phone.</li>
        <li>The type of protection: almost always <strong>WPA</strong> (which covers WPA2 and WPA3). You can find it in the router settings.</li>
        <li>Whether the network is <strong>hidden</strong> (it does not appear in the list of available networks).</li>
      </ul>

      <h2>How to create the Wi-Fi QR Code, step by step</h2>
      <ol>
        <li>
          Open the <Link href="/genera/wifi">Wi-Fi QR Code generator</Link>.
        </li>
        <li>
          Enter the <strong>network name</strong> and the <strong>password</strong>. Check every character: a
          mistake here means a code that connects nobody.
        </li>
        <li>
          Choose the <strong>protection</strong> (WPA for almost every network; “none” only if the network is
          open) and, if needed, tick the option for a hidden network.
        </li>
        <li>
          Customize the colors or add your logo if you like, keeping the code dark on a light background: with
          low contrast phones struggle to read it.
        </li>
        <li>
          Download the file. For printing choose SVG or a high-resolution PNG.
        </li>
        <li>
          <strong>Test it</strong> before printing: scan it with an iPhone and with an Android phone and check
          that it really connects.
        </li>
      </ol>

      <h2>How guests use it</h2>
      <p>
        Guests open the <strong>camera</strong> and point it at the code: a “Join network…” prompt appears and
        with one tap they are in. On iPhone it works from the built-in camera; on most recent Android phones
        too. No app is needed. It does not work on a computer: there the password has to be typed in.
      </p>

      <h2>The sign to print</h2>
      <p>
        The code alone is not enough: a good sign says what to do and has a backup for anyone who cannot scan
        it. A version that works, to adapt to your venue:
      </p>
      <ul>
        <li><strong>Title:</strong> “Guest Wi-Fi”.</li>
        <li><strong>Instruction:</strong> “Open your camera and scan the code to connect”.</li>
        <li><strong>Backup, in small print:</strong> “Network: NetworkName · Password: …”.</li>
        <li><strong>The code</strong>, large, in the middle, with a white margin all around it.</li>
      </ul>
      <p>
        Size and position: at least 4 × 4 cm on tables, larger (8 cm or more) on a poster or hanging sign.
        Put it where people stop: at reception, at the counter, on the table, on the bedside table in a room.
        Laminate the sheet with a matte finish, because glare on glossy paper makes scanning harder.
      </p>

      <h2>Security: two things to know</h2>
      <ul>
        <li>
          <strong>The password is inside the code.</strong> The guest does not see or type it, but anyone who
          decodes the QR Code can read it. That is why it is best to create a separate{' '}
          <strong>guest network</strong> apart from your main one: almost all routers offer it.
        </li>
        <li>
          <strong>If you change the password, the printed code stops working.</strong> The Wi-Fi QR Code is by
          its nature <Link href="/risorse/qr-code-statico-o-dinamico">static</Link>: everything it needs is
          written in the pattern. After a password change you must create a new one and replace the sheets.
          Keep that in mind before printing a hundred signs.
        </li>
      </ul>

      <h2>The most common mistakes</h2>
      <ul>
        <li>Network name written differently from the real one (upper and lower case, trailing spaces, “l” and “I”).</li>
        <li>Wrong protection: if the network is WPA and you choose “none”, the phone will not connect.</li>
        <li>A hidden network without ticking the matching option.</li>
        <li>A code that is too small, low in contrast or covered by glare.</li>
        <li>Not having tested it with a phone other than your own.</li>
      </ul>

      <h2>What if you also want the menu?</h2>
      <p>
        In bars and restaurants the Wi-Fi and the menu are often on the same table. Unlike the Wi-Fi one, the
        menu QR Code is dynamic: you can change dishes and prices without reprinting. To learn how, see the
        guide{' '}
        <Link href="/risorse/menu-qr-code-ristorante">How to create a QR Code menu for your restaurant</Link>.
      </p>
    </>
  );
}
