import { ContactDetails } from "@/app/components/contact-details";
import { ProjectInquiryForm } from "@/app/components/project-inquiry-form";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/contact");

export default function ContactPage() {
  return (
    <>
      <SiteHeader current="/contact" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Contact</p>
          <h1>Contacter l’établissement</h1>
          <p className="lead">Pour une question rapide, appelez. Pour une demande détaillée, utilisez le formulaire.</p>
        </div>
        <SectionBlock id="coordonnees" title="Coordonnées">
          <ContactDetails />
        </SectionBlock>
        <section className="cta" id="demande" aria-labelledby="demande-title">
          <h2 id="demande-title">Envoyer une demande</h2>
          <ProjectInquiryForm />
        </section>
      </main>
    </>
  );
}