import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("le projet reste noindex par défaut", async () => {
  const environment = await readFile(".env.example", "utf8");
  assert.match(environment, /NEXT_PUBLIC_SITE_INDEXABLE=false/);
});

test("les métadonnées utilisent la configuration du site", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");
  assert.match(layout, /SITE\.description/);
  assert.match(layout, /indexable/);
});

test("le socle légal est présent sur toutes les pages", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");
  const footer = await readFile("app/components/site-footer.tsx", "utf8");
  const legalNotice = await readFile("app/mentions-legales/page.tsx", "utf8");
  const privacy = await readFile("app/confidentialite/page.tsx", "utf8");
  const legalContent = await readFile("content/legal.ts", "utf8");

  assert.match(layout, /<SiteFooter \/>/);
  assert.match(footer, /\/mentions-legales/);
  assert.match(footer, /\/confidentialite/);
  assert.match(legalNotice, /Direction de la publication/);
  assert.match(legalNotice, /Hébergement/);
  assert.match(privacy, /Cookies et traceurs/);
  assert.match(legalContent, /usesConsentRequiredTrackers: false/);
});

test("un contrôle de publication bloque les valeurs provisoires", async () => {
  const packageJson = JSON.parse(await readFile("package.json", "utf8"));
  const releaseCheck = await readFile("scripts/release-check.mjs", "utf8");
  const rules = await readFile("scripts/secret-rules.mjs", "utf8");

  assert.match(packageJson.scripts["release:check"], /release-check\.mjs/);
  assert.match(releaseCheck, /placeholderPatterns/);
  assert.match(rules, /À compléter/);
  assert.match(rules, /contact@example/);
});

test("les en-têtes de sécurité sont déclarés", async () => {
  const config = await readFile("next.config.ts", "utf8");
  for (const header of ["Content-Security-Policy", "Strict-Transport-Security", "Cross-Origin-Opener-Policy", "Cross-Origin-Resource-Policy"]) {
    assert.match(config, new RegExp(`key: "${header}"`));
  }
  assert.match(config, /frame-ancestors 'none'/);
  assert.match(config, /object-src 'none'/);
  assert.doesNotMatch(config, /script-src[^\n]*\*/);
});
test("socle SEO et accessibilité présent", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");
  const form = await readFile("app/components/project-inquiry-form.tsx", "utf8");
  const robots = await readFile("app/robots.ts", "utf8");
  assert.match(layout, /skip-link/);
  assert.match(layout, /data-scroll-behavior="smooth"/);
  assert.match(form, /aria-describedby/);
  assert.match(robots, /NEXT_PUBLIC_SITE_INDEXABLE/);
  for (const file of ["app/sitemap.ts", "app/not-found.tsx", "app/icon.svg", "app/opengraph-image.tsx", "public/ASSETS.md"]) {
    await access(file);
  }
});
test("aucun jeton de génération ne subsiste", async () => {
  try {
    await access(".factory.json");
  } catch {
    return;
  }

  const files = ["package.json", "README.md", "PROJECT.md", "content/site.ts", "app/page.tsx"];
  const unresolvedToken = /__[A-Z0-9_]+__/;
  for (const file of files) {
    const content = await readFile(file, "utf8");
    assert.doesNotMatch(content, unresolvedToken);
  }
});
