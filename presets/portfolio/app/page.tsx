import { CardGrid } from "@/app/components/patterns/card-grid";
import { HeroSplit } from "@/app/components/patterns/hero-split";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/");

const highlights = [
  { title: "Projet manifeste", text: "Décrivez le contexte, votre rôle et le résultat obtenu.", href: "/projets", linkLabel: "Voir les projets" },
  { title: "Projet de transformation", text: "Montrez le raisonnement et les décisions, pas seulement l’image finale." },
  { title: "Collaboration récente", text: "Ajoutez une preuve concrète et le bénéfice pour le commanditaire." }
] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1}>
        <HeroSplit
          eyebrow="Portfolio — __PROJECT_NAME__"
          title="Un travail singulier, expliqué avec précision."
          lead="Présentez ici votre point de vue, votre spécialité et le type de collaboration que vous recherchez."
          primaryAction={{ href: "/projets", label: "Voir les projets" }}
          secondaryAction={{ href: "/contact", label: "Écrire" }}
        />
        <div className="shell">
          <SectionBlock id="selection" eyebrow="Sélection" title="Trois projets pour commencer">
            <CardGrid items={highlights} />
          </SectionBlock>
        </div>
      </main>
    </>
  );
}
