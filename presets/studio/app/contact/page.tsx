import { ProjectInquiryForm } from "@/app/components/project-inquiry-form";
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
          <h1>Construisons un projet qui tient dans le temps.</h1>
        </div>
        <section className="cta" aria-labelledby="contact-title">
          <h2 id="contact-title">Décrivez votre projet</h2>
          <ProjectInquiryForm />
        </section>
      </main>
    </>
  );
}
