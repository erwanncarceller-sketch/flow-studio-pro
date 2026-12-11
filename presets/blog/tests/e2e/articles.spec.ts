import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { POSTS } from "../../content/posts";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const post of POSTS) {
  test.describe(`/articles/${post.slug}`, () => {
    test("métadonnées propres à l’article et un seul h1", async ({ page }) => {
      const response = await page.goto(`/articles/${post.slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: post.title })).toHaveCount(1);
      expect(await page.title()).toContain(post.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", post.description);
      const canonical = new URL((await page.locator('link[rel="canonical"]').getAttribute("href")) ?? "", "http://invalide");
      expect(canonical.pathname).toBe(`/articles/${post.slug}`);
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    });
    test("aucune violation axe WCAG 2.2 AA", async ({ page }) => {
      await page.goto(`/articles/${post.slug}`);
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
    test("pas de défilement horizontal", async ({ page }) => {
      await page.goto(`/articles/${post.slug}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test("la liste mène réellement à chaque article", async ({ page }) => {
  for (const post of POSTS) {
    await page.goto("/articles");
    await page.locator(`a[href="/articles/${post.slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/articles/${post.slug}$`));
    await expect(page.getByRole("heading", { level: 1, name: post.title })).toBeVisible();
  }
});

test("un article inconnu renvoie la page 404", async ({ page }) => {
  const response = await page.goto("/articles/inexistant");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
});

test("le flux RSS est un XML valide qui liste chaque article", async ({ request }) => {
  const response = await request.get("/feed.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const body = await response.text();
  expect(body).toContain('<rss version="2.0"');
  for (const post of POSTS) {
    expect(body).toContain(`/articles/${post.slug}</link>`);
    expect(body).toContain(`<title>${post.title}</title>`);
  }
});