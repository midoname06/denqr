import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Créer un QR code prend une minute et ne demande aucune installation : il suffit d’un générateur en
        ligne, du contenu à y mettre (un lien, le mot de passe du Wi-Fi, un contact…) et d’un test rapide
        avec le téléphone avant l’impression. Voici comment faire, étape par étape, et les erreurs à éviter.
      </p>

      <h2>Ce dont vous avez besoin</h2>
      <ul>
        <li><strong>Le contenu :</strong> l’adresse d’un site, un texte, un réseau Wi-Fi, un numéro de téléphone, un fichier…</li>
        <li><strong>Un générateur de QR code :</strong> par exemple le <Link href="/genera">générateur gratuit de DenQr</Link>, qui fonctionne dans le navigateur, sur téléphone aussi.</li>
        <li><strong>Un téléphone</strong> pour tester le code avant de l’utiliser.</li>
      </ul>

      <h2>Créer un QR code en 6 étapes</h2>
      <ol>
        <li>
          <strong>Choisissez le type.</strong> « Site web » pour un lien, « Wi-Fi » pour votre réseau,
          « vCard » pour vos coordonnées, « Fichier » pour un PDF ou une photo, « Texte » pour un message. Le
          type décide de ce qui se passe quand on le scanne.
        </li>
        <li><strong>Saisissez le contenu.</strong> Collez le lien ou remplissez les champs : l’aperçu se met à jour pendant que vous écrivez.</li>
        <li>
          <strong>Choisissez statique ou dynamique.</strong> Un QR statique contient la donnée elle-même : il
          est gratuit pour toujours, mais ne se modifie pas. Un QR dynamique contient une adresse courte : vous
          pouvez changer la destination après l’impression et voir les scans. En cas de doute, lisez{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">QR code statique ou dynamique</Link>.
        </li>
        <li><strong>Personnalisez-le.</strong> Couleurs de votre marque, forme des modules, logo au centre et cadre avec « Scannez-moi ».</li>
        <li><strong>Téléchargez-le.</strong> PNG pour les écrans et les documents, SVG (vectoriel) pour l’imprimeur.</li>
        <li><strong>Testez-le.</strong> Scannez-le avec deux téléphones différents, à la taille où vous l’imprimerez.</li>
      </ol>

      <h2>Créer un QR code sur téléphone ou sur ordinateur</h2>
      <p>
        La démarche est la même : le générateur s’ouvre dans le navigateur, donc il fonctionne sur iPhone,
        Android, PC et Mac. Sur ordinateur, il est plus simple de personnaliser le code et de télécharger le
        SVG ; sur téléphone, on le teste tout de suite avec l’appareil photo.
      </p>

      <h2>Créer un QR code gratuitement : ce qui est vraiment gratuit</h2>
      <p>
        Sur DenQr, les QR codes statiques sont gratuits, n’expirent jamais et n’ont pas de limite de scans ;
        pour les télécharger, un compte gratuit suffit. Avec ce même compte, vous pouvez essayer jusqu’à 3 QR
        codes dynamiques, actifs pendant 6 mois. Les offres payantes ne servent que si vous voulez beaucoup
        de codes dynamiques, des statistiques plus longues ou des fonctions comme le menu numérique.
      </p>

      <h2>Les erreurs les plus courantes</h2>
      <ul>
        <li><strong>Lien erroné ou provisoire :</strong> vérifiez l’adresse avant d’imprimer ; avec un QR statique, impossible de revenir en arrière.</li>
        <li><strong>Contraste faible :</strong> modules foncés sur fond clair, toujours. Du jaune pâle ou du gris sur blanc ne se scanne pas.</li>
        <li><strong>Trop petit :</strong> au moins 2 cm de côté sur les cartes de visite et les flyers, plus s’il est scanné de loin.</li>
        <li><strong>Pas de marge :</strong> laissez un bord libre autour du code, sans texte ni image qui le touche.</li>
        <li><strong>Pas d’appel à l’action :</strong> une phrase comme « Scannez pour voir le menu » explique pourquoi le scanner.</li>
      </ul>
      <p>
        Pour ajouter aussi votre logo sans gêner la lecture, consultez le guide{' '}
        <Link href="/risorse/qr-code-con-logo">Comment ajouter un logo à un QR code</Link>.
      </p>
    </>
  );
}
