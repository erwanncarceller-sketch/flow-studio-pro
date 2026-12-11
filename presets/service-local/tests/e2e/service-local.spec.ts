import { expect, test } from "@playwright/test";
import { BUSINESS, SITE } from "../../content/site";

for (const route of ["/", "/horaires"]) {
  test(`${route} affiche les horaires des 7 jours dans un tableau`, async ({ page }) => {
    await page.goto(route);
    const table = page.getByRole("table");
    await expect(table).toBeVisible();
    await expect(table.getByRole("rowheader")).toHaveCount(BUSINESS.hours.length);
    for (const { day, slots } of BUSINESS.hours) {
      const row = table.getByRole("row", { name: new RegExp(`^${day}`) });
      if (slots.length === 0) await expect(row).toContainText("Fermé");
      else await expect(row.locator("time")).toHaveCount(slots.length * 2);
    }
  });
}

test("la page contact donne les coordonnées actionnables et le formulaire", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator(`a[href="mailto:${SITE.email}"]`).first()).toBeVisible();
  await expect(page.locator("address")).toBeVisible();
  // Sans numéro renseigné, aucun lien tel: vide n'est rendu.
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(BUSINESS.phone.tel ? 1 : 0);
  await expect(page.locator("#demande form")).toBeVisible();
});

test("l'accueil mène aux horaires et au contact", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Horaires et accès" }).first().click();
  await expect(page).toHaveURL(/\/horaires$/);
  await page.goto("/");
  await page.getByRole("link", { name: "Nous contacter" }).click();
  await expect(page).toHaveURL(/\/contact$/);
});