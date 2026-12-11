import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Page introuvable", robots: { index: false, follow: false } };
export default function NotFound() {
  return (
    <main className="legal-page shell" id="contenu" tabIndex={-1}>
      <p className="eyebrow">Erreur 404</p>
      <h1>Page introuvable</h1>
      <p className="lead">Cette page n’existe pas ou a été déplacée.</p>
      <Link className="button" href="/">Retour à l’accueil</Link>
    </main>
  );
}
