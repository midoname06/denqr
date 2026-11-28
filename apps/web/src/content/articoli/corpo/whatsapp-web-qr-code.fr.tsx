import Link from '@/components/i18n/Link';
import { RiquadroGuida } from '@/components/site/RiquadroGuida';

export function CorpoFr() {
  return (
    <>
      <p>
        Pour utiliser WhatsApp sur ordinateur, il faut scanner avec le téléphone le QR code affiché sur
        WhatsApp Web ou dans l’application de bureau. Cela prend quelques secondes, mais le menu à ouvrir
        n’est pas là où on l’attend. Voici les étapes pour iPhone et Android, que faire si le code ne se lit
        pas et comment éviter l’arnaque au QR de WhatsApp.
      </p>

      <h2>Comment scanner le QR code de WhatsApp Web</h2>
      <ol>
        <li>Sur l’ordinateur, ouvrez <strong>web.whatsapp.com</strong> dans le navigateur, ou l’application WhatsApp pour Windows ou Mac : un QR code apparaît.</li>
        <li>
          Sur le téléphone, ouvrez WhatsApp. Sur <strong>Android</strong>, touchez les trois points en haut à
          droite ; sur <strong>iPhone</strong>, allez dans <strong>Réglages</strong>.
        </li>
        <li>Touchez <strong>Appareils connectés</strong>, puis <strong>Connecter un appareil</strong>. Si on vous le demande, déverrouillez avec le visage, l’empreinte ou le code.</li>
        <li>L’appareil photo s’ouvre : visez le QR code sur l’écran de l’ordinateur. En un instant, vos discussions s’affichent aussi là-bas.</li>
      </ol>
      <p>
        On n’utilise pas l’appareil photo habituel du téléphone : le QR de WhatsApp Web se scanne depuis
        WhatsApp, sinon il ne se passe rien.
      </p>

      <RiquadroGuida
        slug="whatsapp"
        titolo="Vous avez une activité ? Faites-vous écrire sur WhatsApp"
        testo="Créez un QR code qui ouvre une discussion avec votre numéro et un message déjà rédigé, pour la vitrine, les cartes de visite et les flyers."
        label="Créer un QR WhatsApp"
      />

      <h2>WhatsApp sur PC : navigateur ou application ?</h2>
      <p>
        Sur l’ordinateur, vous pouvez utiliser WhatsApp de deux façons : dans le navigateur, en ouvrant
        <strong>web.whatsapp.com</strong> sans rien installer, ou avec l’<strong>application WhatsApp pour
        Windows ou Mac</strong>. Dans les deux cas, le QR code s’affiche dès que vous ouvrez la page ou
        l’application, et il se connecte de la même façon depuis le téléphone. L’application vous prévient
        des messages même navigateur fermé ; sur un ordinateur partagé, préférez le navigateur et pensez à
        vous déconnecter à la fin. Si vous êtes déjà connecté et voulez revoir le QR, déconnectez-vous depuis
        le menu de WhatsApp Web : le code réapparaît.
      </p>

      <h2>Si le QR code ne se lit pas</h2>
      <ul>
        <li><strong>Le code a expiré :</strong> il se renouvelle tout seul au bout d’un moment ; s’il reste gris, rechargez la page.</li>
        <li><strong>L’écran fait des reflets ou est trop sombre :</strong> augmentez la luminosité, rapprochez ou éloignez le téléphone et nettoyez l’objectif.</li>
        <li><strong>Le code est trop petit :</strong> agrandissez la page du navigateur (Ctrl ou Cmd et la touche +).</li>
        <li><strong>Téléphone ou application pas à jour :</strong> mettez WhatsApp à jour et réessayez.</li>
        <li><strong>Vous avez déjà 4 appareils connectés :</strong> c’est le maximum ; déconnectez-en un depuis « Appareils connectés ».</li>
      </ul>
      <p>
        Si l’appareil photo ne fonctionne vraiment pas, l’écran du QR propose aussi de se connecter avec le
        numéro de téléphone : WhatsApp affiche un code à saisir sur le téléphone.
      </p>

      <h2>Combien de temps la connexion dure</h2>
      <p>
        L’ordinateur reste connecté même si le téléphone est éteint ou hors ligne, jusqu’à 4 appareils à la
        fois. Il faut cependant ouvrir WhatsApp sur le téléphone principal au moins tous les 14 jours, sinon
        les appareils connectés sont déconnectés et il faut scanner le QR à nouveau. Sur un ordinateur qui
        n’est pas le vôtre, déconnectez-vous depuis le menu de WhatsApp Web ou déconnectez l’appareil depuis
        le téléphone quand vous avez fini.
      </p>

      <h2>Attention à l’arnaque au QR de WhatsApp</h2>
      <p>
        Scanner le QR de WhatsApp Web donne accès à <strong>toutes vos discussions</strong> à la personne qui
        a ouvert cette page. Ne scannez donc jamais un QR de WhatsApp que quelqu’un vous envoie, pas même un
        ami ou un prétendu service client : scannez seulement le code que vous voyez sur votre propre
        ordinateur. Vérifiez de temps en temps « Appareils connectés » et déconnectez ceux que vous ne
        reconnaissez pas.
      </p>

      <h2>Et le QR code pour recevoir des messages WhatsApp ?</h2>
      <p>
        C’est autre chose : un QR à imprimer sur une vitrine, une carte de visite ou un flyer, qui ouvre une
        discussion avec votre numéro, avec même un message déjà écrit. Le client n’a pas besoin
        d’enregistrer votre contact : il scanne et écrit. Vous pouvez le créer avec le{' '}
        <Link href="/genera/whatsapp">générateur de QR code WhatsApp</Link>.
      </p>
    </>
  );
}
