import type { Metadata } from "next";
import { SITE } from "@/content/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const projects = [
  { number: "01", title: "Projet manifeste", text: "Décrivez le contexte, votre rôle et le résultat obtenu." },
  { number: "02", title: "Projet de transformation", text: "Montrez le raisonnement et les décisions, pas seulement l’image finale." },
  { number: "03", title: "Collaboration récente", text: "Ajoutez une preuve concrète et le bénéfice pour le commanditaire." }
] as const;

export default function HomePage() {
  return (
    <>
      <header className="site-header shell">
        <a className="brand" href="#contenu" aria-label={`${SITE.name}, accueil`}>{SITE.name}</a>
        <nav aria-label="Navigation principale"><a href="#projets">Projets</a></nav>
      </header>

      <main id="contenu" tabIndex={-1}>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Portfolio — __PROJECT_NAME__</p>
            <h1 id="hero-title">Un travail singulier, expliqué avec précision.</h1>
            <p className="lead">Présentez ici votre point de vue, votre spécialité et le type de collaboration que vous recherchez.</p>
          </div>
        </section>

        <section className="section shell" id="projets" aria-labelledby="projects-title">
          <div className="section-heading">
            <p className="eyebrow">Sélection</p>
            <h2 id="projects-title">Projets sélectionnés</h2>
          </div>
          <div className="grid">
            {projects.map((project) => (
              <article className="card" key={project.number}>
                <span className="project-number">{project.number}</span>
                <h3>{project.title}</h3>
                <p>{project.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="cta shell" aria-labelledby="contact-title">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Vous avez un projet à rendre mémorable ?</h2>
          <a className="button" href={`mailto:${SITE.email}`}>Écrire à {SITE.name}</a>
        </section>
      </main>
    </>
  );
}
