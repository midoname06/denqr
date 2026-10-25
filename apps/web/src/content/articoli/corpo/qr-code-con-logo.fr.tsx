import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Un QR code avec un logo au centre se reconnaît tout de suite, inspire davantage confiance et
        s’accorde avec votre marque. Mais il y a un risque : le logo cache une partie du motif et, s’il en
        cache trop, le code ne se scanne plus. Voici comment cela fonctionne et comment l’ajouter sans
        danger.
      </p>

      <h2>Pourquoi un QR code peut accueillir un logo</h2>
      <p>
        Les QR codes contiennent une <strong>correction d’erreur</strong> : une partie des données est répétée
        pour que le code reste lisible même s’il est un peu abîmé ou recouvert. Au niveau le plus élevé,
        environ 30 % du motif peut manquer. Le logo utilise justement cette marge : il recouvre quelques
        modules et le téléphone reconstitue ceux qui manquent.
      </p>
      <p>
        Sur DenQr, quand vous ajoutez un logo, la correction d’erreur passe automatiquement au niveau{' '}
        <strong>élevé</strong> et le logo occupe environ un cinquième de la largeur du code : assez pour
        être vu, pas au point d’empêcher la lecture.
      </p>

      <h2>Ajouter le logo, étape par étape</h2>
      <ol>
        <li>
          Ouvrez le <Link href="/genera">générateur de QR code</Link> et choisissez le type dont vous avez besoin.
        </li>
        <li>Dans la personnalisation, ouvrez l’onglet <strong>Logo</strong> et importez le fichier.</li>
        <li>Vérifiez l’aperçu : le logo reste au centre et les trois carrés des coins doivent bien se voir.</li>
        <li>Choisissez des couleurs bien contrastées : code foncé, fond clair.</li>
        <li>Téléchargez le code et <strong>testez-le</strong> avec au moins deux téléphones avant d’imprimer.</li>
      </ol>

      <h2>Le logo qui fonctionne le mieux</h2>
      <ul>
        <li><strong>Simple et compact :</strong> le symbole ou l’initiale, pas le logo complet avec un long nom.</li>
        <li><strong>Carré ou rond :</strong> une forme très large couvre plus de modules à hauteur égale.</li>
        <li><strong>Avec un fond uni</strong> (blanc ou la couleur de votre marque) et un peu de marge autour : il se détache mieux du motif.</li>
        <li><strong>Un fichier de bonne qualité :</strong> PNG à fond transparent ou SVG, pas une photo granuleuse.</li>
      </ul>

      <h2>Les règles pour ne pas casser le code</h2>
      <ul>
        <li><strong>Ne couvrez pas les « yeux » :</strong> les trois carrés des coins permettent au téléphone de trouver le code.</li>
        <li><strong>N’agrandissez pas le logo :</strong> sur DenQr la taille est déjà fixée ; si vous retouchez le code dans un logiciel de graphisme, ne l’agrandissez pas, c’est la première raison pour laquelle un code ne se lit plus.</li>
        <li>
          <strong>Préférez un code dynamique :</strong> il contient une adresse courte, le motif a donc moins de
          modules et supporte mieux un logo. Un code statique avec une longue adresse est plus dense et plus
          fragile. Voir{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">QR code statique ou dynamique</Link>.
        </li>
        <li><strong>Imprimez-le assez grand :</strong> le logo réduit la marge de lecture, ne descendez pas sous 2,5 à 3 cm.</li>
        <li><strong>Le contraste d’abord :</strong> même le plus beau logo ne sauvera pas un code gris clair sur fond blanc.</li>
      </ul>

      <h2>Comment savoir si c’est trop</h2>
      <p>
        Si le téléphone met plus d’une seconde à le reconnaître, ou si seuls certains téléphones le lisent, le
        code est à la limite : simplifiez le logo, augmentez le contraste ou la taille d’impression. Au moment
        d’enregistrer, DenQr écarte les designs qui rendraient le code illisible ; le test avec plusieurs
        téléphones reste la vérification qui compte.
      </p>
      <p>
        Vous pouvez aussi ajouter un logo à un <Link href="/genera/vcard">QR code vCard</Link> ou à un{' '}
        <Link href="/genera/wifi">QR code WiFi</Link> : la règle est la même pour tous les types.
      </p>
    </>
  );
}
