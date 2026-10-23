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

      <h2>5. Abonnements, paiements et renouvellements</h2>
      <ul>
        <li>Les abonnements payants se renouvellent automatiquement à l’échéance de la période choisie, sauf résiliation avant le renouvellement.</li>
        <li>Les paiements sont gérés par Stripe ; nous ne conservons pas vos données de carte.</li>
        <li>Vous pouvez changer d’abonnement ou résilier à tout moment depuis la section Facturation : la résiliation prend effet à la fin de la période déjà payée.</li>
        <li>Sauf disposition légale contraire, les montants déjà payés ne sont pas remboursables.</li>
      </ul>

      <h2>6. QR Codes dynamiques et continuité</h2>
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

      <h2>7. Disponibilité et limitation de responsabilité</h2>
      <p>
        Nous faisons de notre mieux pour que le service reste toujours disponible, mais nous ne
        pouvons garantir l’absence d’interruptions. Dans les limites permises par la loi, nous ne
        répondons pas des dommages indirects, de la perte de profit ou de la perte de données
        résultant de l’utilisation ou de l’impossibilité d’utiliser le service. En tout état de
        cause, notre responsabilité totale n’excède pas ce que vous avez payé à DenQr au cours des
        12 derniers mois.
      </p>

      <h2>8. Modifications du service et des conditions</h2>
      <p>
        Nous pouvons modifier le service et ces conditions. Les modifications importantes vous
        seront communiquées par e-mail au moins 15 jours à l’avance ; en continuant à utiliser le
        service après cette date, vous les acceptez.
      </p>

      <h2>9. Droit applicable et juridiction</h2>
      <p>
        Ces conditions sont régies par le droit italien. Pour les consommateurs, la juridiction de
        leur lieu de résidence reste applicable ; dans les autres cas, les tribunaux de Milan sont
        compétents.
      </p>

      <h2>10. Contact</h2>
      <p>
        Pour toute question sur ces conditions :{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Pour les données personnelles,
        consultez la <Link href="/privacy">Politique de confidentialité</Link>.
      </p>
    </>
  );
}
