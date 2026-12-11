import { CardGrid } from "@/app/components/patterns/card-grid";
import { FaqAccordion } from "@/app/components/patterns/faq-accordion";
import { HeroSplit } from "@/app/components/patterns/hero-split";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { TestimonialsGrid } from "@/app/components/patterns/testimonials-grid";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { LAUNCH } from "@/content/site";

export const metadata = pageMetadata("/");

const problems = [
  { title: "Le constat", text: "Décrivez en une phrase le problème que vivent vos futurs clients aujourd’hui." },
  { title: "Ce qu’il coûte", text: "Chiffrez le temps, l’argent ou l’énergie perdus, avec une source vérifiable." },
  { title: "Votre réponse", text: "Expliquez comment le produit règle ce problème, sans jargon." }
] as const;

const features = [
  { title: "Fonctionnalité 1", text: "Le bénéfice concret pour l’utilisateur, pas la technique." },
  { title: "Fonctionnalité 2", text: "Le bénéfice concret pour l’utilisateur, pas la technique." },
  { title: "Fonctionnalité 3", text: "Le bénéfice concret pour l’utilisateur, pas la technique.", href: "/tarifs", linkLabel: "Voir les tarifs" }
] as const;

// N'afficher que des retours réels, avec l'accord de leurs auteurs.
const testimonials = [
  { quote: "Retour réel d’un testeur à insérer ici, avec son accord.", author: "Testeur 1", role: "Rôle ou entreprise" },
  { quote: "Retour réel d’un testeur à insérer ici, avec son accord.", author: "Testeur 2", role: "Rôle ou entreprise" }
] as const;

const questions = [
  { question: "Quand a lieu le lancement ?", answer: `Date prévue : ${LAUNCH.date}. Les inscrits sont prévenus en premier.` },
  { question: "Que gagne-t-on à s’inscrire ?", answer: LAUNCH.offer },
  { question: "Comment se désinscrire ?", answer: "Répondez simplement à n’importe quel message reçu : votre adresse est retirée de la liste." }
] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1}>
        <HeroSplit
          eyebrow={`__PROJECT_NAME__ · lancement : ${LAUNCH.date}`}
          title="Le produit qui règle enfin ce problème."
          lead="Remplacez cette phrase par la promesse du produit, pour qui il est fait et ce qui change dès le premier jour."
          primaryAction={{ href: "/inscription", label: "Rejoindre la liste d’attente" }}
          secondaryAction={{ href: "/tarifs", label: "Voir les tarifs" }}
        />
        <div className="shell">
          <SectionBlock id="probleme" eyebrow="Pourquoi" title="Un problème réel, une réponse simple.">
            <CardGrid items={problems} />
          </SectionBlock>
          <SectionBlock id="fonctionnalites" eyebrow="Fonctionnalités" title="Ce que le produit fait pour vous.">
            <CardGrid items={features} />
          </SectionBlock>
          <SectionBlock id="temoignages" eyebrow="Premiers retours" title="Ils l’ont essayé." tone="surface">
            <TestimonialsGrid items={testimonials} />
          </SectionBlock>
          <SectionBlock id="questions" title="Questions fréquentes">
            <FaqAccordion items={questions} />
          </SectionBlock>
        </div>
      </main>
    </>
  );
}