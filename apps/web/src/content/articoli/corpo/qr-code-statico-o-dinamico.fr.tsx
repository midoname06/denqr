import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoFr() {
  return (
    <>
      <p>
        Quand vous créez un QR code en ligne, on vous demande tôt ou tard si vous le voulez{' '}
        <strong>statique</strong> ou <strong>dynamique</strong>. Le motif se ressemble : ce qui change, c’est
        ce qui se passe après l’impression. Ce guide explique la différence en deux minutes et vous aide à
        choisir sans devoir tout réimprimer quelques mois plus tard.
      </p>

      <h2>Qu’est-ce qu’un QR code statique</h2>
      <p>
        Dans un QR code statique, l’information est <strong>écrite dans le motif</strong> : une adresse web, un
        texte, un mot de passe WiFi. La personne qui le scanne lit directement ce contenu.
      </p>
      <ul>
        <li>Il fonctionne pour toujours : il ne dépend d’aucun service, pas même du site qui l’a créé.</li>
        <li>Il ne se modifie pas. Si l’adresse change, le code imprimé ne sert plus à rien.</li>
        <li>On ne peut pas compter les scans, car personne ne voit qui le scanne.</li>
        <li>Plus le contenu est long, plus le motif devient dense et difficile à lire.</li>
      </ul>

      <h2>Qu’est-ce qu’un QR code dynamique</h2>
      <p>
        Un QR code dynamique contient une <strong>adresse courte</strong> gérée par le service qui le crée.
        Au scan, on passe par cette adresse et on arrive sur la destination que vous avez choisie. Vous pouvez
        changer la destination quand vous voulez : le code imprimé reste le même.
      </p>
      <ul>
        <li>Vous changez le lien, le menu ou le fichier sans réimprimer.</li>
        <li>Vous voyez combien de scans vous recevez, quels jours, à quelle heure, depuis quels pays et appareils.</li>
        <li>Le motif reste simple, car il ne contient qu’une adresse courte.</li>
        <li>Vous pouvez le mettre en pause ou lui donner une date d’expiration.</li>
        <li>
          Il dépend du service qui le gère : si le compte est fermé, le code ne fonctionne plus. C’est
          pourquoi le choix du service compte.
        </li>
      </ul>

      <h2>Les différences, en bref</h2>
      <ul>
        <li><strong>Modification après impression :</strong> statique non, dynamique oui.</li>
        <li><strong>Statistiques de scan :</strong> statique non, dynamique oui.</li>
        <li><strong>Fonctionne même si le service s’arrête :</strong> statique oui, dynamique non.</li>
        <li><strong>Lisibilité :</strong> le motif dynamique est plus simple, surtout avec un contenu long.</li>
        <li><strong>Coût :</strong> le statique est gratuit partout, le dynamique a en général des limites ou un abonnement.</li>
      </ul>

      <h2>Lequel choisir</h2>
      <p>Posez-vous une seule question : <strong>ce code pourrait-il devoir changer après l’impression ?</strong></p>
      <ul>
        <li>
          <strong>Dynamique</strong> pour tout ce qui évolue ou que vous voulez mesurer : le menu d’un
          restaurant, flyers et affiches, cartes de visite, emballages, campagnes, événements, un lien vers un
          site qui peut changer.
        </li>
        <li>
          <strong>Statique</strong> pour un contenu qui ne changera jamais et que vous n’avez pas besoin de
          mesurer : le WiFi de la maison, un texte court, un contact personnel, une étiquette interne.
        </li>
      </ul>
      <p>
        Le doute classique : « Je l’imprime sur mille flyers ». S’il y a mille exemplaires en circulation,
        choisissez le dynamique. Une erreur dans le lien découverte après l’impression coûte mille flyers avec
        un code statique.
      </p>

      <h2>Comment savoir si un QR code est dynamique</h2>
      <p>
        Scannez-le et regardez l’adresse avant que la page ne s’ouvre. Si c’est une adresse courte du service
        (du genre <code>qr.denqr.com/abc123</code>), il est dynamique. Si c’est directement le site de
        destination, il est statique.
      </p>

      <h2>Comment ça marche avec DenQr</h2>
      <p>
        Avec DenQr, vous créez des QR codes statiques sans limite et sans abonnement. Les QR codes dynamiques
        sont disponibles avec l’offre <strong>Free</strong> (jusqu’à 3, 500 scans chacun, actifs 6 mois) et
        avec les offres <strong>Starter</strong> (à partir de {euro(PREZZI_SEO.starter.mese)} par mois) et{' '}
        <strong>Pro</strong> (à partir de {euro(PREZZI_SEO.pro.mese)} par mois), qui en incluent davantage,
        sans limite de scans ni d’expiration. Les détails sont sur la page <Link href="/prezzi">Tarifs</Link>.
      </p>
      <p>
        Vous pouvez essayer tout de suite avec un <Link href="/genera/sito-web">QR code de site web</Link> :
        vous le créez, vous l’imprimez, puis vous changez la destination depuis le tableau de bord quand vous
        en avez besoin. Il fonctionne aussi pour un <Link href="/genera/file">PDF</Link> ou un{' '}
        <Link href="/genera/menu">menu de restaurant</Link>.
      </p>
    </>
  );
}
