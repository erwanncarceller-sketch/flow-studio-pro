import { CardGrid } from "@/app/components/patterns/card-grid";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { POSTS, formatDate } from "@/content/posts";
import { pageMetadata } from "@/content/pages";

export const metadata = pageMetadata("/articles");

const items = POSTS.map((post) => ({
  title: post.title,
  text: `${formatDate(post.date)}. ${post.description}`,
  href: `/articles/${post.slug}`,
  linkLabel: "Lire l’article"
}));

export default function ArticlesPage() {
  return (
    <>
      <SiteHeader current="/articles" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Articles</p>
          <h1>Tous les articles</h1>
          <p className="lead">Du plus récent au plus ancien. Le flux RSS est disponible sur la page À propos.</p>
        </div>
        <SectionBlock id="liste" title="Publications">
          <CardGrid items={items} />
        </SectionBlock>
      </main>
    </>
  );
}