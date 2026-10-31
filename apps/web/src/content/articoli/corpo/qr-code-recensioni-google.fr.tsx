import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Les clients satisfaits laissent rarement un avis d’eux-mêmes : non pas qu’ils ne veuillent pas, mais
        chercher votre fiche sur Google, la trouver et ouvrir le formulaire demande trop d’étapes. Un QR code
        qui ouvre directement la fenêtre « Écrire un avis » supprime presque tout l’effort : on scanne, on
        choisit les étoiles, on écrit deux lignes, c’est fait.
      </p>

      <h2>1. Récupérez le lien d’avis sur Google</h2>
      <ol>
        <li>Connectez-vous à votre <strong>fiche d’établissement Google</strong> (celle qui apparaît dans Google Maps et dans la recherche).</li>
        <li>Cherchez le bouton <strong>« Demander des avis »</strong> (ou « Obtenir plus d’avis »).</li>
        <li>Copiez le lien proposé par Google : c’est une adresse courte qui ouvre directement le formulaire d’avis.</li>
      </ol>
      <p>
        Avant de continuer, ouvrez le lien sur votre téléphone et vérifiez qu’il ouvre la bonne fiche, avec
        le nom de votre établissement.
      </p>

      <h2>2. Créez le QR code</h2>
      <ol>
        <li>
          Ouvrez le <Link href="/genera/recensioni">générateur de QR code pour avis Google</Link> et collez le
          lien.
        </li>
        <li>Personnalisez couleurs et logo si vous voulez, en gardant un bon contraste.</li>
        <li>Ajoutez un cadre avec un appel à l’action, par exemple « Vous avez aimé ? Laissez-nous un avis ».</li>
        <li>Téléchargez le fichier en SVG ou PDF pour l’impression et testez-le avec votre téléphone.</li>
      </ol>
      <p>
        Un QR code dynamique vaut la peine : si un jour vous changez de fiche ou voulez renvoyer vers une autre
        page, vous changez la destination sans réimprimer, et en attendant vous voyez combien de fois il est
        scanné.
      </p>

      <h2>3. Où le placer</h2>
      <ul>
        <li><strong>Au bon moment :</strong> quand le client vient d’être satisfait. À table après le repas, à la caisse, à la livraison.</li>
        <li><strong>Sur le ticket de caisse</strong>, et sur la carte de remerciement glissée dans les colis.</li>
        <li><strong>Au comptoir ou à l’accueil</strong>, sur un chevalet bien visible.</li>
        <li><strong>Dans les e-mails</strong> de confirmation de commande ou de remerciement, comme image cliquable.</li>
      </ul>
      <p>
        Les règles d’impression habituelles s’appliquent : au moins 3-4 cm sur un chevalet, foncé sur clair,
        finition mate. Vous les trouverez toutes dans le guide{' '}
        <Link href="/risorse/stampare-qr-code">Comment imprimer un QR code qui se scanne toujours</Link>.
      </p>

      <h2>4. Comment demander (sans enfreindre les règles de Google)</h2>
      <p>
        Google a des règles précises sur les avis, et les enfreindre peut entraîner la suppression d’avis ou
        des restrictions sur votre fiche. En pratique :
      </p>
      <ul>
        <li><strong>N’offrez pas de récompense</strong> en échange d’un avis : ni réduction, ni cadeau, ni tirage au sort.</li>
        <li><strong>Demandez à tout le monde</strong>, pas seulement aux clients que vous pensez satisfaits.</li>
        <li><strong>N’écrivez pas d’avis</strong> à la place des clients et ne les faites pas écrire par vos employés ou vos amis.</li>
        <li>Demandez simplement et sincèrement : « Si vous avez aimé, un avis nous aide beaucoup ».</li>
      </ul>

      <h2>5. Ensuite : répondez aux avis</h2>
      <p>
        Répondre à chaque avis, y compris aux critiques, montre aux lecteurs que l’établissement est présent
        et attentif. Une réponse courte et polie à un avis négatif vaut souvent plus que dix avis positifs.
      </p>

      <h2>Les erreurs les plus courantes</h2>
      <ul>
        <li>Utiliser le lien de la fiche au lieu du lien pour écrire un avis : le client doit chercher le bouton.</li>
        <li>Placer le code là où personne ne s’arrête, ou trop petit pour être remarqué.</li>
        <li>Ne pas dire ce qui se passe quand on le scanne.</li>
        <li>Offrir une réduction en échange de l’avis.</li>
      </ul>
    </>
  );
}
