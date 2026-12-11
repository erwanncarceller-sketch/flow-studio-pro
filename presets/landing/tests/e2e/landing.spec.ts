import { expect, test } from "@playwright/test";

test("l'accueil mène à l'inscription et aux tarifs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Rejoindre la liste d’attente" }).click();
  await expect(page).toHaveURL(/\/inscription$/);
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Voir les tarifs" }).first().click();
  await expect(page).toHaveURL(/\/tarifs$/);
});

test("le formulaire refuse une adresse invalide puis l'absence d'accord, au clavier", async ({ page }) => {
  await page.goto("/inscription");
  const email = page.getByLabel(/^E-mail/);
  await email.fill("pas-une-adresse");
  await email.press("Enter");
  await expect(page.locator("#waitlist-error")).toContainText("adresse e-mail valide");
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await email.fill("prenom@example.org");
  await email.press("Enter");
  await expect(page.locator("#waitlist-error")).toContainText("Cochez la case");
  await expect(page.getByRole("checkbox")).toBeFocused();
  await expect(page.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
});

test("une inscription valide ouvre la messagerie avec la demande préremplie", async ({ page }) => {
  await page.goto("/inscription");
  // Chromium sans interface ignore la navigation mailto: ; la page reste affichée avec son message.
  await page.getByLabel(/^E-mail/).fill("prenom@example.org");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Rejoindre la liste d’attente" }).click();
  await expect(page.getByRole("status").filter({ hasText: "messagerie" })).toBeVisible();
  await expect(page.locator("#waitlist-error")).toHaveText("");
});