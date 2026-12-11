import { WaitlistForm } from "@/app/components/waitlist-form";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { LAUNCH } from "@/content/site";

export const metadata = pageMetadata("/inscription");

export default function WaitlistPage() {
  return (
    <>
      <SiteHeader current="/inscription" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Liste d’attente</p>
          <h1>Soyez prévenu du lancement</h1>
          <p className="lead">Lancement prévu : {LAUNCH.date}. Une seule information est nécessaire : votre adresse e-mail.</p>
        </div>
        <section className="cta" id="liste-attente" aria-labelledby="liste-attente-title">
          <h2 id="liste-attente-title">Rejoindre la liste d’attente</h2>
          <WaitlistForm />
        </section>
      </main>
    </>
  );
}