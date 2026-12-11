import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { SITE } from "@/content/site";

export const metadata = pageMetadata("/a-propos");

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="/a-propos" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">À propos</p>
          <h1>Qui écrit ici</h1>
          <p className="lead">Présentez la rédaction en quelques phrases : parcours, sujets et parti pris.</p>
        </div>
        <SectionBlock id="redaction" title="La rédaction">
          <p>Remplacez ce texte par une présentation réelle de l’auteur ou de l’équipe. Pour réagir à un article, écrivez à <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
        </SectionBlock>
        <SectionBlock id="suivre" title="Suivre les publications">
          <p>Ajoutez le flux <a href="/feed.xml">RSS</a> à votre lecteur pour être prévenu de chaque nouvel article.</p>
        </SectionBlock>
      </main>
    </>
  );
}