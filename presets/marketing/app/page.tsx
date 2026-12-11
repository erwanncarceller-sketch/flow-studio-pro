import { CardGrid } from "@/app/components/patterns/card-grid";
import { HeroSplit } from "@/app/components/patterns/hero-split";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/");

const benefits = [
  { title: "Une offre comprise immédiatement", text: "Présentez le problème, votre réponse et la prochaine étape sans détour." },
  { title: "Une expérience rassurante", text: "Structure claire, contenu lisible et parcours adaptés au mobile comme au clavier." },
  { title: "Une base facile à faire évoluer", text: "Le socle reste léger et n’ajoute une intégration que lorsqu’elle devient nécessaire.", href: "/offres", linkLabel: "Voir les offres" }
] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1}>
        <HeroSplit
          eyebrow="__PROJECT_NAME__"
          title="Une promesse claire, portée par un site qui inspire confiance."
          lead="Remplacez cette introduction par le résultat concret que vous apportez à vos clients."
          primaryAction={{ href: "/contact", label: "Parler du projet" }}
          secondaryAction={{ href: "/offres", label: "Découvrir les offres" }}
        />
        <div className="shell">
          <SectionBlock id="benefices" eyebrow="Pourquoi nous choisir" title="Trois raisons spécifiques et vérifiables.">
            <CardGrid items={benefits} />
          </SectionBlock>
        </div>
      </main>
    </>
  );
}
