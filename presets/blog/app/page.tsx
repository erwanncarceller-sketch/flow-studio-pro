import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { POSTS, formatDate } from "@/content/posts";
import { pageMetadata } from "@/content/pages";

const base = pageMetadata("/");
export const metadata: Metadata = { ...base, alternates: { ...base.alternates, types: { "application/rss+xml": "/feed.xml" } } };

const latest = POSTS.slice(0, 3).map((post) => ({
  title: post.title,
  text: `${formatDate(post.date)}. ${post.description}`,
  href: `/articles/${post.slug}`,
  linkLabel: "Lire l’article"
}));

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Blog · __PROJECT_NAME__</p>
          <h1>Un blog qui prend le temps.</h1>
          <p className="lead">Remplacez cette phrase par le sujet du blog et ce que le lecteur y gagne. <Link href="/articles">Voir tous les articles</Link>.</p>
        </div>
        <SectionBlock id="derniers" title="Derniers articles">
          <CardGrid items={latest} />
        </SectionBlock>
      </main>
    </>
  );
}