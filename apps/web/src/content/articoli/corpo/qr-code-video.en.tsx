import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        A video QR Code starts a clip as soon as someone scans it with their phone: a product demo on the
        packaging, an assembly tutorial in the manual, the couple’s greeting on a wedding place card, a
        virtual tour of a home on the “for sale” sign. No links to copy and no titles to search for on
        YouTube.
      </p>
      <p>
        This guide explains the two options (a video on YouTube or Vimeo, or an MP4 file that is already
        online), how to create the code step by step and how to make sure whoever scans it doesn’t end up
        staring at a blank screen.
      </p>

      <h2>Two ways to link a video</h2>
      <ul>
        <li>
          <strong>A YouTube or Vimeo link.</strong> The video stays where you published it and the QR page
          shows it ready to play. It’s the right choice for long or high-quality videos: there are no size
          limits and playback is fast on any network.
        </li>
        <li>
          <strong>A direct link to a file (MP4 or WebM).</strong> If the video is already online on your
          website or in a storage space, paste the link to the file: the QR page plays it without going
          through other sites, without ads and without recommended videos at the end. The video stays
          where it is, so it takes up no space on DenQr.
        </li>
      </ul>

      <h2>How to create the video QR Code, step by step</h2>
      <ol>
        <li>
          Open the <Link href="/genera/video">video QR Code generator</Link>.
        </li>
        <li>
          Paste the <strong>video link</strong>: YouTube, Vimeo or a direct link to an .mp4 or .webm file.
        </li>
        <li>
          Add a <strong>title</strong> and, if you like, a couple of lines of description: they appear
          under the video and tell viewers what they’re watching.
        </li>
        <li>
          If you need a next step, add a <strong>button</strong> with its link: “Buy the product”, “Book a
          viewing”, “Message us on WhatsApp”.
        </li>
        <li>
          Choose whether the video should <strong>play on its own</strong>. If so, it starts muted: phones
          block automatic sound, and viewers turn it on with a tap.
        </li>
        <li>
          Customise the code (colours, shape, logo, frame with a caption) and download it as PNG or SVG.
        </li>
        <li>
          <strong>Test it</strong> with an iPhone and an Android, on mobile data too and not just on your
          home Wi-Fi.
        </li>
      </ol>

      <h2>Why the video QR Code is dynamic</h2>
      <p>
        A video can’t be “written” into a QR Code: the code only holds a short address that leads to the
        video page. That’s why on DenQr the Video QR is always{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamic</Link>, and the benefit is real: if you
        shoot a better version tomorrow, you change the video from the dashboard and the code already in
        print shows the new one straight away. In the <Link href="/risorse/statistiche-qr-code">statistics</Link>{' '}
        you also see how many people scan it, when and from which device.
      </p>

      <h2>Where to use it: some practical ideas</h2>
      <ul>
        <li><strong>Packaging and labels:</strong> how to use the product, in 30 seconds.</li>
        <li><strong>Manuals and instructions:</strong> assembly shown instead of described.</li>
        <li><strong>Real estate:</strong> a home tour on the sign in the window or on the front door.</li>
        <li><strong>Events and weddings:</strong> a greeting, the trailer or a memory video.</li>
        <li><strong>Shops and trade fairs:</strong> a product demo next to the shelf or at the stand.</li>
        <li><strong>CVs and portfolios:</strong> a short video introduction printed on the page.</li>
      </ul>

      <h2>How to prepare the video so it looks good on a phone</h2>
      <ul>
        <li>
          <strong>Short:</strong> people who scan a code in the street or in a shop watch for a few
          seconds. Put the important information first.
        </li>
        <li>
          <strong>Light:</strong> if you use an MP4 file, 720p and normal compression are enough (H.264
          works everywhere). A huge file loads slowly on mobile data.
        </li>
        <li>
          <strong>Understandable without sound:</strong> many people watch with the volume off. Add
          subtitles or on-screen text.
        </li>
        <li>
          <strong>Vertical or square</strong> if it will only be watched on phones: it fills the whole
          screen.
        </li>
      </ul>

      <h2>The most common mistakes</h2>
      <ul>
        <li>A YouTube video set to “private”: people who scan the code can’t see it. Use “public” or “unlisted”.</li>
        <li>A code that leads straight to a file to download instead of a page that plays it.</li>
        <li>No text next to the code: add “Watch the video” or “Scan to see how to assemble it”.</li>
        <li>A code that’s too small or low-contrast. For the right sizes there’s the guide on <Link href="/risorse/stampare-qr-code">how to print a QR Code</Link>.</li>
        <li>Not testing it away from your home Wi-Fi.</li>
      </ul>
    </>
  );
}
