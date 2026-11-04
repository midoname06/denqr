import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Politique de confidentialité, version française (même contenu que la version italienne). */
export function PrivacyFr() {
  return (
    <>
      <p>
        Cette notice explique comment <strong>DenQr</strong> (« nous ») collecte et traite les
        données personnelles des personnes qui visitent <a href="https://denqr.com">denqr.com</a>,
        créent un compte, scannent un QR code généré avec le service ou remplissent une page liée à
        un QR code (formulaires, quiz, votes, idées, objets perdus). Elle est fournie conformément
        aux articles 13 et 14 du Règlement (UE) 2016/679 (« RGPD ») et au Code italien de la
        protection des données personnelles (décret législatif 196/2003).
      </p>

      <h2>1. Responsable du traitement</h2>
      <p>
        Le responsable du traitement est <strong>[COORDONNÉES DU RESPONSABLE : nom ou raison
        sociale, adresse, numéro de TVA ou code fiscal]</strong>, qui exploite le service DenQr. Pour
        toute demande concernant vos données, vous pouvez écrire à{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> ou à{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Nous n’avons pas désigné de
        délégué à la protection des données (DPO), car ce n’est pas obligatoire pour notre activité.
      </p>

      <h2>2. Quelles données nous collectons</h2>
      <h3>Si vous créez un compte</h3>
      <ul>
        <li>Nom, adresse email et mot de passe (conservé uniquement sous forme chiffrée, jamais en clair).</li>
        <li>
          Si vous vous connectez avec Google : nom, email, photo de profil et un identifiant
          technique fourni par Google. Nous ne recevons pas votre mot de passe Google et ne pouvons
          pas accéder à vos données Google au-delà de celles-ci.
        </li>
        <li>
          Adresse IP et type de navigateur lors de la connexion et des tentatives de connexion, pour
          la sécurité du compte ; l’IP figure aussi dans le journal d’activité de votre espace de
          travail.
        </li>
        <li>Contenus que vous insérez dans les QR codes (liens, textes, fichiers importés, contacts d’une vCard).</li>
        <li>Email des personnes que vous invitez dans votre espace de travail.</li>
        <li>Données de facturation, si vous souscrivez un forfait payant.</li>
      </ul>
      <h3>Si vous scannez un QR code dynamique</h3>
      <ul>
        <li>
          Date et heure du scan, pays et ville approximatifs (déduits de l’IP), type d’appareil,
          système d’exploitation, navigateur, langue et site de provenance. L’adresse IP complète{' '}
          <strong>n’est pas conservée</strong> : pour compter les visiteurs uniques, nous n’en
          gardons qu’une empreinte chiffrée (un hachage avec une clé secrète qui change chaque jour),
          qui ne permet pas de retrouver l’IP. La géolocalisation approximative utilise la base de
          données{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licence CC BY 4.0), consultée localement : l’IP n’est pas envoyée à DB-IP.
        </li>
      </ul>
      <h3>Si vous remplissez une page liée à un QR code</h3>
      <p>
        Nos clients peuvent créer avec DenQr des formulaires (DenQr Form), des quiz, des votes, des
        espaces pour recueillir des idées (IdeaLab), des pages à plusieurs liens (DenQr Page) et des
        QR codes pour objets perdus (DenQr Lost). Si vous les utilisez, nous traitons les données que
        vous saisissez (par exemple réponses, nom, email, téléphone, vote, idée ou message), ainsi
        qu’une empreinte chiffrée de l’IP et un cookie technique qui servent à éviter les votes ou
        envois en double. Pour ces données, le responsable du traitement est le client qui a créé
        la page : nous les traitons pour son compte, en tant que sous-traitant (art. 28 RGPD), et
        uniquement pour faire fonctionner le service. Pour exercer vos droits, adressez-vous à qui
        vous a proposé le QR code ; si vous ne savez pas de qui il s’agit, écrivez-nous et nous vous
        aiderons. Avec DenQr Lost, nous transmettons votre message, avec les coordonnées que vous
        choisissez de laisser, au propriétaire de l’objet, sans vous montrer les siennes.
      </p>
      <h3>Si vous nous écrivez ou vous abonnez à la newsletter</h3>
      <ul>
        <li>Nom, email, téléphone (si vous l’indiquez) et contenu du message.</li>
        <li>Pour la newsletter : adresse email, date d’inscription et IP comme preuve du consentement.</li>
      </ul>
      <h3>Quelles données sont obligatoires</h3>
      <p>
        Le nom, l’email et le mot de passe (ou la connexion avec Google) sont nécessaires pour créer
        le compte : sans eux, nous ne pouvons pas vous fournir le service. Les données de
        facturation ne servent que pour les forfaits payants. Tout le reste (téléphone, inscription
        à la newsletter, cookies statistiques et marketing) est facultatif et le service fonctionne
        sans.
      </p>

      <h2>3. Pourquoi nous les traitons</h2>
      <ul>
        <li>
          <strong>Pour fournir le service</strong> (base juridique : exécution du contrat, art.
          6.1.b RGPD) : créer et gérer votre compte, générer et faire fonctionner les QR codes et les
          pages liées, vous montrer les statistiques.
        </li>
        <li>
          <strong>Pour la sécurité</strong> (intérêt légitime, art. 6.1.f) : prévenir les abus, les
          accès non autorisés et la fraude.
        </li>
        <li>
          <strong>Pour les communications de service</strong> (exécution du contrat) : confirmation
          de l’email, réinitialisation du mot de passe, avis sur le compte, les forfaits et les
          échéances.
        </li>
        <li>
          <strong>Pour la newsletter et les conseils par email</strong> (consentement, art. 6.1.a) :
          uniquement si vous cochez la case à l’inscription ou activez « Nouveautés » dans les
          paramètres. Vous pouvez retirer votre consentement à tout moment depuis les paramètres ou
          via le lien présent dans chaque email.
        </li>
        <li>
          <strong>Pour les statistiques du site et la mesure des annonces</strong> (consentement) :
          uniquement si vous l’acceptez dans le bandeau des cookies (voir le point 8).
        </li>
        <li>
          <strong>Pour les obligations légales</strong> (art. 6.1.c) : conservation des documents
          fiscaux et réponse aux demandes des autorités.
        </li>
      </ul>
      <p>
        Nous ne prenons pas de décisions fondées exclusivement sur un traitement automatisé
        produisant des effets juridiques à votre égard, et nous ne faisons pas de profilage à des
        fins publicitaires.
      </p>

      <h2>4. Qui traite les données pour notre compte</h2>
      <p>
        Nous faisons appel à des prestataires qui agissent en tant que sous-traitants, liés par un
        accord de traitement des données :
      </p>
      <ul>
        <li><strong>Railway</strong> (États-Unis) — hébergement de l’application et de la base de données.</li>
        <li><strong>Cloudflare</strong> (États-Unis) — réseau de diffusion, protection du site, stockage des fichiers importés et des sauvegardes, transfert du courrier.</li>
        <li><strong>Resend</strong> (États-Unis) — envoi des emails de service et, uniquement avec votre consentement, de la newsletter.</li>
        <li><strong>Stripe</strong> (Irlande/États-Unis) — gestion des paiements ; les données de carte sont traitées exclusivement par Stripe et ne passent jamais par nos serveurs.</li>
        <li><strong>Anthropic</strong> (États-Unis) — intelligence artificielle pour lire un menu photographié, traduire un menu et proposer les questions d’un formulaire ; il ne reçoit que le fichier ou le texte que vous envoyez pour cette fonction, qui n’est pas utilisé pour entraîner ses modèles.</li>
        <li><strong>Google</strong> (Irlande/États-Unis) — uniquement si vous vous connectez avec Google, utilisez la carte Google dans le QR Localisation ou acceptez les cookies statistiques ou marketing.</li>
      </ul>
      <p>
        La base de données et l’application se trouvent aux <strong>États-Unis</strong> : vos
        données sont donc transférées hors de l’Espace économique européen. Le transfert se fait
        vers des prestataires adhérant à l’EU-U.S. Data Privacy Framework lorsque c’est possible, et
        dans tous les cas sur la base des clauses contractuelles types approuvées par la Commission
        européenne (art. 46 RGPD). Vous pouvez nous demander une copie de ces garanties en écrivant
        à <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>.
      </p>
      <p>Nous ne vendons pas vos données et ne les cédons pas à des tiers pour leur propre marketing.</p>

      <h2>5. Combien de temps nous les conservons</h2>
      <ul>
        <li>Données du compte : tant que le compte existe, puis effacées dans les 30 jours suivant sa suppression.</li>
        <li>Comptes du forfait Free : supprimés 365 jours après l’inscription, avec les QR codes, les statistiques et les fichiers, après un avis par email (sauf passage à un forfait payant).</li>
        <li>Fichiers importés avec le forfait Free : 30 jours, puis supprimés avec un avis.</li>
        <li>QR codes dans la corbeille : supprimés définitivement après 30 jours.</li>
        <li>Statistiques de scan, réponses aux formulaires et quiz, votes et idées : tant que le QR code auquel ils se rapportent existe ou jusqu’à ce que le client les supprime.</li>
        <li>Messages DenQr Lost : 12 mois.</li>
        <li>Tentatives de connexion (email, IP, navigateur) : 90 jours. Sessions expirées : 30 jours. Adresses IP dans le journal d’activité : 12 mois.</li>
        <li>Demandes d’assistance et messages du formulaire de contact : 24 mois après leur clôture.</li>
        <li>Inscription à la newsletter : jusqu’au retrait du consentement.</li>
        <li>Documents fiscaux : 10 ans, comme le prévoit la loi.</li>
        <li>Sauvegardes : les données supprimées restent dans les sauvegardes automatiques 14 jours au maximum.</li>
      </ul>

      <h2>6. Vos droits</h2>
      <p>
        Vous pouvez à tout moment demander l’accès à vos données, leur rectification ou leur
        effacement, la limitation du traitement, la portabilité, ou vous opposer au traitement fondé
        sur l’intérêt légitime. Vous pouvez retirer à tout moment les consentements donnés
        (newsletter, cookies statistiques et marketing) sans que cela n’affecte les traitements déjà
        effectués. Écrivez à <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> : nous
        répondons sous 30 jours. Certaines opérations peuvent être faites par vous-même depuis le
        tableau de bord (modifier le profil, exporter en CSV les statistiques et les réponses) ;
        pour supprimer le compte, écrivez-nous.
      </p>
      <p>
        Vous avez également le droit d’introduire une réclamation auprès de l’autorité italienne de
        protection des données (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>)
        ou de l’autorité de contrôle du pays de l’Union européenne où vous vivez ou travaillez (en
        France, la CNIL).
      </p>

      <h2>7. Âge minimum</h2>
      <p>
        Le service est réservé aux personnes âgées d’au moins 16 ans. Nous ne collectons pas
        sciemment de données de mineurs de moins de 16 ans : si vous pensez qu’un mineur nous a
        fourni des données personnelles, écrivez-nous et nous les effacerons.
      </p>

      <h2 id="cookie">8. Cookies et services tiers</h2>
      <p>
        <strong>Cookies techniques (toujours actifs).</strong> Sur le site : le cookie de session{' '}
        <code>qrv_session</code> qui vous garde connecté (expire après 8 heures ou à la
        déconnexion) et, pendant la connexion avec Google, les cookies temporaires{' '}
        <code>qrv_oauth_state</code>, <code>qrv_oauth_next</code>, <code>qrv_oauth_lingua</code> et{' '}
        <code>qrv_oauth_newsletter</code> (10 minutes), qui protègent la connexion et mémorisent la
        page, la langue et le choix concernant la newsletter. Sur les pages des QR codes (
        <code>qr.denqr.com</code>) : <code>dq_vote</code>, <code>dq_votante</code> et{' '}
        <code>dq_quiz</code>, qui empêchent de voter ou de répondre deux fois. Nous enregistrons
        aussi dans le navigateur quelques préférences locales (choix sur les cookies, filtres,
        dernière page visitée) qui ne quittent jamais votre appareil.
      </p>
      <p>
        <strong>Statistiques (uniquement avec votre consentement).</strong> Si vous activez la
        catégorie « Statistiques », nous utilisons Google Analytics (Google Ireland Ltd.) pour
        comprendre quelles pages sont visitées et d’où viennent les visiteurs, sous forme agrégée.
        Nous désactivons les signaux de publicité personnalisée et Google n’associe pas les données
        à un profil publicitaire vous concernant ; Analytics 4 n’enregistre pas l’adresse IP. Sans
        consentement, l’outil n’est pas chargé. Vous pouvez modifier votre choix depuis{' '}
        <PreferenzeCookieLink>Préférences cookies</PreferenzeCookieLink>{' '}
        dans le pied de page.
      </p>
      <p>
        <strong>Marketing (uniquement avec votre consentement).</strong> Si vous activez la
        catégorie « Marketing », nous chargeons la balise Google Ads (Google Ireland Ltd.) pour
        mesurer quelles annonces apportent de nouvelles inscriptions et des achats de forfait, et
        pour vous montrer nos annonces sur Google. Google peut enregistrer des cookies publicitaires
        (par exemple <code>_gcl_au</code>) et recevoir votre adresse IP et les données du
        navigateur ; pour un achat, nous n’envoyons que le montant, jamais les données de carte.
        Sans consentement, la balise n’est pas chargée. Vous pouvez modifier votre choix à tout
        moment depuis{' '}
        <PreferenzeCookieLink>Préférences cookies</PreferenzeCookieLink>{' '}
        dans le pied de page. Notice de Google :{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Services tiers chargés uniquement lorsque vous les utilisez.</strong> La carte du
        QR Localisation et du géorepérage (Google Maps, ou OpenStreetMap avec la recherche
        d’adresses Nominatim : l’adresse recherchée et l’IP sont envoyées au fournisseur de la
        carte) ; Stripe sur la page de paiement (données de carte saisies directement sur Stripe,
        nous ne les voyons pas) ; Unsplash pour les photos d’illustration du menu digital
        (miniatures chargées depuis leur CDN) ; les vidéos YouTube intégrées dans une DenQr Page (en
        mode de confidentialité renforcée, youtube-nocookie.com). La police de denqr.com est servie
        par nos serveurs ; les pages des QR codes sur qr.denqr.com et certains emails la chargent
        depuis Google Fonts, qui reçoit l’adresse IP.
      </p>

      <h2>9. Utilisateurs au Brésil et dans d’autres pays</h2>
      <p>
        Si vous vivez au Brésil, nous traitons aussi vos données conformément à la Lei Geral de
        Proteção de Dados (LGPD, loi 13.709/2018), sur les mêmes bases juridiques indiquées
        ci-dessus. Vous avez le droit d’obtenir la confirmation du traitement, l’accès, la
        correction, l’anonymisation, le blocage ou la suppression des données inutiles, la
        portabilité, des informations sur le partage avec des tiers et la révocation du
        consentement, en écrivant à <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>, et
        vous pouvez déposer une réclamation auprès de l’Autoridade Nacional de Proteção de Dados
        (ANPD). Les utilisateurs du Royaume-Uni et de la Suisse disposent des mêmes droits que ceux
        prévus par le RGPD, avec réclamation respectivement auprès de l’ICO et du PFPDT.
      </p>

      <h2>10. Sécurité</h2>
      <p>
        Nous protégeons les données par des connexions chiffrées (HTTPS), des mots de passe
        conservés avec des algorithmes de hachage, une vérification en deux étapes facultative, des
        accès limités au personnel autorisé et des sauvegardes quotidiennes. En cas de violation de
        données susceptible de mettre vos droits en danger, nous la notifierions à l’autorité
        italienne de protection des données et, lorsque c’est prévu, à vous aussi.
      </p>

      <h2>11. Modifications</h2>
      <p>
        Nous pouvons mettre à jour cette notice. La date en haut indique la dernière révision ; en
        cas de modifications importantes, nous vous préviendrons par email ou par un avis dans le
        service.
      </p>
    </>
  );
}
