import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/projets");

const projects = [
  { title: "01 · Projet manifeste", text: "Décrivez le contexte, votre rôle et le résultat obtenu." },
  { title: "02 · Projet de transformation", text: "Montrez le raisonnement et les décisions, pas seulement l’image finale." },
  { title: "03 · Collaboration récente", text: "Ajoutez une preuve concrète et le bénéfice pour le commanditaire." },
  { title: "04 · Recherche personnelle", text: "Un projet libre qui montre une direction que vous aimeriez développer.", href: "/contact", linkLabel: "En parler" }
] as const;

export default function ProjectsPage() {
  return (
    <>
      <SiteHeader current="/projets" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Projets</p>
          <h1>Projets sélectionnés</h1>
          <p className="lead">Chaque projet indique le contexte, le rôle tenu et le résultat, avec les limites quand elles comptent.</p>
        </div>
        <SectionBlock id="realisations" title="Réalisations">
          <CardGrid items={projects} />
        </SectionBlock>
      </main>
    </>
  );
}
