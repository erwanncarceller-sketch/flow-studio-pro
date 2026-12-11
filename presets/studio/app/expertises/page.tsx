import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/expertises");

const disciplines = [
  { title: "Stratégie", text: "Clarifiez ici le problème traité, le public et le parti pris du studio." },
  { title: "Conception", text: "Présentez les expertises qui transforment cette intention en solution concrète." },
  { title: "Réalisation", text: "Expliquez comment le studio accompagne la mise en œuvre et la qualité finale.", href: "/methode", linkLabel: "Voir la méthode" }
] as const;

export default function ExpertisesPage() {
  return (
    <>
      <SiteHeader current="/expertises" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Expertises</p>
          <h1>Ce que le studio sait faire</h1>
          <p className="lead">Chaque discipline est décrite par son apport concret à un projet.</p>
        </div>
        <SectionBlock id="disciplines" title="Disciplines">
          <CardGrid items={disciplines} />
        </SectionBlock>
      </main>
    </>
  );
}
