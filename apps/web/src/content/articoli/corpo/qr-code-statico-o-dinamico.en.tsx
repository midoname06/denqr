import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `€${n.toFixed(2)}`;

export function CorpoEn() {
  return (
    <>
      <p>
        When you create a QR Code online you are asked, sooner or later, whether you want it{' '}
        <strong>static</strong> or <strong>dynamic</strong>. The pattern looks the same: what changes is what
        happens after printing. This guide explains the difference in two minutes and helps you choose
        without having to reprint anything months later.
      </p>

      <h2>What a static QR Code is</h2>
      <p>
        In a static QR Code the information is <strong>written inside the pattern</strong>: a web address, a
        text, a Wi-Fi password. Whoever scans it reads that content directly.
      </p>
      <ul>
        <li>It works forever: it depends on no service, not even the site that created it.</li>
        <li>It cannot be edited. If the address changes, the printed code is useless.</li>
        <li>Scans cannot be counted, because nobody can see who scans it.</li>
        <li>The longer the content, the denser and harder to read the pattern becomes.</li>
      </ul>

      <h2>What a dynamic QR Code is</h2>
      <p>
        A dynamic QR Code contains a <strong>short address</strong> managed by the service that creates it.
        When someone scans it, they pass through that address and are sent to the destination you chose. You
        can change the destination whenever you like: the printed code stays the same.
      </p>
      <ul>
        <li>You change the link, the menu or the file without reprinting.</li>
        <li>You see how many scans you get, on which days and at what time, from which countries and devices.</li>
        <li>The pattern stays simple, because inside there is only a short address.</li>
        <li>You can pause it or set an expiry date.</li>
        <li>
          It depends on the service that manages it: if the account is closed, the code stops working. That is
          why the choice of service matters.
        </li>
      </ul>

      <h2>The differences, in brief</h2>
      <ul>
        <li><strong>Editing after printing:</strong> static no, dynamic yes.</li>
        <li><strong>Scan statistics:</strong> static no, dynamic yes.</li>
        <li><strong>Works even if the service shuts down:</strong> static yes, dynamic no.</li>
        <li><strong>Readability:</strong> the dynamic pattern is simpler, especially with long content.</li>
        <li><strong>Cost:</strong> static is free everywhere, dynamic usually has limits or a subscription.</li>
      </ul>

      <h2>Which one to choose</h2>
      <p>Ask yourself one question: <strong>could this code need to change after printing?</strong></p>
      <ul>
        <li>
          <strong>Dynamic</strong> for anything that gets updated or that you want to measure: a restaurant
          menu, flyers and posters, business cards, packaging, campaigns, events, a link to a site that may
          change.
        </li>
        <li>
          <strong>Static</strong> for content that will never change and that you do not need to measure: the
          Wi-Fi password at home, a short text, a personal contact, an internal label.
        </li>
      </ul>
      <p>
        The classic doubt: “I’m printing it on a thousand flyers”. If there are a thousand copies out there,
        choose dynamic. A mistake in the link, found after printing, costs a thousand flyers with a static
        code.
      </p>

      <h2>How to tell whether a QR Code is dynamic</h2>
      <p>
        Scan it and look at the address before the page opens. If it is a short address of the service
        (something like <code>qr.denqr.com/abc123</code>) it is dynamic. If it is directly the destination
        site, it is static.
      </p>

      <h2>How it works with DenQr</h2>
      <p>
        With DenQr you can create static QR Codes with no limits and no subscription, and dynamic QR Codes on
        the <strong>Free</strong> plan (up to 3, 500 scans each, active for 6 months) or on the <strong>Starter</strong> (from {euro(PREZZI_SEO.starter.mese)} a
        month) and <strong>Pro</strong> (from {euro(PREZZI_SEO.pro.mese)} a month) plans, which include more of them and remove
        the scan limit. If a plan expires, dynamic QR Codes beyond the free plan limit are paused, not
        deleted, and become active again when you reactivate the plan. The details are on the{' '}
        <Link href="/prezzi">Pricing</Link> page.
      </p>
      <p>
        You can try it right away with a <Link href="/genera/sito-web">website QR Code</Link>: you create it,
        print it, and then change the destination from the dashboard whenever you need to.
      </p>
    </>
  );
}
