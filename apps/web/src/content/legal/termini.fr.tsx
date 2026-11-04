import Link from '@/components/i18n/Link';

/** Conditions d’utilisation, version française (même contenu que l’italienne). */
export function TerminiFr() {
  return (
    <>
      <p>
        Ces conditions régissent l’utilisation de <strong>DenQr</strong>, le service disponible sur{' '}
        <a href="https://denqr.com">denqr.com</a> pour créer, personnaliser et suivre des QR Codes.
        En créant un compte ou en utilisant le service, vous acceptez ce qui suit.
      </p>

      <h2>1. Le service</h2>
      <p>
        DenQr permet de générer des QR Codes <strong>statiques</strong> (le contenu est dans le
        code) et <strong>dynamiques</strong> (le code pointe vers une adresse courte gérée par
        nous, que vous pouvez modifier et dont vous pouvez voir les statistiques). Certaines
        fonctionnalités sont réservées aux abonnements payants, comme indiqué sur la page des tarifs.
      </p>

      <h2>2. Compte</h2>
      <ul>
        <li>Vous devez avoir au moins 16 ans et fournir des informations exactes.</li>
        <li>Vous êtes responsable de la confidentialité de vos identifiants et de tout ce qui se passe avec votre compte.</li>
        <li>Vous pouvez aussi vous connecter avec un compte Google : dans ce cas, les conditions de Google s’appliquent également.</li>
        <li>Vous pouvez supprimer votre compte à tout moment depuis les paramètres ou en nous écrivant.</li>
      </ul>

      <h2>3. Usage autorisé</h2>
      <p>Vous ne pouvez pas utiliser DenQr pour créer des QR Codes renvoyant vers des contenus :</p>
      <ul>
        <li>illégaux, diffamatoires, violents ou incitant à la haine ;</li>
        <li>de phishing, de logiciels malveillants, d’escroqueries ou usurpant l’identité d’autrui ;</li>
        <li>portant atteinte aux droits d’auteur, aux marques ou à la vie privée de tiers ;</li>
        <li>pornographiques ou, plus généralement, inadaptés à un public large sans avertissement approprié.</li>
      </ul>
      <p>
        Nous nous réservons le droit de suspendre ou de désactiver les QR Codes et les comptes qui
        enfreignent ces règles, avec ou sans préavis selon la gravité.
      </p>

      <h2>4. Contenus</h2>
      <p>
        Les contenus que vous insérez dans les QR Codes (liens, textes, fichiers) restent les
        vôtres. Vous nous accordez uniquement la licence technique nécessaire pour les conserver,
        les afficher et les servir à celui qui scanne le code. Vous êtes responsable de leur
        licéité.
      </p>

      <h2>5. Traitement des données pour le compte du client</h2>
      <p>
        Si vous utilisez DenQr pour collecter des données d’autres personnes (réponses DenQr Form,
        quiz, votes, idées IdeaLab, messages DenQr Lost, contacts d’une vCard, statistiques de
        scan), <strong>vous êtes le responsable du traitement</strong> de ces données et DenQr est
        votre <strong>sous-traitant</strong> au sens de l’art. 28 du RGPD. Cette section constitue
        l’accord de traitement des données entre vous et nous.
      </p>
      <ul>
        <li><strong>Objet et durée :</strong> conserver, afficher et vous transmettre les données collectées avec vos QR codes, pendant toute la durée de votre compte.</li>
        <li><strong>Données et personnes concernées :</strong> les données que les personnes saisissent dans vos pages (par exemple nom, email, téléphone, réponses, votes, messages) et les données techniques des scans, relatives aux visiteurs de vos pages.</li>
        <li><strong>Instructions :</strong> nous traitons les données uniquement pour fournir le service et selon vos instructions, qui sont les paramètres que vous choisissez dans le tableau de bord, sauf obligation légale.</li>
        <li><strong>Confidentialité et sécurité :</strong> les personnes ayant accès aux données sont tenues à la confidentialité ; nous appliquons les mesures de sécurité de l’art. 32 décrites dans la Politique de confidentialité.</li>
        <li><strong>Sous-traitants ultérieurs :</strong> vous nous autorisez à utiliser les prestataires indiqués dans la Politique de confidentialité (hébergement, stockage, envoi d’emails, intelligence artificielle). Nous vous préviendrons par email avant d’en ajouter un nouveau et vous pourrez vous y opposer pour des motifs légitimes, y compris en fermant votre compte.</li>
        <li><strong>Transferts :</strong> les données peuvent être traitées aux États-Unis, avec les garanties indiquées dans la Politique de confidentialité (clauses contractuelles types ou Data Privacy Framework).</li>
        <li><strong>Assistance :</strong> nous vous aidons à répondre aux demandes des personnes concernées (vous pouvez exporter et supprimer les données depuis le tableau de bord) et, si nécessaire, pour les analyses d’impact et les consultations de l’autorité.</li>
        <li><strong>Violations :</strong> nous vous prévenons dans les meilleurs délais si nous constatons une violation concernant vos données.</li>
        <li><strong>Fin du service :</strong> à la fermeture du compte, les données sont supprimées comme indiqué dans la Politique de confidentialité ; auparavant, vous pouvez les exporter depuis le tableau de bord.</li>
        <li><strong>Audits :</strong> sur demande, nous vous fournissons les informations nécessaires pour démontrer le respect de ces obligations.</li>
      </ul>
      <p>
        De votre côté, vous vous engagez à disposer d’une base juridique pour collecter les
        données, à informer les personnes qui remplissent vos pages (avec votre propre notice) et à
        ne pas collecter de catégories particulières de données (santé, opinions politiques,
        religion, etc.) ni de données de mineurs sans les garanties exigées par la loi.
      </p>


      <h2>6. Abonnements, paiements et renouvellements</h2>
      <ul>
        <li>Les abonnements payants se renouvellent automatiquement à l’échéance de la période choisie, sauf résiliation avant le renouvellement.</li>
        <li>Les paiements sont gérés par Stripe ; nous ne conservons pas vos données de carte.</li>
        <li>Vous pouvez changer d’abonnement ou résilier à tout moment depuis la section Facturation : la résiliation prend effet à la fin de la période déjà payée.</li>
        <li>Sauf disposition légale contraire, les montants déjà payés ne sont pas remboursables.</li>
      </ul>

      <h2>7. QR Codes dynamiques et continuité</h2>
      <p>
        Les QR Codes dynamiques fonctionnent tant que votre compte et l’abonnement qui les inclut
        sont actifs. Si un abonnement expire, les QR Codes dynamiques au-delà des limites de l’offre
        gratuite sont <strong>mis en pause</strong>, pas supprimés : ils redeviennent actifs à la
        réactivation de l’abonnement.
      </p>

      <p>
        Avec l’<strong>offre Free</strong>, chaque QR Code dynamique reste actif 6 mois ; nous vous
        prévenons par email une semaine avant son expiration. Ensuite, toute personne qui le scanne
        voit la page « QR expiré » : le QR reste dans votre tableau de bord et redevient actif en
        passant à Starter ou Pro. Un compte Free est <strong>supprimé définitivement</strong> 365
        jours après l’inscription, avec tous ses QR Codes, statistiques et fichiers, après un avis
        par email ; pour le garder, il suffit de passer à une offre payante avant cette date.
      </p>

      <h2>8. Disponibilité et limitation de responsabilité</h2>
      <p>
        Nous faisons de notre mieux pour que le service reste toujours disponible, mais nous ne
        pouvons garantir l’absence d’interruptions. Dans les limites permises par la loi, nous ne
        répondons pas des dommages indirects, de la perte de profit ou de la perte de données
        résultant de l’utilisation ou de l’impossibilité d’utiliser le service. En tout état de
        cause, notre responsabilité totale n’excède pas ce que vous avez payé à DenQr au cours des
        12 derniers mois.
      </p>

      <h2>9. Modifications du service et des conditions</h2>
      <p>
        Nous pouvons modifier le service et ces conditions. Les modifications importantes vous
        seront communiquées par e-mail au moins 15 jours à l’avance ; en continuant à utiliser le
        service après cette date, vous les acceptez.
      </p>

      <h2>10. Droit applicable et juridiction</h2>
      <p>
        Ces conditions sont régies par le droit italien. Pour les consommateurs, la juridiction de
        leur lieu de résidence reste applicable ; dans les autres cas, les tribunaux de Milan sont
        compétents.
      </p>

      <h2>11. Contact</h2>
      <p>
        Pour toute question sur ces conditions :{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Pour les données personnelles,
        consultez la <Link href="/privacy">Politique de confidentialité</Link>.
      </p>
    </>
  );
}
