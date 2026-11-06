import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Un QR code vidéo lance un film dès que quelqu’un le scanne avec son téléphone : la présentation d’un
        produit sur l’emballage, un tutoriel de montage dans la notice, le message des mariés sur le marque-
        place, la visite virtuelle d’une maison sur le panneau « à vendre ». Pas de lien à copier ni de titre
        à chercher sur YouTube.
      </p>
      <p>
        Ce guide explique les deux possibilités (une vidéo sur YouTube ou Vimeo, ou un fichier MP4 déjà en
        ligne), comment créer le code pas à pas et comment éviter que la personne qui le scanne se retrouve
        devant un écran blanc.
      </p>

      <h2>Deux façons de relier une vidéo</h2>
      <ul>
        <li>
          <strong>Un lien YouTube ou Vimeo.</strong> La vidéo reste là où vous l’avez publiée et la page du
          QR l’affiche prête à être lancée. C’est le bon choix pour les vidéos longues ou en haute qualité :
          aucune limite de poids et une lecture rapide sur n’importe quel réseau.
        </li>
        <li>
          <strong>Un lien direct vers un fichier (MP4 ou WebM).</strong> Si la vidéo est déjà en ligne sur
          votre site ou dans un espace de stockage, collez le lien du fichier : la page du QR la lit sans
          passer par d’autres sites, sans publicité et sans vidéos suggérées à la fin. La vidéo reste où
          elle est, elle n’occupe donc aucun espace sur DenQr.
        </li>
      </ul>

      <h2>Créer le QR code de la vidéo, pas à pas</h2>
      <ol>
        <li>
          Ouvrez le <Link href="/genera/video">générateur de QR code pour vidéo</Link>.
        </li>
        <li>
          Collez le <strong>lien de la vidéo</strong> : YouTube, Vimeo ou le lien direct vers un fichier
          .mp4 ou .webm.
        </li>
        <li>
          Ajoutez un <strong>titre</strong> et, si vous voulez, deux lignes de description : elles
          s’affichent sous la vidéo et expliquent ce que l’on regarde.
        </li>
        <li>
          Si vous avez besoin d’une étape suivante, ajoutez un <strong>bouton</strong> avec son lien :
          « Acheter le produit », « Réserver une visite », « Écrivez-nous sur WhatsApp ».
        </li>
        <li>
          Choisissez si la vidéo doit <strong>démarrer toute seule</strong>. Dans ce cas, elle démarre sans
          le son : les téléphones bloquent l’audio automatique, et on l’active d’un simple toucher.
        </li>
        <li>
          Personnalisez le code (couleurs, forme, logo, cadre avec texte) et téléchargez-le en PNG ou SVG.
        </li>
        <li>
          <strong>Testez-le</strong> avec un iPhone et un Android, aussi en données mobiles et pas seulement
          avec le Wi-Fi de la maison.
        </li>
      </ol>

      <h2>Pourquoi le QR code vidéo est dynamique</h2>
      <p>
        Une vidéo ne peut pas être « écrite » dans un QR code : le code ne contient qu’une adresse courte
        qui mène à la page de la vidéo. C’est pour cela que sur DenQr le QR Vidéo est toujours{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dynamique</Link>, et l’avantage est concret : si
        demain vous tournez une meilleure version, vous changez la vidéo depuis le tableau de bord et le
        code déjà imprimé affiche aussitôt la nouvelle. Dans les{' '}
        <Link href="/risorse/statistiche-qr-code">statistiques</Link>, vous voyez aussi combien de
        personnes le scannent, quand et avec quel appareil.
      </p>

      <h2>Où l’utiliser : quelques idées concrètes</h2>
      <ul>
        <li><strong>Emballages et étiquettes :</strong> comment utiliser le produit, en 30 secondes.</li>
        <li><strong>Notices et modes d’emploi :</strong> le montage montré au lieu d’être décrit.</li>
        <li><strong>Immobilier :</strong> la visite de la maison sur l’affiche en vitrine ou sur la porte.</li>
        <li><strong>Événements et mariages :</strong> un message, la bande-annonce ou la vidéo souvenir.</li>
        <li><strong>Magasins et salons :</strong> la démonstration d’un produit à côté du rayon ou sur le stand.</li>
        <li><strong>CV et portfolios :</strong> une courte présentation vidéo imprimée sur la feuille.</li>
      </ul>

      <h2>Préparer la vidéo pour qu’elle s’affiche bien sur téléphone</h2>
      <ul>
        <li>
          <strong>Courte :</strong> qui scanne un code dans la rue ou en magasin regarde quelques secondes.
          Mettez l’information importante au début.
        </li>
        <li>
          <strong>Légère :</strong> si vous utilisez un fichier MP4, 720p et une compression normale
          suffisent (le H.264 fonctionne partout). Un fichier énorme se charge lentement en données mobiles.
        </li>
        <li>
          <strong>Compréhensible sans le son :</strong> beaucoup la regardent volume coupé. Ajoutez des
          sous-titres ou du texte à l’écran.
        </li>
        <li>
          <strong>Verticale ou carrée</strong> si elle ne sera regardée que sur téléphone : elle occupe tout
          l’écran.
        </li>
      </ul>

      <h2>Les erreurs les plus fréquentes</h2>
      <ul>
        <li>Vidéo YouTube réglée sur « privée » : ceux qui scannent le code ne la voient pas. Choisissez « publique » ou « non répertoriée ».</li>
        <li>Un code qui mène directement à un fichier à télécharger au lieu d’une page qui le lit.</li>
        <li>Aucun texte à côté du code : ajoutez « Regardez la vidéo » ou « Scannez pour voir le montage ».</li>
        <li>Un code trop petit ou peu contrasté. Pour les bonnes dimensions, voyez le guide pour <Link href="/risorse/stampare-qr-code">imprimer un QR code</Link>.</li>
        <li>Ne pas l’avoir testé en dehors du Wi-Fi de la maison.</li>
      </ul>
    </>
  );
}
