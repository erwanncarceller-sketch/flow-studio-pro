import { CardGrid } from "@/app/components/patterns/card-grid";
import { HeroSplit } from "@/app/components/patterns/hero-split";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/");

const overview = [
  { title: "Expertises", text: "Stratégie, conception et réalisation réunies dans une même équipe.", href: "/expertises", linkLabel: "Voir les expertises" },
  { title: "Projets", text: "Une sélection de réalisations avec discipline, lieu et année.", href: "/projets", linkLabel: "Voir les projets" },
  { title: "Méthode", text: "Les étapes d’une collaboration, de la première rencontre à la livraison.", href: "/methode", linkLabel: "Voir la méthode" }
] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1}>
        <HeroSplit
          eyebrow="Studio indépendant · __PROJECT_NAME__"
          title="Une pratique précise, du concept à la réalisation."
          lead="Exprimez ici le point de vue du studio, les disciplines réunies et le type de projet recherché."
          primaryAction={{ href: "/projets", label: "Voir les projets" }}
          secondaryAction={{ href: "/contact", label: "Parler d’une collaboration" }}
        />
        <div className="shell">
          <SectionBlock id="apercu" eyebrow="Le studio" title="Une réponse cohérente à chaque échelle.">
            <CardGrid items={overview} />
          </SectionBlock>
        </div>
      </main>
    </>
  );
}
