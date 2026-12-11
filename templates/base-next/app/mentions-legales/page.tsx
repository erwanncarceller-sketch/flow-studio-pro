import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL } from "@/content/legal";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default function LegalNoticePage() {
  return (
    <main className="legal-page shell" id="contenu" tabIndex={-1}>
      <Link className="legal-page__back" href="/">← Retour à l’accueil</Link>
      <p className="eyebrow">Informations légales</p>
      <h1>Mentions légales</h1>
      <p className="lead">Les informations ci-dessous doivent être vérifiées et complétées avant toute publication.</p>

      <section aria-labelledby="publisher-title">
        <h2 id="publisher-title">Éditeur du site</h2>
        <dl>
          <div><dt>Nom</dt><dd>{LEGAL.publisher.name}</dd></div>
          <div><dt>Statut ou forme juridique</dt><dd>{LEGAL.publisher.legalForm}</dd></div>
          <div><dt>Adresse</dt><dd>{LEGAL.publisher.postalAddress}</dd></div>
          <div><dt>Immatriculation</dt><dd>{LEGAL.publisher.registration}</dd></div>
          <div><dt>TVA intracommunautaire</dt><dd>{LEGAL.publisher.vatNumber}</dd></div>
          <div><dt>Adresse électronique</dt><dd>{LEGAL.publisher.email}</dd></div>
          <div><dt>Téléphone</dt><dd>{LEGAL.publisher.phone}</dd></div>
          <div><dt>Direction de la publication</dt><dd>{LEGAL.publisher.publicationDirector}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="hosting-title">
        <h2 id="hosting-title">Hébergement</h2>
        <dl>
          <div><dt>Prestataire</dt><dd>{LEGAL.hosting.provider}</dd></div>
          <div><dt>Raison sociale</dt><dd>{LEGAL.hosting.legalName}</dd></div>
          <div><dt>Adresse</dt><dd>{LEGAL.hosting.postalAddress}</dd></div>
          <div><dt>Téléphone</dt><dd>{LEGAL.hosting.phone}</dd></div>
          <div><dt>Adresse électronique</dt><dd>{LEGAL.hosting.email}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="rights-title">
        <h2 id="rights-title">Propriété intellectuelle</h2>
        <p>Les textes, images, identités visuelles et autres contenus du site sont protégés. Toute reproduction ou adaptation nécessite l’autorisation préalable du titulaire des droits, sauf exception prévue par la loi.</p>
      </section>

      <section aria-labelledby="liability-title">
        <h2 id="liability-title">Responsabilité</h2>
        <p>L’éditeur veille à l’exactitude des informations publiées, sans pouvoir garantir l’absence absolue d’erreur ou l’accès permanent au site. Les liens externes relèvent de la responsabilité de leurs éditeurs respectifs.</p>
      </section>
    </main>
  );
}
