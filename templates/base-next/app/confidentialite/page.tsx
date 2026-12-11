import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL } from "@/content/legal";

export const metadata: Metadata = { title: "Confidentialité", alternates: { canonical: "/confidentialite" } };

export default function PrivacyPage() {
  return (
    <main className="legal-page shell" id="contenu" tabIndex={-1}>
      <Link className="legal-page__back" href="/">← Retour à l’accueil</Link>
      <p className="eyebrow">Données personnelles</p>
      <h1>Confidentialité</h1>
      <p className="lead">Cette page décrit le fonctionnement du socle initial. Elle doit être révisée dès qu’un service de formulaire, une mesure d’audience ou tout autre service externe est ajouté.</p>

      <section aria-labelledby="controller-title">
        <h2 id="controller-title">Responsable du traitement</h2>
        <p>{LEGAL.publisher.name}, joignable à l’adresse {LEGAL.privacy.contact}.</p>
      </section>

      <section aria-labelledby="data-title">
        <h2 id="data-title">Données et finalités</h2>
        <p>Le formulaire de demande de projet prépare un e-mail dans la messagerie choisie par la personne. Le site ne stocke pas les informations saisies. Les données envoyées servent uniquement à répondre à la demande ; l’hébergeur peut aussi traiter des journaux techniques nécessaires à la sécurité et au fonctionnement du service.</p>
        <p>Base juridique : intérêt légitime à assurer la sécurité du site et mesures précontractuelles ou consentement selon la nature du message adressé.</p>
      </section>

      <section aria-labelledby="retention-title">
        <h2 id="retention-title">Destinataires et conservation</h2>
        <p>Les destinataires sont l’éditeur et ses prestataires techniques strictement nécessaires. {LEGAL.privacy.retention}</p>
      </section>

      <section aria-labelledby="rights-title">
        <h2 id="rights-title">Vos droits</h2>
        <p>Vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou l’opposition au traitement de vos données, ainsi que leur portabilité lorsque ce droit s’applique. Vous pouvez aussi saisir la CNIL.</p>
      </section>

      <section aria-labelledby="cookies-title">
        <h2 id="cookies-title">Cookies et traceurs</h2>
        <p>{LEGAL.tracking.statement} Une bannière de consentement n’est donc pas affichée. Cette décision doit être réévaluée avant d’ajouter un outil d’analyse, une vidéo distante, une carte, un réseau publicitaire ou tout autre service tiers.</p>
      </section>
    </main>
  );
}
