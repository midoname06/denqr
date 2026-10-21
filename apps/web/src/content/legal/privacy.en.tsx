import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Privacy Policy, English version (same content as the Italian one). */
export function PrivacyEn() {
  return (
    <>
      <p>
        This notice explains how <strong>DenQr</strong> (“we”) collects and processes the personal
        data of people who visit <a href="https://denqr.com">denqr.com</a>, create an account or
        scan a QR Code generated with the service. It is provided under Regulation (EU) 2016/679
        (“GDPR”).
      </p>

      <h2>1. Data controller</h2>
      <p>
        The data controller is DenQr. For any request about your data you can write to{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> or{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
      </p>

      <h2>2. What data we collect</h2>
      <h3>If you create an account</h3>
      <ul>
        <li>Name, email address and password (stored only in encrypted form, never in plain text).</li>
        <li>
          If you sign in with Google: name, email, profile picture and a technical identifier
          provided by Google. We do not receive your Google password and cannot access your Google
          data beyond this.
        </li>
        <li>IP address and browser type at sign-in, for account security.</li>
        <li>Content you enter in QR Codes (links, texts, uploaded files, vCard contact details).</li>
        <li>Billing details, if you subscribe to a paid plan.</li>
      </ul>
      <h3>If you scan a dynamic QR Code</h3>
      <ul>
        <li>
          Date and time of the scan, approximate country and city (derived from the IP), device
          type, operating system and browser. The full IP address <strong>is not stored</strong>.
          Approximate geolocation uses the{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          database (CC BY 4.0 licence), queried locally: the IP is not sent to DB-IP.
        </li>
      </ul>
      <h3>If you write to us or subscribe to the newsletter</h3>
      <ul>
        <li>Name, email, phone number (if you provide it) and the content of your message.</li>
        <li>For the newsletter: email address, subscription date and IP as proof of consent.</li>
      </ul>

      <h2>3. Why we process it</h2>
      <ul>
        <li>
          <strong>To provide the service</strong> (legal basis: performance of a contract): creating
          and managing your account, generating and running QR Codes, showing you statistics.
        </li>
        <li>
          <strong>For security</strong> (legitimate interest): preventing abuse, unauthorised access
          and fraud.
        </li>
        <li>
          <strong>For service communications</strong> (performance of a contract): email
          confirmation, password reset, account notices.
        </li>
        <li>
          <strong>For the newsletter</strong> (consent): only if you subscribe, and you can
          unsubscribe at any time from the link in every email.
        </li>
        <li>
          <strong>For legal obligations</strong>: keeping tax documents.
        </li>
      </ul>

      <h2>4. Who processes data on our behalf</h2>
      <p>
        We rely on providers acting as data processors, all bound by contract and GDPR-compliant:
      </p>
      <ul>
        <li><strong>Railway</strong> — hosting of the application and the database.</li>
        <li><strong>Cloudflare</strong> — content delivery network, site protection, storage of uploaded files and email forwarding.</li>
        <li><strong>Resend</strong> — sending service emails and the newsletter.</li>
        <li><strong>Google</strong> — only if you choose to sign in with your Google account.</li>
        <li><strong>Stripe</strong> — payment processing; card details are handled exclusively by Stripe and never pass through our servers.</li>
      </ul>
      <p>
        Some of these providers may process data outside the European Union, on the basis of the
        standard contractual clauses approved by the European Commission.
      </p>

      <h2>5. How long we keep it</h2>
      <ul>
        <li>Account data: as long as the account exists, then deleted within 30 days of its deletion.</li>
        <li>Scan statistics: as long as the QR Code they refer to exists.</li>
        <li>Messages from the contact form: 24 months.</li>
        <li>Newsletter subscription: until you unsubscribe.</li>
        <li>Tax documents: 10 years, as required by law.</li>
      </ul>

      <h2>6. Your rights</h2>
      <p>
        At any time you can ask for access to your data, its rectification or erasure, restriction
        of processing, portability, or object to processing based on legitimate interest. You can
        withdraw your newsletter consent without affecting processing already carried out. Write to{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: we reply within 30 days.
      </p>
      <p>
        You also have the right to lodge a complaint with a data protection authority, for example
        the Italian Data Protection Authority (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>
        ) or the authority of your country of residence.
      </p>

      <h2 id="cookie">7. Cookies and third-party services</h2>
      <p>
        <strong>Technical cookies (always on).</strong> The session cookie <code>qrv_session</code>{' '}
        that keeps you signed in (expires after 8 hours or when you sign out) and the temporary
        cookie <code>qrv_oauth_state</code> (10 minutes) that protects Google sign-in. We also save
        a few local preferences in your browser (cookie choice, filters, last page visited) that
        never leave your device.
      </p>
      <p>
        <strong>Statistics (only with your consent).</strong> If you turn on the “Statistics”
        category we use Google Analytics (Google Ireland Ltd.) to understand which pages are
        visited and where visitors come from, in aggregate form. We disable personalised
        advertising signals and Google does not link the data to an advertising profile of yours;
        IP addresses are not logged by Analytics 4. Without consent the tool is not loaded. You can
        change your choice from <PreferenzeCookieLink>Cookie preferences</PreferenzeCookieLink> in
        the footer.
      </p>
      <p>
        <strong>Marketing (only with your consent).</strong> If you turn on the “Marketing”
        category, we load the Google Ads tag (Google Ireland Ltd.) to measure which ads lead to new
        sign-ups and plan purchases, and to show you our ads on Google. Google may store
        advertising cookies (for example <code>_gcl_au</code>) and receive your IP address and
        browser data; for purchases we only send the amount, never card details. Without consent
        the tag is not loaded. You can change your choice at any time from{' '}
        <PreferenzeCookieLink>Cookie preferences</PreferenzeCookieLink> in the footer. Google’s
        notice:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Third-party services loaded only when you use them.</strong> Google Maps in the
        Location QR generator and in geo-fencing (the address searched and your IP are sent to
        Google); Stripe on the payment page (card details are entered directly on Stripe, we never
        see them); Unsplash for stock photos in the digital menu (thumbnails loaded from their
        CDN). The site’s typeface is served from our own servers, not from Google Fonts.
      </p>

      <h2>8. Changes</h2>
      <p>
        We may update this notice. The date at the top shows the latest revision; for substantial
        changes we will notify you by email or with a notice in the service.
      </p>
    </>
  );
}
