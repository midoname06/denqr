import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        Happy customers rarely leave a review on their own: not because they do not want to, but because
        searching for your listing on Google, finding it and opening the form takes too many steps. A QR
        Code that opens the “Write a review” window directly removes almost all the effort: scan, pick the
        stars, write two lines, done.
      </p>

      <h2>1. Get the review link from Google</h2>
      <ol>
        <li>Sign in to your <strong>Google Business Profile</strong> (the listing that appears on Google Maps and in Search).</li>
        <li>Look for the <strong>“Ask for reviews”</strong> button (or “Get more reviews”).</li>
        <li>Copy the link Google offers: it is a short address that opens the review form directly.</li>
      </ol>
      <p>
        Before going on, open the link on your phone and check that it opens the right listing, with your
        business name.
      </p>

      <h2>2. Create the QR Code</h2>
      <ol>
        <li>
          Open the <Link href="/genera/recensioni">Google review QR Code generator</Link> and paste the link.
        </li>
        <li>Customize colors and logo if you like, keeping good contrast.</li>
        <li>Add a frame with a call to action, for example “Enjoyed it? Leave us a review”.</li>
        <li>Download the file as SVG or PDF for printing and test it with your phone.</li>
      </ol>
      <p>
        A dynamic QR Code is worth it: if one day you change listing or want to send people to another page,
        you change the destination without reprinting, and in the meantime you see how often it is scanned.
      </p>

      <h2>3. Where to put it</h2>
      <ul>
        <li><strong>At the right moment:</strong> when the customer has just been pleased. At the table after the meal, at the till, on delivery.</li>
        <li><strong>On the receipt</strong>, and on the thank-you card inside parcels.</li>
        <li><strong>At the counter or reception</strong>, on a clearly visible table tent.</li>
        <li><strong>In emails</strong> confirming an order or saying thank you, as a clickable image.</li>
      </ul>
      <p>
        The usual printing rules apply: at least 3-4 cm on a table tent, dark on light, matte finish. You
        can find them all in the guide{' '}
        <Link href="/risorse/stampare-qr-code">How to print a QR Code that always scans</Link>.
      </p>

      <h2>4. How to ask (without breaking Google’s rules)</h2>
      <p>
        Google has precise rules on reviews, and breaking them can lead to reviews being removed or to
        restrictions on your listing. In practice:
      </p>
      <ul>
        <li><strong>Do not offer rewards</strong> in exchange for a review: no discounts, freebies or prize draws.</li>
        <li><strong>Ask everyone</strong>, not only the customers you think are happy.</li>
        <li><strong>Do not write reviews</strong> on behalf of customers and do not have employees or friends write them.</li>
        <li>Ask simply and sincerely: “If you enjoyed it, a review helps us a lot”.</li>
      </ul>

      <h2>5. Afterwards: reply to reviews</h2>
      <p>
        Replying to every review, including critical ones, shows readers that the business is present and
        attentive. A short, polite reply to a negative review is often worth more than ten positive ones.
      </p>

      <h2>The most common mistakes</h2>
      <ul>
        <li>Using the listing link instead of the write-a-review link: the customer has to hunt for the button.</li>
        <li>Placing the code where nobody stops, or too small to be noticed.</li>
        <li>Not saying what happens when it is scanned.</li>
        <li>Offering a discount in exchange for the review.</li>
      </ul>
    </>
  );
}
