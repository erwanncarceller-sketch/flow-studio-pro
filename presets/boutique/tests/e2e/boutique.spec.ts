import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CATEGORIES, PRODUCTS, formatPrice, getProduct } from "../../content/products";
import { normalize, searchProducts } from "../../content/search";
import { SHOP } from "../../content/site";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const CART_KEY = "__PROJECT_SLUG__:panier:v1";
const expensive = [...PRODUCTS].sort((a, b) => b.priceCents - a.priceCents)[0];
const cheap = [...PRODUCTS].sort((a, b) => a.priceCents - b.priceCents)[0];

async function cardNames(page: Page): Promise<string[]> {
  return (await page.locator(".shop-catalogue .shop-card h3").allTextContents()).map((name) => name.trim());
}

async function seedCart(page: Page, lines: unknown) {
  await page.goto("/");
  await page.evaluate(([key, value]) => window.localStorage.setItem(key, value), [CART_KEY, typeof lines === "string" ? lines : JSON.stringify(lines)]);
}

/** Champ de recherche de l'en-tête ; sur mobile, il faut d'abord déplier la barre. */
async function searchBox(page: Page) {
  const toggle = page.locator(".shop-search__toggle");
  if (await toggle.isVisible()) await toggle.click();
  const input = page.getByRole("combobox", { name: "Rechercher un produit" });
  await expect(input).toBeVisible();
  return input;
}

