import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Un QR code qui ne se scanne pas est pire que pas de QR code du tout : les gens essaient deux fois puis
        abandonnent. Le problème ne vient presque jamais du code lui-même, mais de l’impression : trop petit,
        peu contrasté, des reflets, une marge rognée à la coupe. Ce guide réunit les règles qui comptent avant
        d’envoyer cent exemplaires à l’imprimeur.
      </p>

      <h2>1. La bonne taille dépend de la distance</h2>
      <p>
        La règle pratique : le côté du QR code doit faire au moins <strong>un dixième de la distance</strong>{' '}
        à laquelle on le scanne. Quelques repères :
      </p>
      <ul>
        <li><strong>Carte de visite, étiquette, emballage :</strong> au moins 2 × 2 cm (scanné à 20 cm).</li>
        <li><strong>Table, flyer, menu :</strong> 3 à 4 cm (scanné à 30-40 cm).</li>
        <li><strong>Affiche A4 ou A3 en vitrine :</strong> 8 à 10 cm (scanné à 1 m).</li>
        <li><strong>Grande affiche ou panneau :</strong> 20 cm et plus (scanné à quelques mètres).</li>
      </ul>
      <p>
        Plus le contenu est long, plus le motif est dense et plus il lui faut de place. Un{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR code dynamique</Link> ne contient qu’une adresse
        courte : il reste simple et se scanne bien, même petit.
      </p>

      <h2>2. Le contraste : foncé sur clair</h2>
      <ul>
        <li>Code foncé sur fond clair. L’inverse (clair sur foncé) n’est pas lu par tous les téléphones.</li>
        <li>Si vous utilisez les couleurs de votre marque, prenez la teinte la plus foncée pour le code et une très claire pour le fond.</li>
        <li>Pas d’images, de photos ou de textures derrière le code.</li>
        <li>Attention aux dégradés : ils vont si tout le code reste foncé, pas si une partie devient trop claire.</li>
      </ul>

      <h2>3. La marge blanche autour</h2>
      <p>
        La norme demande un espace vide autour du code, la « zone de silence », d’au moins 4 modules (les
        petits carrés qui le composent). Ne laissez ni texte, ni trait, ni bordure toucher le code, et gardez
        aussi une marge vers le bord de coupe : les massicots se décalent de quelques millimètres.
      </p>

      <h2>4. Le format du fichier</h2>
      <ul>
        <li><strong>SVG ou PDF</strong> (vectoriels) pour l’impression professionnelle : ils restent nets à toutes les tailles.</li>
        <li><strong>PNG</strong> pour le web, les e-mails ou l’impression au bureau ; téléchargez-le en grand et ne l’agrandissez pas ensuite.</li>
        <li>N’utilisez pas une capture d’écran du code et ne le compressez pas en JPG : les bords deviennent flous.</li>
      </ul>

      <h2>5. Matériaux et finitions</h2>
      <ul>
        <li>Papier ou plastification <strong>mats</strong> : les reflets du papier brillant sont la première cause d’échec de lecture.</li>
        <li>Évitez dorures, marquage à chaud, gaufrage et vernis juste sur le code.</li>
        <li>Sur des surfaces courbes (bouteilles, tasses), gardez-le petit par rapport à la courbure, sinon il se déforme.</li>
        <li>En extérieur, utilisez des matériaux résistants au soleil : un code décoloré perd son contraste.</li>
      </ul>

      <h2>6. Une phrase qui dit quoi faire</h2>
      <p>
        À côté du code, écrivez ce qui se passe : « Scannez pour voir le menu », « Scannez pour enregistrer le
        contact », « Connectez-vous au Wi-Fi ». Beaucoup ne savent pas que l’appareil photo suffit, et une
        phrase claire augmente les scans. Un cadre avec appel à l’action, que vous pouvez ajouter depuis le
        générateur, joue le même rôle.
      </p>

      <h2>7. Testez avant le tirage</h2>
      <ol>
        <li>Imprimez un exemplaire à la taille réelle, sur le vrai support.</li>
        <li>Scannez-le avec au moins deux téléphones différents, un iPhone et un Android, un récent et un ancien.</li>
        <li>Essayez à la vraie distance et dans la lumière de l’endroit où il sera affiché, le soir compris.</li>
        <li>Vérifiez qu’il mène à la bonne page. Ensuite seulement, commandez les exemplaires.</li>
      </ol>

      <h2>En bref</h2>
      <ul>
        <li>Côté du code ≥ un dixième de la distance de lecture.</li>
        <li>Foncé sur clair, pas de fond chargé.</li>
        <li>Marge blanche autour, loin de la coupe.</li>
        <li>SVG ou PDF pour l’impression, finition mate.</li>
        <li>Une phrase d’appel à l’action et un test avant d’imprimer.</li>
      </ul>
      <p>
        Vous pouvez créer votre code avec le <Link href="/genera">générateur de QR code</Link> : à
        l’enregistrement, DenQr vérifie le design et refuse ceux qui rendraient le code illisible, par exemple
        avec un contraste trop faible.
      </p>
    </>
  );
}
