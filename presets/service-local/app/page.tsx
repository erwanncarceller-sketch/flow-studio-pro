import Link from "next/link";
import { ContactDetails } from "@/app/components/contact-details";
import { OpeningHours } from "@/app/components/opening-hours";
import { CardGrid } from "@/app/components/patterns/card-grid";
import { HeroSplit } from "@/app/components/patterns/hero-split";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/");

const highlights = [
  { title: "Prestation principale", text: "Décrivez en une phrase ce que le client obtient et dans quel délai." },
  { title: "Deuxième prestation", text: "Précisez le cas d’usage, le prix d’appel ou la durée si elle est connue." },
  { title: "Sur rendez-vous", text: "Indiquez comment réserver et ce qu’il faut prévoir avant de venir.", href: "/services", linkLabel: "Voir les services" }
] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1}>
        <HeroSplit
          eyebrow="__PROJECT_NAME__"
          title="Un service de proximité, ouvert près de chez vous."
          lead="Remplacez cette phrase par le métier, le quartier ou la ville et ce qui distingue l’établissement."
          primaryAction={{ href: "/contact", label: "Nous contacter" }}
          secondaryAction={{ href: "/horaires", label: "Horaires et accès" }}
        />
        <div className="shell">
          <SectionBlock id="prestations-phares" eyebrow="Services" title="Ce que nous faisons pour vous.">
            <CardGrid items={highlights} />
          </SectionBlock>
          <SectionBlock id="infos-pratiques" eyebrow="Infos pratiques" title="Nous trouver et nous joindre." tone="surface">
            <div className="local-columns">
              <OpeningHours />
              <div>
                <ContactDetails />
                <p>
                  <Link href="/horaires">Voir l’accès et les fermetures exceptionnelles</Link>
                </p>
              </div>
            </div>
          </SectionBlock>
        </div>
      </main>
    </>
  );
}