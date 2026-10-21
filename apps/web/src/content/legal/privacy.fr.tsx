import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Politique de confidentialité, version française (même contenu que l’italienne). */
export function PrivacyFr() {
  return (
    <>
      <p>
        Cette notice décrit comment <strong>DenQr</strong> (« nous ») collecte et traite les
        données personnelles des personnes qui visitent <a href="https://denqr.com">denqr.com</a>,
        créent un compte ou scannent un QR Code généré avec le service. Elle est fournie au titre
        du règlement (UE) 2016/679 (« RGPD »).
      </p>

      <h2>1. Responsable du traitement</h2>
      <p>
        Le responsable est DenQr. Pour toute demande concernant vos données, vous pouvez écrire à{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> ou à{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
      </p>

      <h2>2. Quelles données nous collectons</h2>
      <h3>Si vous créez un compte</h3>
      <ul>
        <li>Nom, adresse e-mail et mot de passe (conservé uniquement sous forme chiffrée, jamais en clair).</li>
        <li>
          Si vous vous connectez avec Google : nom, e-mail, photo de profil et un identifiant
          technique fourni par Google. Nous ne recevons pas votre mot de passe Google et ne pouvons
          pas accéder à vos données Google au-delà de celles-ci.
        </li>
        <li>Adresse IP et type de navigateur au moment de la connexion, pour la sécurité du compte.</li>
        <li>Contenus que vous saisissez dans les QR Codes (liens, textes, fichiers importés, coordonnées d’une vCard).</li>
        <li>Données de facturation, si vous souscrivez à un abonnement payant.</li>
      </ul>
      <h3>Si vous scannez un QR Code dynamique</h3>
      <ul>
        <li>
          Date et heure du scan, pays et ville approximatifs (déduits de l’IP), type d’appareil,
          système d’exploitation et navigateur. L’adresse IP complète{' '}
          <strong>n’est pas conservée</strong>. La géolocalisation approximative utilise la base{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licence CC BY 4.0), consultée en local : l’IP n’est pas envoyée à DB-IP.
        </li>
      </ul>
      <h3>Si vous nous écrivez ou vous abonnez à la newsletter</h3>
      <ul>
        <li>Nom, e-mail, téléphone (si vous l’indiquez) et contenu du message.</li>
        <li>Pour la newsletter : adresse e-mail, date d’inscription et IP comme preuve du consentement.</li>
      </ul>

      <h2>3. Pourquoi nous les traitons</h2>
      <ul>
        <li>
          <strong>Pour fournir le service</strong> (base juridique : exécution du contrat) : créer
          et gérer votre compte, générer et faire fonctionner les QR Codes, vous montrer les
          statistiques.
        </li>
        <li>
          <strong>Pour la sécurité</strong> (intérêt légitime) : prévenir les abus, les accès non
          autorisés et les fraudes.
        </li>
        <li>
          <strong>Pour les communications de service</strong> (exécution du contrat) :
          confirmation de l’e-mail, réinitialisation du mot de passe, alertes sur le compte.
        </li>
        <li>
          <strong>Pour la newsletter</strong> (consentement) : uniquement si vous vous abonnez, et
          vous pouvez vous désabonner à tout moment depuis le lien présent dans chaque e-mail.
        </li>
        <li>
          <strong>Pour les obligations légales</strong> : conservation des documents fiscaux.
        </li>
      </ul>

      <h2>4. Qui traite les données pour notre compte</h2>
      <p>
        Nous faisons appel à des prestataires agissant comme sous-traitants, tous liés par contrat
        et conformes au RGPD :
      </p>
      <ul>
        <li><strong>Railway</strong> — hébergement de l’application et de la base de données.</li>
        <li><strong>Cloudflare</strong> — réseau de distribution, protection du site, stockage des fichiers importés et redirection du courrier.</li>
        <li><strong>Resend</strong> — envoi des e-mails de service et de la newsletter.</li>
        <li><strong>Google</strong> — uniquement si vous choisissez de vous connecter avec votre compte Google.</li>
        <li><strong>Stripe</strong> — gestion des paiements ; les données de carte sont traitées exclusivement par Stripe et ne transitent jamais par nos serveurs.</li>
      </ul>
      <p>
        Certains de ces prestataires peuvent traiter des données en dehors de l’Union européenne,
        sur la base des clauses contractuelles types approuvées par la Commission européenne.
      </p>

      <h2>5. Combien de temps nous les conservons</h2>
      <ul>
        <li>Données du compte : tant que le compte existe, puis supprimées dans les 30 jours suivant sa suppression.</li>
        <li>Statistiques de scan : tant que le QR Code concerné existe.</li>
        <li>Messages du formulaire de contact : 24 mois.</li>
        <li>Inscription à la newsletter : jusqu’au désabonnement.</li>
        <li>Documents fiscaux : 10 ans, comme l’exige la loi.</li>
      </ul>

      <h2>6. Vos droits</h2>
      <p>
        Vous pouvez à tout moment demander l’accès à vos données, leur rectification ou leur
        effacement, la limitation du traitement, la portabilité, ou vous opposer au traitement
        fondé sur l’intérêt légitime. Vous pouvez retirer votre consentement à la newsletter sans
        remettre en cause les traitements déjà effectués. Écrivez à{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> : nous répondons sous 30 jours.
      </p>
      <p>
        Vous avez aussi le droit d’introduire une réclamation auprès d’une autorité de protection
        des données, par exemple la CNIL ou le Garante italien (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>
        ).
      </p>

      <h2 id="cookie">7. Cookies et services tiers</h2>
      <p>
        <strong>Cookies techniques (toujours actifs).</strong> Le cookie de session{' '}
        <code>qrv_session</code>, qui vous garde connecté (expire après 8 heures ou à la
        déconnexion), et le cookie temporaire <code>qrv_oauth_state</code> (10 minutes), qui
        protège la connexion avec Google. Nous enregistrons aussi dans votre navigateur quelques
        préférences locales (choix sur les cookies, filtres, dernière page visitée) qui ne
        quittent jamais votre appareil.
      </p>
      <p>
        <strong>Statistiques (uniquement avec votre consentement).</strong> Si vous activez la
        catégorie « Statistiques », nous utilisons Google Analytics (Google Ireland Ltd.) pour
        comprendre quelles pages sont consultées et d’où viennent les visiteurs, de façon agrégée.
        Nous désactivons les signaux de publicité personnalisée et Google n’associe pas les
        données à un profil publicitaire vous concernant ; l’adresse IP n’est pas enregistrée par
        Analytics 4. Sans consentement, l’outil n’est pas chargé. Vous pouvez modifier votre choix
        depuis <PreferenzeCookieLink>Préférences cookies</PreferenzeCookieLink> en bas de page.
      </p>
      <p>
        <strong>Marketing (uniquement avec votre consentement).</strong> Si vous activez la
        catégorie « Marketing », nous chargeons la balise Google Ads (Google Ireland Ltd.) pour
        mesurer quelles annonces apportent de nouvelles inscriptions et achats d’un abonnement, et
        pour vous montrer nos annonces sur Google. Google peut enregistrer des cookies
        publicitaires (par exemple <code>_gcl_au</code>) et recevoir votre adresse IP et les
        données du navigateur ; pour l’achat, nous envoyons uniquement le montant, jamais les
        données de carte. Sans consentement, la balise n’est pas chargée. Vous pouvez modifier
        votre choix à tout moment depuis{' '}
        <PreferenzeCookieLink>Préférences cookies</PreferenzeCookieLink> en bas de page.
        Information de Google :{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Services tiers chargés uniquement lorsque vous les utilisez.</strong> Google Maps
        dans le générateur de QR Localisation et dans le geofencing (l’adresse recherchée et l’IP
        sont envoyées à Google) ; Stripe sur la page de paiement (les données de carte sont saisies
        directement chez Stripe, nous ne les voyons pas) ; Unsplash pour les photos libres du menu
        numérique (miniatures chargées depuis leur CDN). La police de caractères du site est servie
        par nos serveurs, pas par Google Fonts.
      </p>

      <h2>8. Modifications</h2>
      <p>
        Nous pouvons mettre à jour cette notice. La date en haut indique la dernière révision ; en
        cas de modifications importantes, nous vous préviendrons par e-mail ou par un avis dans le
        service.
      </p>
    </>
  );
}
