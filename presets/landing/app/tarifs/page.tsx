import { PricingTiers } from "@/app/components/patterns/pricing-tiers";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { LAUNCH } from "@/content/site";

export const metadata = pageMetadata("/tarifs");

const tiers = [
  { name: "Découverte", price: "À compléter", description: "Pour essayer le produit seul.", features: ["Fonctionnalités essentielles", "Assistance par e-mail"], action: { href: "/inscription", label: "Être prévenu" } },
  { name: "Lancement", price: "À compléter", period: "par mois", description: "L’offre réservée aux premiers inscrits.", features: ["Toutes les fonctionnalités", "Avantage de lancement", "Assistance prioritaire"], action: { href: "/inscription", label: "Rejoindre la liste d’attente" }, highlighted: true },
  { name: "Équipe", price: "À compléter", description: "Pour un usage à plusieurs.", features: ["Comptes multiples", "Accompagnement au démarrage"], action: { href: "/inscription", label: "Être prévenu" } }
] as const;

export default function PricingPage() {
  return (
    <>
      <SiteHeader current="/tarifs" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Tarifs</p>
          <h1>Tarifs de lancement</h1>
          <p className="lead">{LAUNCH.offer}</p>
        </div>
        <SectionBlock id="formules" title="Formules">
          <PricingTiers tiers={tiers} />
        </SectionBlock>
      </main>
    </>
  );
}