import Link from '@/components/i18n/Link';

export function CorpoFr() {
  return (
    <>
      <p>
        Vous avez imprimé un QR code sur un flyer, une vitrine ou un menu : combien de personnes l’ont
        utilisé ? L’affiche du centre-ville marche-t-elle mieux que celle de la gare ? La réponse existe, à
        une condition : le code doit être <strong>dynamique</strong>. Ce guide explique comment fonctionne la
        mesure, ce que vous pouvez voir et comment utiliser les chiffres pour décider.
      </p>

      <h2>Pourquoi il faut un QR code dynamique</h2>
      <p>
        Un QR code statique mène directement à la destination : personne ne peut compter qui le scanne. Un QR
        code dynamique, lui, passe par une adresse courte du service qui le gère : chaque scan est enregistré,
        puis la personne arrive sur votre page en une fraction de seconde. Si votre code est déjà statique, le
        seul moyen de le mesurer est de le remplacer par un dynamique. Plus de détails dans le guide{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR code statique ou dynamique</Link>.
      </p>

      <h2>Ce que vous pouvez voir</h2>
      <p>Dans la section Statistiques de DenQr, pour tous les codes ou pour un seul :</p>
      <ul>
        <li><strong>Scans totaux et uniques :</strong> combien de fois le code a été scanné et par combien de personnes différentes, à peu près.</li>
        <li><strong>Évolution dans le temps :</strong> jour par jour, pour voir l’effet d’un événement, d’une campagne ou d’une nouvelle impression.</li>
        <li><strong>Provenance :</strong> principaux pays et villes, estimés de façon approximative.</li>
        <li><strong>Appareils et systèmes :</strong> téléphone ou tablette, iPhone ou Android.</li>
        <li><strong>Export CSV :</strong> pour analyser les données dans un tableur ou les partager.</li>
      </ul>
      <p>
        Les statistiques sont anonymes : l’adresse IP complète de la personne qui scanne n’est pas conservée,
        et vous ne savez pas <em>qui</em> a scanné, seulement combien de fois, quand et à peu près d’où.
      </p>

      <h2>Comment comparer deux emplacements</h2>
      <p>
        L’astuce est simple : <strong>un code différent pour chaque emplacement</strong>. Si vous mettez le
        même QR code sur le flyer et en vitrine, vous ne voyez que le total. Si vous en créez deux, « Flyer
        octobre » et « Vitrine rue principale », menant à la même page, vous découvrez lequel marche le mieux.
        Même chose pour deux versions d’un flyer ou des tables dans des salles différentes.
      </p>

      <h2>Comment lire les chiffres</h2>
      <ul>
        <li><strong>Pics :</strong> un jour avec bien plus de scans que d’habitude a souvent une cause précise (un événement, une publication, une distribution). Trouvez-la et recommencez.</li>
        <li><strong>Heures et jours :</strong> sur un menu, ils disent quand l’établissement est le plus fréquenté ; sur une affiche, quand les gens passent vraiment.</li>
        <li><strong>Chute soudaine :</strong> le support a été abîmé, couvert ou déplacé. Mieux vaut aller vérifier sur place.</li>
        <li><strong>Petits nombres :</strong> avec quelques dizaines de scans, ne tirez pas de conclusions ; attendez que les données augmentent.</li>
      </ul>

      <h2>Un pas de plus : les visites sur votre site</h2>
      <p>
        Les scans disent combien de personnes ont scanné le code ; ce qu’elles font ensuite sur votre site, vous
        le voyez dans votre outil d’analyse (par exemple Google Analytics). Pour distinguer les visiteurs venus
        du QR code, ajoutez des paramètres UTM à l’adresse de destination, comme{' '}
        <code>?utm_source=qr&amp;utm_medium=flyer</code>. Avec un code dynamique, vous pouvez les changer à
        chaque campagne, sans réimprimer.
      </p>

      <h2>Combien de temps les données sont conservées</h2>
      <p>
        Cela dépend de l’offre : 30 jours en Free, 90 en Starter, un an en Pro. Si vous voulez comparer des
        saisons ou des années, exportez le CSV régulièrement ou choisissez l’offre avec l’historique le plus
        long. Les détails sont sur la page <Link href="/prezzi">Tarifs</Link>.
      </p>
      <p>
        Vous pouvez commencer avec un <Link href="/genera/sito-web">QR code dynamique pour votre site</Link>{' '}
        et voir les premiers scans le jour même.
      </p>
    </>
  );
}
