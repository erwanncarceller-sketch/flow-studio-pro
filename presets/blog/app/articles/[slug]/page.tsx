import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/site-header";
import { POSTS, findPost, formatDate } from "@/content/posts";
import { SITE } from "@/content/site";
import "../article.css";

// Un slug absent du registre renvoie la page 404 du site.
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) return {};
  const url = `/articles/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: `${post.title} | ${SITE.name}`, description: post.description, url, publishedTime: post.date }
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();
  const { default: Content } = await post.load();
  return (
    <>
      <SiteHeader current="/articles" />
      <main id="contenu" tabIndex={-1} className="shell">
        <article className="section">
          <header className="section-heading">
            <p className="eyebrow article-meta">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </p>
            <h1>{post.title}</h1>
            <p className="lead">{post.description}</p>
          </header>
          <div className="article-body">
            <Content />
          </div>
        </article>
      </main>
    </>
  );
}