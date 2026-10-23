import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `€${n.toFixed(2)}`;

export function CorpoEn() {
  return (
    <>
      <p>
        A QR Code menu is a code printed on the table, the counter or the window that customers scan
        with their phone camera: your venue’s menu opens, with no app to download. For a restaurant,
        bar or pizzeria it means no more printing a new menu every time a price or a dish changes.
      </p>
      <p>
        This guide takes you from the paper menu to a QR Code ready to print. It takes about 20 minutes.
      </p>

      <h2>What you need before you start</h2>
      <ul>
        <li>Your current menu: a photo or a PDF works fine, or just the list of dishes with prices.</li>
        <li>The name of your venue and, if you like, the logo and a few photos of the dishes.</li>
        <li>For each dish, the allergens to declare.</li>
      </ul>

      <h2>How to create the QR Code menu, step by step</h2>
      <ol>
        <li>
          <strong>Choose the “Menu” type.</strong> From the{' '}
          <Link href="/genera/menu">QR Code generator for menus</Link> start from the ready-made template:
          it is already set up as a digital menu, with sections (starters, mains, drinks…) and dishes.
        </li>
        <li>
          <strong>Upload the menu you already have.</strong> You can photograph or upload the PDF of your
          paper menu: DenQr reads sections, dishes and prices and enters them for you. Or you can type
          the dishes in by hand.
        </li>
        <li>
          <strong>Check every item.</strong> An automatic reading can get a price or a word wrong: recheck
          names, prices and descriptions before publishing. Add the allergens to each dish: customers
          must be able to find that information.
        </li>
        <li>
          <strong>Pick the style.</strong> Layout, colors, fonts and photos of your venue. The menu has to
          stay readable on a phone: a few well-chosen photos, clear text, prices that stand out.
        </li>
        <li>
          <strong>Add languages.</strong> If you have foreign customers you can have the menu translated:
          whoever opens it picks the language they prefer, with the same QR Code.
        </li>
        <li>
          <strong>Generate the QR Code and download the file.</strong> For printing choose the high-quality
          format (SVG or PDF): it stays sharp even on a large display stand.
        </li>
      </ol>

      <h2>Why a dynamic QR Code is worth it</h2>
      <p>
        A <strong>static</strong> QR Code holds the address written inside the pattern: if the address
        changes, you have to reprint everything. A <strong>dynamic</strong> QR Code points to a short
        address managed by DenQr: the pattern never changes, and you edit the menu whenever you like,
        even from your phone. Change a price at 6:00 pm and at 6:01 pm customers already see it updated,
        with the same QR Code already printed on your tables. For a menu it is almost always the right
        choice.
      </p>
      <p>
        On top of that, the statistics show how many times the menu is opened, on which days and at what
        time: a concrete picture of your venue’s busiest moments.
      </p>

      <h2>How to print it and where to put it</h2>
      <ul>
        <li>
          <strong>Size:</strong> at least 4 × 4 cm on tables; on a window or poster larger, from 8 cm up,
          so it can be scanned from a step away.
        </li>
        <li>
          <strong>Contrast:</strong> dark code on a light background. Avoid similar colors for code and
          background and do not place the QR Code over images or textures.
        </li>
        <li>
          <strong>Margin:</strong> leave white space around the code, with no text touching it.
        </li>
        <li>
          <strong>A line next to it:</strong> “Scan to see the menu”. Many people do not know that the
          camera is enough.
        </li>
        <li>
          <strong>Material:</strong> matte laminate or a rigid stand: glare on glossy paper makes scanning
          difficult.
        </li>
        <li>
          <strong>Where:</strong> on every table, at the counter, in the window and on the receipt or
          coaster.
        </li>
      </ul>
      <p>
        Before printing copies, test the code with two different phones, a recent one and an old one,
        and in low light.
      </p>

      <h2>The most common mistakes</h2>
      <ul>
        <li>Printing a static QR Code that points to a PDF: at the first price change you have to reprint everything.</li>
        <li>A huge PDF menu that loads slowly: with a weak connection the customer gives up.</li>
        <li>Forgetting allergens, or having no alternative for people who do not want to use a phone.</li>
        <li>Not testing the printed code before handing it out.</li>
      </ul>

      <h2>How much it costs</h2>
      <p>
        The digital menu is included in the <strong>Starter</strong> plan (from {euro(PREZZI_SEO.starter.mese)} a
        month) and the <strong>Pro</strong> plan (from {euro(PREZZI_SEO.pro.mese)} a month). You can see what each
        plan includes on the <Link href="/prezzi">Pricing</Link> page.
      </p>
    </>
  );
}
