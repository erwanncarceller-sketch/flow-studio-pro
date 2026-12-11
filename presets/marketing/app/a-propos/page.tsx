import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/a-propos");

const commitments = [
  { title: "Écoute", text: "Chaque projet commence par la compréhension de votre besoin réel." },
  { title: "Transparence", text: "Tarifs, délais et limites sont annoncés avant de s’engager." },
  { title: "Suivi", text: "Vous savez toujours où en est votre demande et quelle est la prochaine étape.", href: "/contact", linkLabel: "Nous écrire" }
] as const;

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="/a-propos" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">À propos</p>
          <h1>Qui sommes-nous ?</h1>
          <p className="lead">Présentez ici l’histoire de l’entreprise, son savoir-faire et les personnes que vos clients rencontreront.</p>
        </div>
        <SectionBlock id="engagements" title="Nos engagements">
          <CardGrid items={commitments} />
        </SectionBlock>
      </main>
    </>
  );
}
