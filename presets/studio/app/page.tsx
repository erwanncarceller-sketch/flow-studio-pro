import { ProjectInquiryForm } from "@/app/components/project-inquiry-form";
import type { Metadata } from "next";
import { SITE } from "@/content/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const disciplines = [
  { title: "Stratégie", text: "Clarifiez ici le problème traité, le public et le parti pris du studio." },
  { title: "Conception", text: "Présentez les expertises qui transforment cette intention en solution concrète." },
  { title: "Réalisation", text: "Expliquez comment le studio accompagne la mise en œuvre et la qualité finale." },
] as const;

const projects = [
  { title: "Projet signature", meta: "Discipline · Lieu · Année" },
  { title: "Transformation", meta: "Discipline · Lieu · Année" },
  { title: "Recherche appliquée", meta: "Discipline · Lieu · Année" },
] as const;

export default function HomePage() {
  return (
    <>
      <header className="site-header shell">
        <a className="brand" href="#contenu" aria-label={`${SITE.name}, accueil`}>{SITE.name}</a>
        <nav aria-label="Navigation principale">
          <a href="#expertises">Expertises</a>
          <a href="#projets">Projets</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="contenu" tabIndex={-1}>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Studio indépendant · __PROJECT_NAME__</p>
            <h1 id="hero-title">Une pratique précise, du concept à la réalisation.</h1>
            <p className="lead">Exprimez ici le point de vue du studio, les disciplines réunies et le type de projet recherché.</p>
            <div className="actions">
              <a className="button" href="#projets">Voir les projets</a>
              <a className="button secondary" href="#contact">Parler d’une collaboration</a>
            </div>
          </div>
        </section>

        <section className="section shell" id="expertises" aria-labelledby="expertises-title">
          <div className="section-heading">
            <p className="eyebrow">Expertises</p>
            <h2 id="expertises-title">Une réponse cohérente à chaque échelle.</h2>
          </div>
          <div className="grid">
            {disciplines.map((discipline) => (
              <article className="card" key={discipline.title}>
                <h3>{discipline.title}</h3>
                <p>{discipline.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section shell" id="projets" aria-labelledby="projects-title">
          <div className="section-heading">
            <p className="eyebrow">Sélection</p>
            <h2 id="projects-title">Projets choisis</h2>
          </div>
          <div className="grid">
            {projects.map((project, index) => (
              <article className="card" key={project.title}>
                <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{project.title}</h3>
                <p>{project.meta}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section shell" aria-labelledby="method-title">
          <div className="section-heading">
            <p className="eyebrow">Méthode</p>
            <h2 id="method-title">Observer, concevoir, éprouver, livrer.</h2>
            <p className="lead">Remplacez cette phrase par une méthode courte et crédible, reliée aux attentes concrètes du commanditaire.</p>
          </div>
        </section>

        <section className="cta shell" id="contact" aria-labelledby="contact-title">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Construisons un projet qui tient dans le temps.</h2>
          <ProjectInquiryForm />
        </section>
      </main>
    </>
  );
}