test.describe("données du catalogue", () => {
  test("slugs uniques, prix et catégories valides", () => {
    const slugs = PRODUCTS.map((product) => product.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const product of PRODUCTS) {
      expect(product.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(Number.isInteger(product.priceCents) && product.priceCents > 0).toBe(true);
      expect(CATEGORIES.map((category) => category.id)).toContain(product.category);
      expect(product.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  test("le seuil de livraison offerte est atteignable et utile", () => {
    expect(PRODUCTS.some((product) => product.priceCents >= SHOP.freeShippingFromCents)).toBe(true);
    expect(PRODUCTS.some((product) => product.priceCents < SHOP.freeShippingFromCents)).toBe(true);
  });

  test("la recherche ignore casse et accents, et exige tous les mots", () => {
    expect(normalize("Tasse en GRÈS")).toBe("tasse en gres");
    expect(searchProducts("GRES").map((product) => product.slug)).toContain("tasse-gres");
    expect(searchProducts("zzzz")).toEqual([]);
    expect(searchProducts("   ")).toEqual([]);
    const first = PRODUCTS[0];
    expect(searchProducts(first.name)[0]?.slug).toBe(first.slug);
  });
});

test.describe("catalogue", () => {
  test("affiche tous les produits", async ({ page }) => {
    await page.goto("/boutique");
    await expect(page.locator(".shop-catalogue .shop-card")).toHaveCount(PRODUCTS.length);
    await expect(page.locator(".shop-catalogue__count")).toHaveText(`${PRODUCTS.length} produits`);
  });

  for (const category of CATEGORIES) {
    test(`filtre : ${category.label}`, async ({ page }) => {
      await page.goto("/boutique");
      const button = page.getByRole("button", { name: category.label, exact: true });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      const expected = PRODUCTS.filter((product) => product.category === category.id);
      await expect(page.locator(".shop-catalogue .shop-card")).toHaveCount(expected.length);
      expect((await cardNames(page)).sort()).toEqual(expected.map((product) => product.name).sort());
    });
  }

  test("tri par prix", async ({ page }) => {
    await page.goto("/boutique");
    const sort = page.getByLabel("Trier par");
    const prices = async () => (await cardNames(page)).map((name) => PRODUCTS.find((product) => product.name === name)?.priceCents ?? -1);
    await sort.selectOption("prix-asc");
    const ascending = await prices();
    expect(ascending).toEqual([...ascending].sort((a, b) => a - b));
    expect(ascending).not.toContain(-1);
    await sort.selectOption("prix-desc");
    const descending = await prices();
    expect(descending).toEqual([...descending].sort((a, b) => b - a));
  });

  test("la recherche par l'adresse filtre et s'efface", async ({ page }) => {
    const term = "carnet";
    await page.goto(`/boutique?q=${term}`);
    await expect(page.locator(".shop-catalogue .shop-card")).toHaveCount(searchProducts(term).length);
    await expect(page.getByText(`Résultats pour « ${term} »`)).toBeVisible();
    await page.getByRole("link", { name: "Effacer la recherche" }).click();
    await expect(page).toHaveURL(/\/boutique$/);
    await expect(page.locator(".shop-catalogue .shop-card")).toHaveCount(PRODUCTS.length);
  });

  test("une recherche sans résultat le dit clairement", async ({ page }) => {
    await page.goto("/boutique?q=zzzz");
    await expect(page.getByText("Aucun produit ne correspond à « zzzz »")).toBeVisible();
    await expect(page.locator(".shop-catalogue__count")).toHaveText("0 produit");
  });
});

test.describe("barre de recherche", () => {
  test("suggestions au clavier puis ouverture de la fiche", async ({ page }) => {
    const target = PRODUCTS[0];
    await page.goto("/");
    const input = await searchBox(page);
    await input.fill(target.name);
    const listbox = page.getByRole("listbox", { name: "Suggestions" });
    await expect(listbox).toBeVisible();
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await input.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-activedescendant", `site-search-listbox-${target.slug}`);
    await input.press("Enter");
    await page.waitForURL(`**/boutique/${target.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(target.name);
  });

  test("Échap ferme, Entrée sans sélection ouvre la boutique filtrée", async ({ page }) => {
    await page.goto("/panier");
    const input = await searchBox(page);
    await input.fill("carnet");
    await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeVisible();
    await input.press("Escape");
    await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeHidden();
    await input.press("Enter");
    await page.waitForURL(/\/boutique\?q=carnet$/);
  });

  test("les suggestions ouvertes restent accessibles", async ({ page }) => {
    await page.goto("/boutique");
    const input = await searchBox(page);
    await input.fill("a");
    await input.fill(PRODUCTS[1].name.split(" ")[0]);
    await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeVisible();
    await input.press("ArrowDown");
    const results = await new AxeBuilder({ page }).include(".shop-header").withTags(tags).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });
});

test.describe("fiches produit", () => {
  for (const product of PRODUCTS) {
    test(`fiche ${product.slug}`, async ({ page }) => {
      const response = await page.goto(`/boutique/${product.slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(product.name);
      await expect(page.locator(".shop-product__price")).toHaveText(formatPrice(product.priceCents));
      const canonical = new URL((await page.locator('link[rel="canonical"]').getAttribute("href")) ?? "", "http://invalide");
      expect(canonical.pathname).toBe(`/boutique/${product.slug}`);
      await expect(page.getByRole("button", { name: /Ajouter au panier/ })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  }

  test("un produit inconnu renvoie 404", async ({ page }) => {
    const response = await page.goto("/boutique/inexistant");
    expect(response?.status()).toBe(404);
  });

  test("depuis la boutique, la fiche s'ouvre en haut de page", async ({ page }) => {
    await page.goto("/boutique");
    const links = page.locator(".shop-catalogue .shop-card__link");
    const link = links.nth((await links.count()) - 1);
    await link.scrollIntoViewIfNeeded();
    const target = (await link.getAttribute("href")) ?? "";
    await link.click();
    await page.waitForURL(`**${target}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 }).toBeLessThanOrEqual(2);
  });
});

test.describe("panier", () => {
  test("vide par défaut", async ({ page }) => {
    await page.goto("/panier");
    await expect(page.getByText("Votre panier est vide.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Panier, 0 article" })).toBeVisible();
  });

  test("ajout au clavier, persistance, quantité et suppression", async ({ page }) => {
    await page.goto(`/boutique/${cheap.slug}`);
    const add = page.getByRole("button", { name: /Ajouter au panier/ });
    await add.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".shop-add__status")).toHaveText("Ajouté au panier");
    await expect(page.getByRole("link", { name: "Panier, 1 article" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("link", { name: "Panier, 1 article" })).toBeVisible();
    await page.getByRole("link", { name: /^Panier, / }).click();
    await expect(page).toHaveURL(/\/panier$/);
    await page.getByRole("button", { name: `Augmenter la quantité de ${cheap.name}` }).click();
    await expect(page.getByRole("link", { name: "Panier, 2 articles" })).toBeVisible();
    await expect(page.locator(".shop-cart-line__total")).toHaveText(formatPrice(cheap.priceCents * 2));
    await page.getByRole("button", { name: `Retirer ${cheap.name}` }).click();
    await expect(page.getByText("Votre panier est vide.")).toBeVisible();
  });

  test("la quantité est plafonnée", async ({ page }) => {
    await seedCart(page, [{ slug: cheap.slug, qty: SHOP.maxQuantity }]);
    await page.goto("/panier");
    await expect(page.getByRole("button", { name: /Augmenter la quantité/ })).toBeDisabled();
  });

  test("livraison offerte au-dessus du seuil, payante en dessous", async ({ page }) => {
    const freeQty = Math.ceil(SHOP.freeShippingFromCents / expensive.priceCents);
    await seedCart(page, [{ slug: expensive.slug, qty: Math.min(freeQty, SHOP.maxQuantity) }]);
    await page.goto("/panier");
    await expect(page.locator(".shop-cart__summary dl > div").filter({ hasText: "Livraison" })).toContainText("Offerte");
    expect(cheap.priceCents).toBeLessThan(SHOP.freeShippingFromCents);
    await seedCart(page, [{ slug: cheap.slug, qty: 1 }]);
    await page.goto("/panier");
    await expect(page.locator(".shop-cart__total dd")).toHaveText(formatPrice(cheap.priceCents + SHOP.flatShippingCents));
  });

  test("la validation n'enregistre rien et le dit", async ({ page }) => {
    await seedCart(page, [{ slug: cheap.slug, qty: 1 }]);
    await page.goto("/panier");
    await page.getByRole("button", { name: "Valider la commande" }).click();
    await expect(page.locator(".shop-cart__status")).toHaveText(SHOP.checkoutNotice);
  });

  test("le panier rempli est accessible", async ({ page }) => {
    await seedCart(page, [{ slug: cheap.slug, qty: 2 }, { slug: expensive.slug, qty: 1 }]);
    await page.goto("/panier");
    await expect(page.locator(".shop-cart-line")).toHaveCount(2);
    const results = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });

  test("un stockage corrompu donne un panier vide sans erreur", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const corrupt of ["{pas du json", "{\"a\":1}", JSON.stringify([{ slug: "inconnu", qty: 1 }, { slug: cheap.slug, qty: 999 }, null, 3])]) {
      await seedCart(page, corrupt);
      await page.goto("/panier");
      await expect(page.getByText("Votre panier est vide.")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});

test("aucune requête hors origine", async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? "http://localhost:3100").origin;
  const foreign: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("data:") || url.startsWith("blob:")) return;
    if (new URL(url).origin !== origin) foreign.push(url);
  });
  for (const route of ["/", "/boutique", `/boutique/${cheap.slug}`, "/panier"]) await page.goto(route);
  expect(foreign).toEqual([]);
  expect(getProduct(cheap.slug)).toBeTruthy();
});
