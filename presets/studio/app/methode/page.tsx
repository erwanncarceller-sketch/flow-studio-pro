import { CardGrid } from "@/app/components/patterns/card-grid";
import { FaqAccordion } from "@/app/components/patterns/faq-accordion";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/methode");

const steps = [
  { title: "Observer", text: "Comprendre le contexte, les usages et les contraintes avant de dessiner." },
  { title: "Concevoir", text: "Explorer des pistes et choisir celle qui répond le mieux au besoin." },
  { title: "Éprouver", text: "Tester la solution avec les personnes concernées et l’ajuster." },
  { title: "Livrer", text: "Accompagner la mise en œuvre jusqu’à la qualité finale attendue." }
] as const;

const questions = [
  { question: "Comment commence une collaboration ?", answer: "Par un échange de cadrage, à partir du formulaire de contact." },
  { question: "Quels sont les délais et les budgets ?", answer: "Indiquez ici des ordres de grandeur réels, par type de mission." }
] as const;

export default function MethodPage() {
  return (
    <>
      <SiteHeader current="/methode" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Méthode</p>
          <h1>Observer, concevoir, éprouver, livrer.</h1>
          <p className="lead">Remplacez cette phrase par une méthode courte et crédible, reliée aux attentes concrètes du commanditaire.</p>
        </div>
        <SectionBlock id="etapes" title="Les étapes">
          <CardGrid items={steps} />
        </SectionBlock>
        <SectionBlock id="questions" title="Questions fréquentes">
          <FaqAccordion items={questions} />
        </SectionBlock>
      </main>
    </>
  );
}
