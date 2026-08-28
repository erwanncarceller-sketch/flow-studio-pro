import { SITE } from "@/content/site";

export default function HomePage() {
  return (
    <main className="shell simple-page">
      <p className="eyebrow">Nouveau projet</p>
      <h1>{SITE.name}</h1>
      <p className="lead">Remplacez ce contenu par une promesse précise, crédible et utile à votre public.</p>
    </main>
  );
}
