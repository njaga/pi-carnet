import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal-document";
import { pageMetadata } from "@/lib/site-seo";

const description = "Ce que permet le carnet PI CARNET, les limites à connaître et les bons réflexes avant de partager un code ou de changer d’appareil.";
export const metadata = pageMetadata("/terms", "Conditions d’utilisation", description);

const sections: LegalSection[] = [
  {
    id: "role", title: "Le rôle de PI CARNET",
    content: <>
      <p>PI CARNET est un carnet web édité par Ndiaga Ndiaye. Il permet de conserver, organiser, retrouver, copier et partager des alias et des QR codes, notamment ceux que vous utilisez pour vos paiements PI-SPI. La version actuelle est accessible sans compte.</p>
      <p>PI CARNET est indépendant de la BCEAO et des établissements représentés dans le carnet. Il ne détient pas de fonds, ne crée pas d’alias officiel, ne certifie pas les QR importés et n’exécute, ne bloque ni n’annule un paiement.</p>
    </>,
  },
  {
    id: "paiement", title: "Avant de valider un paiement",
    content: <>
      <p>Un code importé, un logo ou un libellé ne prouve ni l’identité d’un bénéficiaire ni la validité d’un moyen de paiement. Dans l’application de votre opérateur, vérifiez le bénéficiaire, le montant et la devise affichés. Si quelque chose ne correspond pas, ne confirmez pas.</p>
      <p>En cas de virement erroné, de débit inattendu ou de soupçon de fraude, contactez directement l’établissement ou l’opérateur qui a traité la transaction. PI CARNET n’a pas accès à cette transaction.</p>
    </>,
  },
  {
    id: "usage", title: "Importer et partager avec précaution",
    content: <>
      <p>N’enregistrez et ne partagez que des informations que vous êtes autorisé à utiliser. Ne transmettez pas de PIN bancaire, de mot de passe, de code de validation à usage unique ni de clé confidentielle dans le carnet ou au support.</p>
      <p>N’utilisez pas PI CARNET pour usurper l’identité d’un tiers, distribuer des codes trompeurs ou détourner le service de notifications. Une copie envoyée à quelqu’un peut être conservée ou retransmise par ce destinataire.</p>
    </>,
  },
  {
    id: "recuperation", title: "Changer d’appareil ou de navigateur",
    content: <>
      <p>Votre carnet est rattaché au stockage de votre navigateur, pas à un compte. Exportez un fichier <strong>.picarnet</strong> avant de changer d’appareil, de réinitialiser le navigateur ou de supprimer les données du site. Vérifiez que vous disposez du fichier et de sa phrase secrète avant d’effacer l’ancienne copie.</p>
      <p>Les rappels d’export sont facultatifs et dépendent du navigateur, du système et de l’autorisation de notifications. Ils ne font pas de sauvegarde à votre place. <Link href="/privacy#verrouillage-sauvegardes">Voir comment le verrouillage et la sauvegarde fonctionnent</Link>.</p>
    </>,
  },
  {
    id: "disponibilite", title: "Disponibilité et limites",
    content: <>
      <p>Le scanner, l’installation et les fonctions hors connexion dépendent de votre navigateur. Le site peut être interrompu pour maintenance ou pour une raison liée à l’hébergeur ou à votre connexion. Ne faites pas du carnet votre seule copie d’une information importante.</p>
      <p>Les présentes conditions ne limitent pas les droits ni les garanties qui s’appliquent obligatoirement en vertu de la loi. Les évolutions de PI CARNET et de ses conditions sont indiquées sur cette page, avec la date de mise à jour.</p>
    </>,
  },
  {
    id: "licences", title: "Code source, marques et logos",
    content: <>
      <p>Le <a href="https://github.com/njaga/pi-carnet">code source de PI CARNET</a> est publié sous licence MIT. Cette licence ne s’étend pas aux noms, logos, marques ou visuels des établissements tiers. Ils servent à faciliter l’identification d’un établissement ; leur présence ne signifie pas qu’il approuve ou recommande PI CARNET.</p>
    </>,
  },
  {
    id: "assistance", title: "Assistance et signalements",
    content: <>
      <p>Pour signaler un problème, proposer une correction ou demander de l’aide, écrivez à <a href="mailto:contact@ndiagandiaye.com">contact@ndiagandiaye.com</a>. Donnez le nom du navigateur, le type d’appareil et les étapes du problème, sans joindre de données sensibles.</p>
      <p>Pour savoir ce qui reste sur votre appareil et ce qui est traité en ligne, consultez la <Link href="/privacy">Politique de confidentialité</Link>.</p>
    </>,
  },
];
export default function Terms() {
  return <LegalDocument kind="terms" title="Conditions d’utilisation" description={description} sections={sections} highlights={[
    { title: "Un carnet, pas une banque", text: "PI CARNET ne traite aucun paiement." },
    { title: "Vérifiez avant de payer", text: "Confirmez le bénéficiaire dans votre appli de paiement." },
    { title: "Exportez avant d’effacer", text: "Pas de restauration à distance sans sauvegarde." },
  ]} />;
}
