import { FaqAccordion } from "@/app/components/patterns/faq-accordion";
import { PricingTiers } from "@/app/components/patterns/pricing-tiers";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/offres");

const tiers = [
  { name: "Essentiel", price: "À compléter", description: "Pour démarrer avec l’indispensable.", features: ["Prestation de base", "Un interlocuteur dédié"], action: { href: "/contact", label: "Demander un devis" } },
  { name: "Confort", price: "À compléter", description: "Pour un accompagnement complet.", features: ["Tout l’Essentiel", "Suivi régulier", "Délais prioritaires"], action: { href: "/contact", label: "Demander un devis" }, highlighted: true },
  { name: "Sur mesure", price: "À compléter", description: "Pour un besoin spécifique.", features: ["Cadrage personnalisé", "Planning dédié"], action: { href: "/contact", label: "Discuter du besoin" } }
] as const;

const questions = [
  { question: "Comment se déroule une première prise de contact ?", answer: "Décrivez votre besoin avec le formulaire ; vous recevez une réponse avec les prochaines étapes." },
  { question: "Quels sont les délais ?", answer: "Indiquez ici les délais réels de votre activité, par formule." },
  { question: "Comment sont facturées les prestations ?", answer: "Précisez ici le mode de facturation et les conditions de paiement." }
] as const;

export default function OffersPage() {
  return (
    <>
      <SiteHeader current="/offres" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Offres</p>
          <h1>Offres et tarifs</h1>
          <p className="lead">Choisissez la formule qui correspond à votre besoin ; chaque tarif est détaillé avant tout engagement.</p>
        </div>
        <SectionBlock id="formules" title="Les formules">
          <PricingTiers tiers={tiers} />
        </SectionBlock>
        <SectionBlock id="questions" title="Questions fréquentes">
          <FaqAccordion items={questions} />
        </SectionBlock>
      </main>
    </>
  );
}
