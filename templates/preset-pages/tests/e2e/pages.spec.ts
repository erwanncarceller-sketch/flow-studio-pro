import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES } from "../../content/pages";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const entry of PAGES) {
  test.describe(entry.route, () => {
    test("un seul h1, un titre et une description propres", async ({ page }) => {
      const response = await page.goto(entry.route);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      expect(await page.title()).toContain(entry.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", entry.description);
      const canonical = new URL((await page.locator('link[rel="canonical"]').getAttribute("href")) ?? "", "http://invalide");
      expect(canonical.pathname).toBe(entry.route);
    });
    test("aucune violation axe WCAG 2.2 AA", async ({ page }) => {
      await page.goto(entry.route);
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
    test("pas de défilement horizontal", async ({ page }) => {
      await page.goto(entry.route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test("les titres de page sont distincts", async ({ page }) => {
  const titles = new Set<string>();
  for (const entry of PAGES) {
    await page.goto(entry.route);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(PAGES.length);
});

test("la navigation mène réellement à chaque page", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Navigation principale" });
  for (const entry of PAGES.filter((item) => item.nav)) {
    await navigation.getByRole("link", { name: entry.label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${entry.route}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(navigation.getByRole("link", { name: entry.label, exact: true })).toHaveAttribute("aria-current", "page");
  }
});

test("une route inconnue renvoie la page 404 sans indexation", async ({ page }) => {
  const parent = PAGES.find((item) => item.route !== "/")?.route ?? "";
  const response = await page.goto(`${parent}/inexistante`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
  const robots = await page.locator('meta[name="robots"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute("content") ?? ""));
  expect(robots.length).toBeGreaterThan(0);
  for (const content of robots) expect(content).toMatch(/noindex/);
});
