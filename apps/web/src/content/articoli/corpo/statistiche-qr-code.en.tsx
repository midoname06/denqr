import Link from '@/components/i18n/Link';

export function CorpoEn() {
  return (
    <>
      <p>
        You printed a QR Code on a flyer, a shop window or a menu: how many people used it? Does the poster
        downtown work better than the one at the station? The answer is there, on one condition: the code
        must be <strong>dynamic</strong>. This guide explains how measuring works, what you can see and how to
        use the numbers to make decisions.
      </p>

      <h2>Why you need a dynamic QR Code</h2>
      <p>
        A static QR Code leads straight to the destination: nobody can count who scans it. A dynamic QR
        Code, instead, passes through a short address of the service that manages it: each scan is recorded
        and then the person reaches your page in a fraction of a second. If your code is already static, the
        only way to measure it is to replace it with a dynamic one. More details in the guide{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">Static vs dynamic QR Codes</Link>.
      </p>

      <h2>What you can see</h2>
      <p>In the DenQr Statistics section, for all codes or for a single one:</p>
      <ul>
        <li><strong>Total and unique scans:</strong> how many times the code was scanned and by roughly how many different people.</li>
        <li><strong>Trend over time:</strong> day by day, to see the effect of an event, a campaign or a new print run.</li>
        <li><strong>Location:</strong> top countries and cities, estimated approximately.</li>
        <li><strong>Devices and operating systems:</strong> phone or tablet, iPhone or Android.</li>
        <li><strong>CSV export:</strong> to analyse the data in a spreadsheet or share it.</li>
      </ul>
      <p>
        Statistics are anonymous: the full IP address of whoever scans is not stored, and you do not know{' '}
        <em>who</em> scanned, only how many times, when and roughly where from.
      </p>

      <h2>How to compare two locations</h2>
      <p>
        The trick is simple: <strong>a different code for each location</strong>. If you put the same QR Code
        on the flyer and in the window, you only see the total. If you create two, “October flyer” and
        “Main street window”, leading to the same page, you find out which one works better. The same goes
        for two versions of a flyer or tables in different rooms.
      </p>

      <h2>How to read the numbers</h2>
      <ul>
        <li><strong>Peaks:</strong> a day with many more scans than usual usually has a precise cause (an event, a post, a delivery). Find it and repeat it.</li>
        <li><strong>Times and days:</strong> on a menu they tell you when the venue is busiest; on a poster, when people actually walk by.</li>
        <li><strong>Sudden drop:</strong> the support got damaged, covered or moved. Worth checking in person.</li>
        <li><strong>Small numbers:</strong> with a few dozen scans, do not draw conclusions; wait for the data to grow.</li>
      </ul>

      <h2>One step further: visits on your website</h2>
      <p>
        Scans tell you how many people scanned the code; what they do afterwards on your site you see with
        your analytics tool (for example Google Analytics). To tell apart visitors coming from the QR Code,
        add UTM parameters to the destination address, such as{' '}
        <code>?utm_source=qr&amp;utm_medium=flyer</code>. With a dynamic code you can change them when you
        change campaign, without reprinting.
      </p>

      <h2>How long the data is kept</h2>
      <p>
        It depends on the plan: 30 days on Free, 90 on Starter, one year on Pro. If you need comparisons
        between seasons or years, export the CSV regularly or choose the plan with the longer history. The
        details are on the <Link href="/prezzi">Pricing</Link> page.
      </p>
      <p>
        You can start with a <Link href="/genera/sito-web">dynamic QR Code for your website</Link> and see
        the first scans the same day.
      </p>
    </>
  );
}
