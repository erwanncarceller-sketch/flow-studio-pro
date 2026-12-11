import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { SITE } from "@/content/site";

export const metadata = pageMetadata("/contact");

export default function ContactPage() {
  return (
    <>
      <SiteHeader current="/contact" />
      <main id="contenu" tabIndex={-1} className="shell">
        <section className="cta" aria-labelledby="contact-title">
          <p className="eyebrow">Contact</p>
          <h1 id="contact-title">Vous avez un projet à rendre mémorable ?</h1>
          <a className="button" href={`mailto:${SITE.email}`}>Écrire à {SITE.name}</a>
        </section>
      </main>
    </>
  );
}
