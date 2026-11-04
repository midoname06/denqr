import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Privacy Policy, English version (same content as the Italian one). */
export function PrivacyEn() {
  return (
    <>
      <p>
        This notice explains how <strong>DenQr</strong> (“we”) collects and processes the personal
        data of people who visit <a href="https://denqr.com">denqr.com</a>, create an account, scan
        a QR Code generated with the service or fill in a page linked to a QR Code (forms, quizzes,
        polls, ideas, lost items). It is provided under Articles 13 and 14 of Regulation (EU)
        2016/679 (“GDPR”) and the Italian Personal Data Protection Code (Legislative Decree
        196/2003).
      </p>

      <h2>1. Data controller</h2>
      <p>
        The data controller is <strong>[CONTROLLER DETAILS: name or company name, address, VAT
        number or tax code]</strong>, which runs the DenQr service. For any request about your data
        you can write to <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> or{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. We have not appointed a data
        protection officer (DPO), as it is not required for our activity.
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
        <li>
          IP address and browser type when you sign in and when sign-in is attempted, for account
          security; the IP also appears in your workspace’s activity log.
        </li>
        <li>Content you put into your QR Codes (links, text, uploaded files, vCard contacts).</li>
        <li>Email addresses of the people you invite to your workspace.</li>
        <li>Billing details, if you subscribe to a paid plan.</li>
      </ul>
      <h3>If you scan a dynamic QR Code</h3>
      <ul>
        <li>
          Date and time of the scan, approximate country and city (derived from the IP), device
          type, operating system, browser, language and referring site. The full IP address is{' '}
          <strong>not stored</strong>: to count unique visitors we only keep an encrypted
          fingerprint of it (a hash with a secret key that changes every day), from which the IP
          cannot be recovered. Approximate geolocation uses the{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          database (CC BY 4.0 licence), looked up locally: the IP is not sent to DB-IP.
        </li>
      </ul>
      <h3>If you fill in a page linked to a QR Code</h3>
      <p>
        Our customers can use DenQr to create forms (DenQr Form), quizzes, polls, idea boards
        (IdeaLab), multi-link pages (DenQr Page) and QR Codes for lost items (DenQr Lost). If you use
        them, we process the data you enter (for example answers, name, email, phone, vote, idea or
        message), plus an encrypted fingerprint of your IP and a technical cookie used to prevent
        duplicate votes or submissions. For this data the controller is the customer who created the
        page: we process it on their behalf, as a processor (Art. 28 GDPR), and only to run the
        service. To exercise your rights, contact whoever offered you the QR Code; if you don’t know
        who that is, write to us and we will help. With DenQr Lost we forward your message, with the
        contact details you choose to leave, to the owner of the item, without showing you theirs.
      </p>
      <h3>If you contact us or subscribe to the newsletter</h3>
      <ul>
        <li>Name, email, phone (if you provide it) and the content of your message.</li>
        <li>For the newsletter: email address, subscription date and IP as proof of consent.</li>
      </ul>
      <h3>Which data is mandatory</h3>
      <p>
        Name, email and password (or signing in with Google) are needed to create an account:
        without them we cannot provide the service. Billing details are only needed for paid plans.
        Everything else (phone, newsletter subscription, analytics and marketing cookies) is
        optional and the service works without it.
      </p>

      <h2>3. Why we process it</h2>
      <ul>
        <li>
          <strong>To provide the service</strong> (legal basis: performance of a contract, Art.
          6(1)(b) GDPR): create and manage your account, generate and run your QR Codes and linked
          pages, show you statistics.
        </li>
        <li>
          <strong>For security</strong> (legitimate interest, Art. 6(1)(f)): prevent abuse,
          unauthorised access and fraud.
        </li>
        <li>
          <strong>For service communications</strong> (performance of a contract): email
          confirmation, password reset, notices about your account, plans and expiry dates.
        </li>
        <li>
          <strong>For the newsletter and tips by email</strong> (consent, Art. 6(1)(a)): only if you
          tick the box when signing up or turn on “News” in your settings. You can withdraw consent
          at any time from your settings or via the link in every email.
        </li>
        <li>
          <strong>For site analytics and ad measurement</strong> (consent): only if you accept it in
          the cookie banner (see section 8).
        </li>
        <li>
          <strong>To comply with the law</strong> (Art. 6(1)(c)): keeping tax records and
          responding to requests from authorities.
        </li>
      </ul>
      <p>
        We do not make decisions based solely on automated processing that produce legal effects
        concerning you, and we do not profile you for advertising purposes.
      </p>

      <h2>4. Who processes data on our behalf</h2>
      <p>
        We rely on providers acting as processors, bound by a data processing agreement:
      </p>
      <ul>
        <li><strong>Railway</strong> (USA) — hosting of the application and database.</li>
        <li><strong>Cloudflare</strong> (USA) — content delivery, site protection, storage of uploaded files and backups, email forwarding.</li>
        <li><strong>Resend</strong> (USA) — sending service emails and, only with your consent, the newsletter.</li>
        <li><strong>Stripe</strong> (Ireland/USA) — payment processing; card details are handled exclusively by Stripe and never pass through our servers.</li>
        <li><strong>Anthropic</strong> (USA) — artificial intelligence to read a photographed menu, translate a menu and suggest form questions; it only receives the file or text you send for that feature, which is not used to train its models.</li>
        <li><strong>Google</strong> (Ireland/USA) — only if you sign in with Google, use the Google map in the Location QR or accept analytics or marketing cookies.</li>
      </ul>
      <p>
        The database and the application are located in the <strong>United States</strong>, so
        your data is transferred outside the European Economic Area. Transfers are made to providers
        certified under the EU-U.S. Data Privacy Framework where available, and in any case on the
        basis of the standard contractual clauses approved by the European Commission (Art. 46
        GDPR). You can request a copy of these safeguards by writing to{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>.
      </p>
      <p>We do not sell your data or share it with third parties for their own marketing.</p>

      <h2>5. How long we keep it</h2>
      <ul>
        <li>Account data: as long as the account exists, then deleted within 30 days of its deletion.</li>
        <li>Free plan accounts: deleted 365 days after sign-up, with their QR Codes, statistics and files, after an email notice (unless you move to a paid plan).</li>
        <li>Files uploaded on the Free plan: 30 days, then deleted with a notice.</li>
        <li>QR Codes in the trash: permanently deleted after 30 days.</li>
        <li>Scan statistics, form and quiz answers, votes and ideas: as long as the related QR Code exists or until the customer deletes them.</li>
        <li>DenQr Lost messages: 12 months.</li>
        <li>Sign-in attempts (email, IP, browser): 90 days. Expired sessions: 30 days. IP addresses in the activity log: 12 months.</li>
        <li>Support requests and contact form messages: 24 months after closure.</li>
        <li>Newsletter subscription: until you withdraw consent.</li>
        <li>Tax records: 10 years, as required by law.</li>
        <li>Security backups: deleted data remains in automatic backups for at most 14 days.</li>
      </ul>

      <h2>6. Your rights</h2>
      <p>
        You can at any time request access to your data, its rectification or erasure, restriction
        of processing, data portability, or object to processing based on legitimate interest. You
        can withdraw any consent you have given (newsletter, analytics and marketing cookies) at any
        time without affecting processing already carried out. Write to{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: we reply within 30 days. Some
        actions you can take yourself from the dashboard (editing your profile, exporting
        statistics and answers as CSV); to delete your account, write to us.
      </p>
      <p>
        You also have the right to lodge a complaint with the Italian Data Protection Authority
        (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>)
        or with the supervisory authority of the EU country where you live or work.
      </p>

      <h2>7. Minimum age</h2>
      <p>
        The service is for people aged 16 or over. We do not knowingly collect data from children
        under 16: if you believe a minor has given us personal data, write to us and we will delete
        it.
      </p>

      <h2 id="cookie">8. Cookies and third-party services</h2>
      <p>
        <strong>Technical cookies (always on).</strong> On the site: the session cookie{' '}
        <code>qrv_session</code> that keeps you signed in (expires after 8 hours or when you sign
        out) and, during Google sign-in, the temporary cookies <code>qrv_oauth_state</code>,{' '}
        <code>qrv_oauth_next</code>, <code>qrv_oauth_lingua</code> and{' '}
        <code>qrv_oauth_newsletter</code> (10 minutes), which protect sign-in and remember the
        page, language and newsletter choice. On QR Code pages (<code>qr.denqr.com</code>):{' '}
        <code>dq_vote</code>, <code>dq_votante</code> and <code>dq_quiz</code>, which prevent
        voting or answering twice. We also store a few local preferences in your browser (cookie
        choice, filters, last page visited) that never leave your device.
      </p>
      <p>
        <strong>Analytics (only with your consent).</strong> If you enable the “Analytics”
        category we use Google Analytics (Google Ireland Ltd.) to understand which pages are
        visited and where visitors come from, in aggregate form. We turn off personalised
        advertising signals and Google does not link the data to an advertising profile of yours;
        Analytics 4 does not log IP addresses. Without consent the tool is not loaded. You can
        change your choice from{' '}
        <PreferenzeCookieLink>Cookie preferences</PreferenzeCookieLink>{' '}
        in the footer.
      </p>
      <p>
        <strong>Marketing (only with your consent).</strong> If you enable the “Marketing”
        category, we load the Google Ads tag (Google Ireland Ltd.) to measure which ads bring new
        sign-ups and plan purchases, and to show you our ads on Google. Google may set advertising
        cookies (for example <code>_gcl_au</code>) and receive your IP address and browser data;
        for purchases we only send the amount, never card details. Without consent the tag is not
        loaded. You can change your choice at any time from{' '}
        <PreferenzeCookieLink>Cookie preferences</PreferenzeCookieLink>{' '}
        in the footer. Google’s notice:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Third-party services loaded only when you use them.</strong> The map in the
        Location QR and in geo-fencing (Google Maps, or OpenStreetMap with Nominatim address search:
        the address searched and your IP are sent to the map provider); Stripe on the payment page
        (card details entered directly on Stripe, we never see them); Unsplash for stock photos in
        the digital menu (thumbnails loaded from their CDN); YouTube videos embedded in a DenQr Page
        (in privacy-enhanced mode, youtube-nocookie.com). The typeface of denqr.com is served from
        our own servers; QR Code pages on qr.denqr.com and some emails load it from Google Fonts,
        which receives the IP address.
      </p>

      <h2>9. Users in Brazil and other countries</h2>
      <p>
        If you live in Brazil, we also process your data in accordance with the Lei Geral de
        Proteção de Dados (LGPD, Law 13.709/2018), on the same legal bases described above. You have
        the right to confirmation of processing, access, correction, anonymisation, blocking or
        deletion of unnecessary data, portability, information about sharing with third parties and
        withdrawal of consent, by writing to{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>, and you can lodge a complaint with
        the Autoridade Nacional de Proteção de Dados (ANPD). Users in the United Kingdom and
        Switzerland have the same rights as under the GDPR, with complaints to the ICO and the FDPIC
        respectively.
      </p>

      <h2>10. Security</h2>
      <p>
        We protect data with encrypted connections (HTTPS), passwords stored with hashing
        algorithms, optional two-step verification, access limited to authorised staff and daily
        backups. If a data breach occurred that could put your rights at risk, we would notify the
        Italian Data Protection Authority and, where required, you too.
      </p>

      <h2>11. Changes</h2>
      <p>
        We may update this notice. The date at the top shows the latest revision; for substantial
        changes we will notify you by email or with a notice in the service.
      </p>
    </>
  );
}
