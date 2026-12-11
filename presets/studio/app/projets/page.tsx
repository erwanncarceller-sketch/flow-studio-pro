import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/projets");

const projects = [
  { title: "Projet signature", text: "Discipline · Lieu · Année" },
  { title: "Transformation", text: "Discipline · Lieu · Année" },
  { title: "Recherche appliquée", text: "Discipline · Lieu · Année", href: "/contact", linkLabel: "En discuter" }
] as const;

export default function ProjectsPage() {
  return (
    <>
      <SiteHeader current="/projets" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Projets</p>
          <h1>Projets choisis</h1>
          <p className="lead">Remplacez ces entrées par des projets réels, avec le contexte et le résultat.</p>
        </div>
        <SectionBlock id="realisations" title="Réalisations">
          <CardGrid items={projects} />
        </SectionBlock>
      </main>
    </>
  );
}
