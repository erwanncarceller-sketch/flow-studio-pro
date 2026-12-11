import { ProjectInquiryForm } from "@/app/components/project-inquiry-form";
import type { Metadata } from "next";
import { SITE } from "@/content/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const benefits = [
  {
    title: "Une offre comprise immédiatement",
    text: "Présentez le problème, votre réponse et la prochaine étape sans détour."
  },
  {
    title: "Une expérience rassurante",
    text: "Structure claire, contenu lisible et parcours adaptés au mobile comme au clavier."
  },
  {
    title: "Une base facile à faire évoluer",
    text: "Le socle reste léger et n’ajoute une intégration que lorsqu’elle devient nécessaire."
  }
] as const;

export default function HomePage() {
  return (
    <>
      <header className="site-header shell">
        <a className="brand" href="#contenu" aria-label={`${SITE.name}, accueil`}>{SITE.name}</a>
        <nav aria-label="Navigation principale">
          <a href="#benefices">Bénéfices</a>
        </nav>
      </header>

      <main id="contenu" tabIndex={-1}>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">__PROJECT_NAME__</p>
            <h1 id="hero-title">Une promesse claire, portée par un site qui inspire confiance.</h1>
            <p className="lead">Remplacez cette introduction par le résultat concret que vous apportez à vos clients.</p>
            <div className="actions">
              <a className="button" href="#contact">Parler du projet</a>
              <a className="button secondary" href="#benefices">Découvrir l’approche</a>
            </div>
          </div>
        </section>

        <section className="section shell" id="benefices" aria-labelledby="benefits-title">
          <div className="section-heading">
            <p className="eyebrow">Pourquoi vous choisir</p>
            <h2 id="benefits-title">Trois raisons spécifiques et vérifiables.</h2>
          </div>
          <div className="grid">
            {benefits.map((benefit) => (
              <article className="card" key={benefit.title}>
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="cta shell" id="contact" aria-labelledby="contact-title">
          <p className="eyebrow">Prochaine étape</p>
          <h2 id="contact-title">Transformez cet appel à l’action en invitation précise.</h2>
          <ProjectInquiryForm />
        </section>
      </main>
    </>
  );
}
