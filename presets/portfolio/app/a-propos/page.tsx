import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/a-propos");

const practice = [
  { title: "Parcours", text: "Résumez en quelques lignes la formation, les expériences et ce qui oriente votre travail." },
  { title: "Méthode", text: "Expliquez comment vous cadrez un projet, échangez avec le commanditaire et livrez." },
  { title: "Collaborations", text: "Précisez le type de missions recherchées et les délais habituels.", href: "/contact", linkLabel: "Proposer une mission" }
] as const;

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="/a-propos" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">À propos</p>
          <h1>Un parcours, une méthode</h1>
          <p className="lead">Présentez votre point de vue en quelques phrases concrètes plutôt qu’une liste de qualités.</p>
        </div>
        <SectionBlock id="pratique" title="La pratique">
          <CardGrid items={practice} />
        </SectionBlock>
      </main>
    </>
  );
}
