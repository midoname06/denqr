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
      <h2>Imprimer un QR code en 3 étapes</h2>
      <ol>
        <li>
          <strong>Créez le code</strong> avec le <Link href="/genera">générateur de QR codes</Link> : choisissez le
          type (site, menu, Wi-Fi, carte de visite…), saisissez le contenu et personnalisez couleurs et logo.
        </li>
        <li>
          <strong>Téléchargez-le pour l’impression</strong> : en <strong>SVG</strong>, gratuit et net à toutes les
          tailles, ou en <strong>PDF</strong> déjà mis en page sur une feuille A4 prête pour l’imprimante (avec les
          forfaits payants). Pour une petite impression, un grand PNG suffit aussi.
        </li>
        <li>
          <strong>Imprimez un test</strong> à la taille réelle et scannez-le avec deux téléphones avant d’imprimer
          tous les exemplaires.
        </li>
      </ol>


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
      <p>
        Un <strong>QR code vectoriel</strong> n’est pas fait de pixels mais de formes : vous pouvez l’agrandir d’une
        étiquette à un panneau et les bords restent parfaits. C’est pour cela que les imprimeurs le demandent. Sur
        DenQr, le SVG se télécharge gratuitement, codes statiques compris ; le PDF prêt à imprimer arrive avec le
        forfait Starter et l’EPS avec Pro. À 300 dpi, la résolution d’impression standard, un PNG de 1024 pixels
        mesure environ 8,7 cm et un de 2048 pixels environ 17 cm : au-delà, les bords deviennent flous.
      </p>

      <h2>5. Matériaux et finitions</h2>
      <ul>
        <li>Papier ou plastification <strong>mats</strong> : les reflets du papier brillant sont la première cause d’échec de lecture.</li>
        <li>Évitez dorures, marquage à chaud, gaufrage et vernis juste sur le code.</li>
        <li>Sur des surfaces courbes (bouteilles, tasses), gardez-le petit par rapport à la courbure, sinon il se déforme.</li>
        <li>En extérieur, utilisez des matériaux résistants au soleil : un code décoloré perd son contraste.</li>
      </ul>
      <h2>Imprimer un QR code sur des autocollants et des étiquettes</h2>
      <p>
        Les autocollants sont l’un des moyens les plus pratiques de mettre un QR code dans le monde réel : en
        vitrine, à la caisse, sur un produit ou sur une machine. Quelques conseils spécifiques :
      </p>
      <ul>
        <li><strong>Taille :</strong> le code doit mesurer au moins 2 × 2 cm, sans compter la marge blanche. Sur un autocollant rond, le carré du code doit tenir entièrement dans le cercle.</li>
        <li><strong>Matière :</strong> vinyle mat ou papier adhésif mat ; le vinyle brillant reflète la lumière et gêne la lecture.</li>
        <li><strong>Sur une vitre :</strong> si l’autocollant va sur une vitrine, imprimez-le avec un fond blanc opaque : un code sur film transparent ne se lit pas avec l’intérieur sombre derrière.</li>
        <li><strong>Planches d’étiquettes :</strong> téléchargez le code en SVG ou PDF et placez-le dans le modèle de votre planche pour en imprimer plusieurs à la fois.</li>
        <li><strong>En extérieur :</strong> utilisez un vinyle laminé résistant aux UV pour que le code ne perde pas son contraste au soleil.</li>
      </ul>
      <p>
        Si les autocollants restent longtemps en place, utilisez un{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR code dynamique</Link> : si le site ou l’offre change,
        vous mettez à jour la destination sans décoller ni réimprimer quoi que ce soit.
      </p>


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
