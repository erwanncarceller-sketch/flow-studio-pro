import { CardGrid } from "@/app/components/patterns/card-grid";
import { FaqAccordion } from "@/app/components/patterns/faq-accordion";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { BUSINESS } from "@/content/site";

export const metadata = pageMetadata("/services");

const services = [
  { title: "Prestation 1", text: "Contenu, durée et tarif indicatif, à remplacer par une prestation réelle." },
  { title: "Prestation 2", text: "Contenu, durée et tarif indicatif, à remplacer par une prestation réelle." },
  { title: "Prestation 3", text: "Contenu, durée et tarif indicatif, à remplacer par une prestation réelle." },
  { title: "Demande particulière", text: "Expliquez comment traiter une demande hors catalogue.", href: "/contact", linkLabel: "Faire une demande" }
] as const;

const questions = [
  { question: "Faut-il prendre rendez-vous ?", answer: "Indiquez ici si l’accueil se fait avec ou sans rendez-vous, et comment réserver." },
  { question: "Quels moyens de paiement acceptez-vous ?", answer: "Listez les moyens de paiement réellement acceptés." },
  { question: "Intervenez-vous à domicile ?", answer: "Précisez la zone, les conditions et les éventuels frais de déplacement." }
] as const;

export default function ServicesPage() {
  return (
    <>
      <SiteHeader current="/services" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Services</p>
          <h1>Services et prestations</h1>
          <p className="lead">Remplacez cette phrase par une présentation courte des prestations et de leur public.</p>
        </div>
        <SectionBlock id="prestations" title="Prestations">
          <CardGrid items={services} />
        </SectionBlock>
        <SectionBlock id="zone" title="Zone desservie">
          <p>{BUSINESS.area}</p>
        </SectionBlock>
        <SectionBlock id="questions" title="Questions fréquentes">
          <FaqAccordion items={questions} />
        </SectionBlock>
      </main>
    </>
  );
}