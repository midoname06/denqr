import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoFr() {
  return (
    <>
      <p>
        Un menu QR code est un code imprimé sur la table, le comptoir ou la vitrine que les clients scannent
        avec l’appareil photo de leur téléphone : le menu de votre établissement s’ouvre, sans application à
        télécharger. Pour un restaurant, un bar ou une pizzeria, c’est la fin des menus à réimprimer à chaque
        changement de prix ou de plat.
      </p>
      <p>
        Ce guide vous mène du menu papier à un QR code prêt à imprimer. Comptez environ 20 minutes.
      </p>

      <h2>Ce qu’il vous faut avant de commencer</h2>
      <ul>
        <li>Votre menu actuel : une photo ou un PDF suffit, ou simplement la liste des plats avec les prix.</li>
        <li>Le nom de votre établissement et, si vous le souhaitez, le logo et quelques photos des plats.</li>
        <li>Pour chaque plat, les allergènes à déclarer.</li>
      </ul>

      <h2>Créer le menu QR code, étape par étape</h2>
      <ol>
        <li>
          <strong>Choisissez le type « Menu ».</strong> Depuis le{' '}
          <Link href="/genera/menu">générateur de QR code pour menus</Link>, partez du modèle prêt à
          l’emploi : il est déjà organisé en menu numérique, avec des sections (entrées, plats, boissons…) et
          des plats.
        </li>
        <li>
          <strong>Importez le menu que vous avez déjà.</strong> Vous pouvez photographier votre menu papier ou
          en importer le PDF : DenQr lit les sections, les plats et les prix et les saisit pour vous. Vous
          pouvez aussi saisir les plats à la main.
        </li>
        <li>
          <strong>Vérifiez chaque ligne.</strong> Une lecture automatique peut se tromper sur un prix ou un
          mot : relisez noms, prix et descriptions avant de publier. Ajoutez les allergènes à chaque plat :
          les clients doivent pouvoir trouver cette information.
        </li>
        <li>
          <strong>Choisissez le style.</strong> Mise en page, couleurs, polices et photos de votre
          établissement. Le menu doit rester lisible sur téléphone : peu de photos bien choisies, un texte
          clair, des prix bien visibles.
        </li>
        <li>
          <strong>Ajoutez des langues.</strong> Si vous avez des clients étrangers, vous pouvez faire traduire
          le menu : chacun choisit sa langue, avec le même QR code.
        </li>
        <li>
          <strong>Générez le QR code et téléchargez le fichier.</strong> Pour l’impression, choisissez le format
          haute qualité (SVG ou PDF) : il reste net même sur un grand présentoir.
        </li>
      </ol>

      <h2>Pourquoi un QR code dynamique vaut la peine</h2>
      <p>
        Un QR code <strong>statique</strong> contient l’adresse écrite dans le motif : si l’adresse change, il
        faut tout réimprimer. Un QR code <strong>dynamique</strong> renvoie à une adresse courte gérée par
        DenQr : le motif ne change jamais et vous modifiez le menu quand vous voulez, même depuis votre
        téléphone. Vous changez un prix à 18 h 00 et à 18 h 01 les clients le voient déjà à jour, avec le
        même QR code déjà imprimé sur vos tables. Pour un menu, c’est presque toujours le bon choix.
      </p>
      <p>
        En plus, les statistiques montrent combien de fois le menu est ouvert, quels jours et à quelle
        heure : une image concrète des moments les plus chargés de votre établissement.
      </p>

      <h2>Comment l’imprimer et où le placer</h2>
      <ul>
        <li>
          <strong>Taille :</strong> au moins 4 × 4 cm sur les tables ; sur une vitrine ou une affiche plus
          grand, à partir de 8 cm, pour qu’on puisse le scanner à un pas de distance.
        </li>
        <li>
          <strong>Contraste :</strong> code foncé sur fond clair. Évitez des couleurs proches pour le code et
          le fond, et ne posez pas le QR code sur des images ou des textures.
        </li>
        <li>
          <strong>Marge :</strong> laissez un espace blanc autour du code, sans texte qui le touche.
        </li>
        <li>
          <strong>Une phrase à côté :</strong> « Scannez pour voir le menu ». Beaucoup de gens ne savent pas
          que l’appareil photo suffit.
        </li>
        <li>
          <strong>Matériau :</strong> plastification mate ou support rigide : les reflets du papier brillant
          gênent la lecture.
        </li>
        <li>
          <strong>Où :</strong> sur chaque table, au comptoir, en vitrine et sur le ticket ou le sous-verre.
        </li>
      </ul>
      <p>
        Avant d’imprimer en série, testez le code avec deux téléphones différents, un récent et un ancien,
        et dans une lumière faible.
      </p>

      <h2>Les erreurs les plus courantes</h2>
      <ul>
        <li>Imprimer un QR code statique qui renvoie à un PDF : au premier changement de prix, il faut tout réimprimer.</li>
        <li>Un menu PDF énorme qui se charge lentement : avec une connexion faible, le client abandonne.</li>
        <li>Oublier les allergènes, ou n’avoir aucune alternative pour qui ne veut pas utiliser son téléphone.</li>
        <li>Ne pas tester le code imprimé avant de le distribuer.</li>
      </ul>

      <h2>Combien ça coûte</h2>
      <p>
        Le menu numérique est inclus dans l’offre <strong>Starter</strong> (à partir de {euro(PREZZI_SEO.starter.mese)}{' '}
        par mois) et dans l’offre <strong>Pro</strong> (à partir de {euro(PREZZI_SEO.pro.mese)} par mois). Le
        contenu de chaque offre est sur la page <Link href="/prezzi">Tarifs</Link>.
      </p>
    </>
  );
}
