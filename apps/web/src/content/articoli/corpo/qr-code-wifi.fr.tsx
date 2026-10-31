import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Un QR code Wi-Fi permet à vos invités de rejoindre votre réseau en le scannant avec leur téléphone :
        plus de mot de passe à dicter, à lire sur un bout de papier ou à saisir avec une lettre de travers.
        C’est utile dans un bar, une chambre d’hôtes, un bureau, une boutique, ou à la maison quand des amis
        passent.
      </p>
      <p>
        Ce guide explique comment le créer, comment choisir les bons réglages, quoi écrire sur l’affichette à
        imprimer et comment éviter les problèmes les plus fréquents.
      </p>

      <h2>Ce qu’il vous faut</h2>
      <ul>
        <li>Le <strong>nom exact du réseau</strong> (SSID), majuscules et minuscules comprises.</li>
        <li>Le <strong>mot de passe</strong>, écrit exactement comme vous le taperiez sur un téléphone.</li>
        <li>Le type de protection : presque toujours <strong>WPA</strong> (qui couvre WPA2 et WPA3). Vous le trouvez dans les réglages de la box.</li>
        <li>Si le réseau est <strong>masqué</strong> (il n’apparaît pas dans la liste des réseaux disponibles).</li>
      </ul>

      <h2>Créer le QR code Wi-Fi, étape par étape</h2>
      <ol>
        <li>
          Ouvrez le <Link href="/genera/wifi">générateur de QR code Wi-Fi</Link>.
        </li>
        <li>
          Saisissez le <strong>nom du réseau</strong> et le <strong>mot de passe</strong>. Vérifiez chaque
          caractère : une erreur ici, et le code ne connecte personne.
        </li>
        <li>
          Choisissez la <strong>protection</strong> (WPA pour presque tous les réseaux ; « aucune » seulement
          si le réseau est ouvert) et, si besoin, cochez l’option du réseau masqué.
        </li>
        <li>
          Personnalisez les couleurs ou ajoutez votre logo si vous voulez, en gardant le code foncé sur fond
          clair : avec un faible contraste, les téléphones ont du mal à le lire.
        </li>
        <li>
          Téléchargez le fichier. Pour l’impression, choisissez le SVG ou un PNG haute résolution.
        </li>
        <li>
          <strong>Testez-le</strong> avant d’imprimer : scannez-le avec un iPhone et avec un téléphone Android
          et vérifiez qu’il connecte vraiment.
        </li>
      </ol>

      <h2>Comment les invités l’utilisent</h2>
      <p>
        L’invité ouvre l’<strong>appareil photo</strong> et le pointe vers le code : un message « Rejoindre le
        réseau… » apparaît et, d’un geste, il est connecté. Sur iPhone, cela fonctionne avec l’appareil photo
        intégré ; sur la plupart des Android récents aussi. Aucune application n’est nécessaire. Sur un
        ordinateur, cela ne fonctionne pas : il faut y saisir le mot de passe.
      </p>

      <h2>L’affichette à imprimer</h2>
      <p>
        Le code seul ne suffit pas : une bonne affichette dit quoi faire et prévoit une solution pour qui ne
        peut pas scanner. Une version qui fonctionne, à adapter à votre lieu :
      </p>
      <ul>
        <li><strong>Titre :</strong> « Wi-Fi invités ».</li>
        <li><strong>Consigne :</strong> « Ouvrez l’appareil photo et scannez le code pour vous connecter ».</li>
        <li><strong>Solution de secours, en petit :</strong> « Réseau : NomDuRéseau · Mot de passe : … ».</li>
        <li><strong>Le code</strong>, grand, au centre, avec une marge blanche tout autour.</li>
      </ul>
      <p>
        Taille et position : au moins 4 × 4 cm sur les tables, plus grand (8 cm ou plus) sur une affiche ou
        un panneau suspendu. Placez-le là où les gens s’arrêtent : à l’accueil, au comptoir, sur la table, sur
        la table de chevet d’une chambre. Plastifiez la feuille en finition mate, car les reflets du papier
        brillant gênent la lecture.
      </p>

      <h2>Sécurité : deux choses à savoir</h2>
      <ul>
        <li>
          <strong>Le mot de passe est dans le code.</strong> L’invité ne le voit pas et ne le tape pas, mais
          quiconque décode le QR code peut le lire. Mieux vaut donc créer un <strong>réseau invités</strong>{' '}
          séparé de votre réseau principal : presque toutes les box le proposent.
        </li>
        <li>
          <strong>Si vous changez le mot de passe, le code imprimé ne fonctionne plus.</strong> Le QR code Wi-Fi
          est par nature <Link href="/risorse/qr-code-statico-o-dinamico">statique</Link> : tout ce qu’il lui
          faut est écrit dans le motif. Après un changement de mot de passe, il faut en créer un nouveau et
          remplacer les affichettes. Pensez-y avant d’en imprimer cent.
        </li>
      </ul>

      <h2>Les erreurs les plus courantes</h2>
      <ul>
        <li>Nom du réseau écrit différemment du vrai (majuscules et minuscules, espaces à la fin, « l » et « I »).</li>
        <li>Mauvaise protection : si le réseau est en WPA et que vous choisissez « aucune », le téléphone ne se connecte pas.</li>
        <li>Un réseau masqué sans avoir coché l’option correspondante.</li>
        <li>Un code trop petit, peu contrasté ou couvert de reflets.</li>
        <li>Ne pas l’avoir testé avec un autre téléphone que le vôtre.</li>
      </ul>

      <h2>Et si vous voulez aussi le menu ?</h2>
      <p>
        Dans les bars et les restaurants, le Wi-Fi et le menu se retrouvent souvent sur la même table.
        Contrairement à celui du Wi-Fi, le QR code du menu est dynamique : vous pouvez changer plats et prix
        sans réimprimer. Pour savoir comment faire, lisez le guide{' '}
        <Link href="/risorse/menu-qr-code-ristorante">Comment créer un menu QR code pour votre restaurant</Link>.
      </p>
    </>
  );
}
