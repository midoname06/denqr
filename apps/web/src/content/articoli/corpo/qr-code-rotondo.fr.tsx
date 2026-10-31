import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Un QR code rond rend mieux sur un autocollant, un bouchon, un badge ou à côté d’un logo circulaire.
        Le code lui-même reste une grille carrée, car c’est ainsi que les téléphones le lisent, mais vous
        pouvez l’arrondir de trois façons : avec des modules arrondis, des coins circulaires et un cadre en
        cercle. Voici comment faire sans perdre en lisibilité.
      </p>

      <h2>Pourquoi un QR code ne peut pas être vraiment rond</h2>
      <p>
        Le téléphone reconnaît un QR grâce aux trois carrés des coins (les « yeux ») et lit les données dans
        une grille de petits carrés, les modules. Si vous découpez le code en cercle, vous perdez des coins
        et des modules, et le code ne fonctionne plus. Ce que vous pouvez faire, c’est{' '}
        <strong>arrondir les formes</strong> et placer le code dans un cercle, sans toucher à la grille.
      </p>

      <h2>Créer un QR code rond avec DenQr</h2>
      <ol>
        <li>Ouvrez le <Link href="/genera">générateur</Link>, choisissez le type et saisissez le contenu.</li>
        <li>Dans <strong>Modèle</strong>, choisissez une forme de modules douce, par exemple <strong>Arrondi</strong> ou <strong>Floral</strong>.</li>
        <li>Dans <strong>Yeux</strong>, choisissez <strong>Cercle</strong> : les coins deviennent ronds et le code change d’allure aussitôt.</li>
        <li>Dans <strong>Cadre</strong>, choisissez <strong>Cercle</strong>, <strong>Cercle plein</strong>, <strong>Anneau</strong> ou <strong>Cercle pointillé</strong> et écrivez un appel comme « Scannez-moi ».</li>
        <li>Téléchargez le SVG s’il part chez l’imprimeur ou sur un autocollant découpé, puis testez-le avec votre téléphone.</li>
      </ol>

      <h2>Quelle forme se scanne le mieux</h2>
      <p>
        Toutes les formes ne se valent pas. Les modules reliés, comme <strong>Standard</strong> et{' '}
        <strong>Floral</strong>, sont lus par presque toutes les applications. Les modules séparés, comme{' '}
        <strong>Points</strong>, <strong>Étoiles</strong> ou <strong>Diamant</strong>, laissent des vides
        blancs entre eux : beaucoup d’appareils photo de téléphone les lisent quand même, mais certaines
        applications et certains lecteurs en ligne ont du mal. Si le code doit fonctionner pour tout le
        monde, choisissez des modules reliés et des yeux ronds : l’effet rond est déjà là.
      </p>

      <h2>Les règles d’un QR code rond qui fonctionne</h2>
      <ul>
        <li><strong>Ne découpez pas le code en cercle</strong> dans un logiciel de graphisme : le cercle va autour du code, pas par-dessus.</li>
        <li><strong>Gardez la marge :</strong> il faut un espace libre entre le code et le bord du cercle.</li>
        <li><strong>Contraste élevé :</strong> modules foncés sur fond clair, même dans un cadre coloré.</li>
        <li><strong>Bonne taille :</strong> sur un autocollant rond, le carré du code doit mesurer au moins 2 cm.</li>
        <li><strong>Testez avec plusieurs téléphones</strong> et au moins une application autre que l’appareil photo avant d’imprimer en série.</li>
      </ul>
      <p>
        Pour ajouter aussi votre logo au centre, consultez le guide{' '}
        <Link href="/risorse/qr-code-con-logo">Comment ajouter un logo à un QR code</Link>.
      </p>
    </>
  );
}
