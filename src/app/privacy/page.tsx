import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal-document";
import { pageMetadata } from "@/lib/site-seo";

const description = "Ce que PI CARNET garde sur votre appareil, ce que le serveur reçoit et comment vous pouvez garder la main sur vos données.";
export const metadata = pageMetadata("/privacy", "Politique de confidentialité", description);

const sections: LegalSection[] = [
  {
    id: "carnet-local", title: "Votre carnet reste sur l’appareil",
    content: <>
      <p>PI CARNET est édité par Ndiaga Ndiaye. Le carnet actuel fonctionne sans inscription. Les alias, intitulés, étiquettes, favoris, contacts, établissements et images QR que vous enregistrez restent dans le stockage de votre navigateur, sur l’appareil utilisé. PI CARNET ne les reçoit pas et ne les synchronise pas entre appareils.</p>
      <p>Vos préférences, comme le thème ou le réglage du verrouillage, sont aussi conservées localement. Le stockage dépend du navigateur : un changement de navigateur, la navigation privée ou l’effacement des données du site peut rendre votre carnet inaccessible.</p>
    </>,
  },
  {
    id: "camera-partage", title: "Caméra, import et partage",
    content: <>
      <p>La caméra n’est demandée que si vous ouvrez le scanner. Vous pouvez refuser et importer une image ou saisir un alias à la main. La lecture de l’image se fait sur l’appareil ; le scanner n’utilise ni le microphone ni votre position.</p>
      <p>Si vous copiez un alias, il passe dans le presse-papiers de l’appareil. Si vous partagez un code, l’application ou le destinataire que vous choisissez peut en conserver une copie. PI CARNET ne peut pas rappeler une image ou un alias déjà transmis.</p>
    </>,
  },
  {
    id: "verrouillage-sauvegardes", title: "Verrouillage et sauvegardes",
    content: <>
      <p>Le code secret masque l’accès au carnet dans l’interface. Il ne chiffre pas le stockage local : gardez aussi votre téléphone ou votre ordinateur verrouillé, surtout si vous partagez l’appareil.</p>
      <p>Les fichiers de sauvegarde <strong>.pilinks</strong>, eux, sont chiffrés avec la phrase secrète que vous choisissez. Le fichier et la phrase secrète ne sont pas envoyés à PI CARNET. Gardez-les séparément : il n’est pas possible de restaurer un fichier chiffré sans sa phrase secrète.</p>
    </>,
  },
  {
    id: "rappels", title: "Rappels d’export facultatifs",
    content: <>
      <p>Si vous autorisez les notifications et activez les rappels, le serveur conserve une souscription technique (adresse du service push et clés), la fréquence choisie, la date du prochain rappel et des informations de suivi de l’envoi. Cela sert à envoyer un rappel générique par le service de notifications de votre navigateur, sans alias, QR, contact ni nom.</p>
      <p>Désactivez les rappels dans <strong>Réglages</strong> pour demander le retrait de la souscription serveur. Vous pouvez aussi révoquer l’autorisation dans le navigateur. Si vous changez d’appareil ou effacez les données du site, désactivez d’abord les rappels dans PI CARNET si vous le pouvez. Les souscriptions sans modification depuis 180 jours sont supprimées.</p>
    </>,
  },
  {
    id: "hebergement", title: "Connexion au site et hébergement",
    content: <>
      <p>Le site est hébergé chez o2switch. Comme pour tout site web, la demande d’une page ou d’un fichier transmet des données techniques nécessaires à sa mise à disposition, par exemple l’adresse IP, l’heure et la ressource demandée. Ces données peuvent apparaître dans les journaux d’hébergement, notamment pour le diagnostic et la sécurité.</p>
      <p>Le service worker peut garder en cache les fichiers qui permettent d’ouvrir l’interface, y compris hors connexion après un premier chargement. Ce cache ne synchronise pas le carnet et ne remplace pas une sauvegarde.</p>
    </>,
  },
  {
    id: "gestion-donnees", title: "Effacer, transférer ou récupérer",
    content: <>
      <ul>
        <li><strong>Transférer :</strong> exportez votre sauvegarde, conservez sa phrase secrète puis importez-la sur le nouvel appareil.</li>
        <li><strong>Effacer :</strong> utilisez <strong>Tout supprimer</strong> dans Réglages pour vider le carnet local. Les fichiers exportés, les partages et les données sur d’autres appareils ne sont pas effacés.</li>
        <li><strong>Récupérer :</strong> PI CARNET ne peut ni reconstituer un carnet perdu ni récupérer votre phrase secrète. Une sauvegarde existante est le seul moyen prévu de restaurer le carnet.</li>
      </ul>
    </>,
  },
  {
    id: "droits-contact", title: "Vos droits et le contact",
    content: <>
      <p>Pour toute question ou pour exercer vos droits sur des données traitées par le service, écrivez à <a href="mailto:contact@ndiagandiaye.com">contact@ndiagandiaye.com</a>. Si vous avez utilisé l’ancienne version avec compte ou profil, précisez-le sans envoyer de code, de QR, de sauvegarde ni de mot de passe.</p>
      <p>Selon la réglementation applicable, vous pouvez notamment demander l’accès, la rectification ou l’effacement de vos données, ou vous opposer à certains traitements. Au Sénégal, vous pouvez également saisir la <a href="https://www.cdp.sn/plainte">Commission de protection des données personnelles</a>. Les règles d’usage de l’application sont décrites dans les <Link href="/terms">Conditions d’utilisation</Link>.</p>
    </>,
  },
];
export default function Privacy() {
  return <LegalDocument kind="privacy" title="Politique de confidentialité" description={description} sections={sections} highlights={[
    { title: "Pas de compte", text: "Votre carnet n’est pas synchronisé." },
    { title: "Sauvegarde chiffrée", text: "Vous gardez le fichier et sa phrase secrète." },
    { title: "Notifications au choix", text: "Un rappel n’envoie ni alias ni QR." },
  ]} />;
}
