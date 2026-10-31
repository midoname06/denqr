import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Un QR code sur une carte de visite fait ce qu’une carte papier ne sait pas faire : la personne qui le
        scanne retrouve vos coordonnées directement dans son téléphone, sans recopier numéros et adresses. Le
        type de QR code qu’il vous faut s’appelle <strong>vCard</strong>, du nom du format de contact
        standard que l’iPhone et Android comprennent tout seuls.
      </p>
      <p>
        Dans ce guide, vous verrez comment le créer, quelles données y mettre, comment choisir entre la
        version fixe et la version modifiable, et comment l’imprimer pour qu’il se scanne toujours.
      </p>

      <h2>Deux façons de faire un QR code pour carte de visite</h2>
      <h3>vCard statique : le contact est dans le code</h3>
      <p>
        Vos coordonnées sont écrites dans le motif. La personne qui scanne le code voit la fiche contact et
        l’enregistre dans son carnet d’adresses d’un geste.
      </p>
      <ul>
        <li>Il fonctionne pour toujours et ne dépend d’aucun service.</li>
        <li>Il ne se modifie pas : si vous changez de numéro ou de fonction, le code imprimé reste l’ancien.</li>
        <li>Plus vous ajoutez de champs, plus le motif est dense et difficile à lire sur une petite carte.</li>
      </ul>
      <h3>vCard dynamique : une page profil que vous pouvez mettre à jour</h3>
      <p>
        Le code contient une adresse courte qui ouvre une page avec vos coordonnées et vos liens. Vous pouvez
        modifier la page quand vous voulez, même après avoir imprimé les cartes.
      </p>
      <ul>
        <li>Vous mettez à jour téléphone, fonction, site et réseaux sociaux sans réimprimer.</li>
        <li>Le motif reste simple, donc il se scanne mieux.</li>
        <li>Vous voyez combien de fois le code est scanné.</li>
        <li>Il dépend du service : le code fonctionne tant que le compte est actif.</li>
      </ul>
      <p>
        Si vous imprimez beaucoup de cartes, ou si votre fonction et vos coordonnées peuvent changer,
        choisissez la version <strong>dynamique</strong>. S’il s’agit de quelques cartes et de coordonnées
        stables, la statique suffit. Pour mieux comprendre la différence, lisez le guide{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR code statique ou dynamique</Link>.
      </p>

      <h2>Quelles données y mettre</h2>
      <p>
        La carte est petite et l’attention courte : mettez ce qu’il faut pour qu’on vous rappelle.
      </p>
      <ul>
        <li><strong>Prénom et nom</strong>, et si besoin la fonction et l’entreprise.</li>
        <li><strong>Un seul numéro</strong> (celui sur lequel vous voulez vraiment être appelé) et <strong>une adresse e-mail</strong>.</li>
        <li><strong>Le site web</strong>, si vous en avez un.</li>
        <li><strong>Les réseaux sociaux professionnels</strong> (par exemple LinkedIn), si vous les utilisez pour le travail.</li>
        <li>L’adresse seulement si les clients viennent chez vous.</li>
      </ul>
      <p>
        Attention à la vie privée : les données d’une vCard statique sont <strong>lisibles par tous</strong>{' '}
        ceux qui scannent le code, même un inconnu qui le photographie sur une table. Utilisez des
        coordonnées professionnelles, pas votre portable personnel ni l’adresse de votre domicile.
      </p>

      <h2>Créer le QR code vCard, étape par étape</h2>
      <ol>
        <li>
          Ouvrez le <Link href="/genera/vcard">générateur de QR code vCard</Link>.
        </li>
        <li>Remplissez les champs : nom, fonction, entreprise, téléphone, e-mail, site et réseaux sociaux.</li>
        <li>
          Choisissez le style : les couleurs de votre marque ou noir sur blanc. Le contraste compte plus que
          l’esthétique.
        </li>
        <li>Téléchargez le code en SVG ou en PNG haute résolution, tous deux adaptés à l’impression.</li>
        <li>
          <strong>Testez-le</strong> avec un iPhone et un Android avant d’envoyer les cartes à l’imprimeur : il
          doit proposer d’enregistrer le contact avec les bonnes données.
        </li>
      </ol>

      <h2>Comment l’imprimer sur la carte</h2>
      <ul>
        <li>
          <strong>Taille :</strong> au moins 2 × 2 cm. Au dos d’une carte standard, un code de 2,5 cm trouve
          bien sa place.
        </li>
        <li>
          <strong>Contraste et marge :</strong> code foncé sur fond clair, avec un espace blanc tout autour et
          aucun texte qui le touche.
        </li>
        <li>
          <strong>Papier et finitions :</strong> papier mat. Évitez dorures, marquage à chaud ou gaufrage sur le
          code : les reflets le rendent illisible.
        </li>
        <li>
          <strong>Une phrase à côté :</strong> « Enregistrez mon contact » ou « Scannez pour m’ajouter à vos
          contacts ». Beaucoup ne savent pas que l’appareil photo suffit.
        </li>
        <li>
          <strong>Test d’impression :</strong> imprimez un exemplaire et scannez-le avec deux téléphones
          différents avant de commander les cartes.
        </li>
      </ul>

      <h2>Où utiliser le même QR code</h2>
      <ul>
        <li>Dans votre signature e-mail et sur vos présentations.</li>
        <li>Sur un kakemono ou sur votre stand lors d’un salon.</li>
        <li>Sur une vitrine ou un véhicule de l’entreprise, pour qui veut le numéro sans le recopier.</li>
      </ul>

      <h2>Les erreurs les plus courantes</h2>
      <ul>
        <li>Mettre trop de champs dans une vCard statique : à 2 cm, le code devient illisible.</li>
        <li>Imprimer le code trop petit ou sur une finition brillante.</li>
        <li>Indiquer un portable personnel puis en changer, sans pouvoir mettre le code à jour.</li>
        <li>Ne pas tester la carte imprimée avec un autre téléphone que le vôtre.</li>
      </ul>

      <h2>Et si vous voulez plus qu’un contact ?</h2>
      <p>
        S’il vous faut une page avec plusieurs liens, un bouton « Enregistrer le contact » et vos réseaux
        sociaux, il y a <Link href="/denqr-page">DenQr Page</Link> : une page à relier à votre QR code, prête
        en quelques minutes.
      </p>
    </>
  );
}
