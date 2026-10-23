import Link from '@/components/i18n/Link';

/** Terms of service, English version (same content as the Italian one). */
export function TerminiEn() {
  return (
    <>
      <p>
        These terms govern the use of <strong>DenQr</strong>, the service available at{' '}
        <a href="https://denqr.com">denqr.com</a> to create, customise and track QR Codes. By
        creating an account or using the service you agree to the following.
      </p>

      <h2>1. The service</h2>
      <p>
        DenQr lets you generate <strong>static</strong> QR Codes (the content is inside the code)
        and <strong>dynamic</strong> QR Codes (the code points to a short address managed by us,
        which you can edit and whose statistics you can see). Some features are reserved for paid
        plans, as shown on the pricing page.
      </p>

      <h2>2. Account</h2>
      <ul>
        <li>You must be at least 16 years old and provide truthful information.</li>
        <li>You are responsible for keeping your credentials confidential and for everything that happens with your account.</li>
        <li>You can also sign in with a Google account: in that case Google’s terms apply as well.</li>
        <li>You can delete your account at any time from the settings or by writing to us.</li>
      </ul>

      <h2>3. Acceptable use</h2>
      <p>You may not use DenQr to create QR Codes that link to content that is:</p>
      <ul>
        <li>illegal, defamatory, violent or inciting hatred;</li>
        <li>phishing, malware, scams or impersonating others;</li>
        <li>infringing copyright, trademarks or the privacy of third parties;</li>
        <li>pornographic or otherwise unsuitable for a general audience without proper warning.</li>
      </ul>
      <p>
        We reserve the right to suspend or deactivate QR Codes and accounts that break these rules,
        with or without notice depending on severity.
      </p>

      <h2>4. Content</h2>
      <p>
        The content you put in QR Codes (links, texts, files) remains yours. You only grant us the
        technical licence needed to store it, display it and serve it to whoever scans the code.
        You are responsible for its lawfulness.
      </p>

      <h2>5. Plans, payments and renewals</h2>
      <ul>
        <li>Paid plans renew automatically at the end of the chosen period, unless you cancel before renewal.</li>
        <li>Payments are handled by Stripe; we do not store your card details.</li>
        <li>You can change plan or cancel at any time from the Billing section: cancellation takes effect at the end of the period already paid.</li>
        <li>Unless the law provides otherwise, amounts already paid are non-refundable.</li>
      </ul>

      <h2>6. Dynamic QR Codes and continuity</h2>
      <p>
        Dynamic QR Codes work as long as your account and the plan that includes them are active.
        If a plan expires, dynamic QR Codes beyond the free plan limits are
        <strong> paused</strong>, not deleted: they become active again when you reactivate the
        plan.
      </p>

      <p>
        On the <strong>Free plan</strong> each dynamic QR Code stays active for 6 months; we email
        you a week before it expires. After that, anyone who scans it sees the “QR expired” page:
        the QR stays in your dashboard and becomes active again when you switch to Starter or Pro.
        A Free account is <strong>permanently deleted</strong> 365 days after sign-up, with all its
        QR Codes, analytics and files, after an email notice; to keep it, just switch to a paid
        plan before that date.
      </p>

      <h2>7. Availability and limitation of liability</h2>
      <p>
        We do our best to keep the service always available, but we cannot guarantee it will be
        free of interruptions. To the extent permitted by law, we are not liable for indirect
        damages, loss of profit or loss of data arising from the use of, or inability to use, the
        service. In any case our total liability does not exceed what you paid to DenQr in the
        previous 12 months.
      </p>

      <h2>8. Changes to the service and the terms</h2>
      <p>
        We may change the service and these terms. Significant changes will be communicated by
        email at least 15 days in advance; by continuing to use the service after that date you
        accept them.
      </p>

      <h2>9. Governing law and jurisdiction</h2>
      <p>
        These terms are governed by Italian law. For consumers, the courts of their place of
        residence remain competent; in other cases the courts of Milan are competent.
      </p>

      <h2>10. Contact</h2>
      <p>
        For questions about these terms: <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
        For personal data see the <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </>
  );
}
