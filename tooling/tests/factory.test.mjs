import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createProject, factoryRoot, validateSlug } from "../lib/factory-core.mjs";

test("valide les slugs sûrs", () => {
  assert.doesNotThrow(() => validateSlug("cabinet-martin"));
  assert.throws(() => validateSlug("Cabinet Martin"));
  assert.throws(() => validateSlug("../ailleurs"));
});

test("génère un projet marketing autonome", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "atelier-test");

  try {
    const result = await createProject({
      slug: "atelier-test",
      name: "Atelier Test",
      preset: "marketing",
      target: destination
    });

    assert.equal(result.destination, destination);
    const packageJson = JSON.parse(await readFile(path.join(destination, "package.json"), "utf8"));
    assert.equal(packageJson.name, "atelier-test");
    assert.equal(packageJson.scripts.preview, "next start");

    const gitHead = await readFile(path.join(destination, ".git/HEAD"), "utf8");
    assert.match(gitHead, /refs\/heads\/main/);

    const page = await readFile(path.join(destination, "app/page.tsx"), "utf8");
    assert.match(page, /Atelier Test/);
    assert.doesNotMatch(page, /__PROJECT_/);

    const footer = await readFile(path.join(destination, "app/components/site-footer.tsx"), "utf8");
    const legalNotice = await readFile(path.join(destination, "app/mentions-legales/page.tsx"), "utf8");
    const privacy = await readFile(path.join(destination, "app/confidentialite/page.tsx"), "utf8");
    assert.match(footer, /Mentions légales/);
    assert.match(footer, /Confidentialité/);
    assert.match(legalNotice, /Direction de la publication/);
    assert.match(privacy, /Cookies et traceurs/);
    await assert.rejects(access(path.join(destination, "node_modules")));
    await assert.rejects(access(path.join(destination, ".next")));

    await assert.rejects(
      createProject({ slug: "atelier-test", preset: "minimal", target: destination }),
      /existe déjà/
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("génère le preset portfolio", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "studio-nord");

  try {
    await createProject({ slug: "studio-nord", name: "Studio Nord", preset: "portfolio", target: destination });
    const page = await readFile(path.join(destination, "app/projets/page.tsx"), "utf8");
    assert.match(page, /Projets sélectionnés/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("génère le preset studio", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "atelier-collectif");

  try {
    await createProject({ slug: "atelier-collectif", name: "Atelier Collectif", preset: "studio", target: destination });
    const page = await readFile(path.join(destination, "app/page.tsx"), "utf8");
    assert.match(page, /Une pratique précise/);
    const expertises = await readFile(path.join(destination, "app/expertises/page.tsx"), "utf8");
    assert.match(expertises, /id="disciplines"/);
    await access(path.join(destination, "app/contact/page.tsx"));
    assert.doesNotMatch(page, /__PROJECT_/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("génère le preset minimal", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "site-minimal");

  try {
    await createProject({ slug: "site-minimal", name: "Site Minimal", preset: "minimal", target: destination });
    const page = await readFile(path.join(destination, "app/page.tsx"), "utf8");
    const siteContent = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.match(page, /SITE\.name/);
    assert.match(siteContent, /Site Minimal/);
    assert.doesNotMatch(page, /__PROJECT_/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("refuse un preset inconnu sans rien créer", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "preset-faux");
  try {
    await assert.rejects(createProject({ slug: "preset-faux", preset: "inexistant", target: destination }), /Preset inconnu/);
    await assert.rejects(access(destination));
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("n’écrase ni ne supprime une destination existante", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "deja-la");
  try {
    await mkdir(destination);
    await writeFile(path.join(destination, "travail.txt"), "contenu local\n", "utf8");
    await assert.rejects(createProject({ slug: "deja-la", preset: "minimal", target: destination }), /existe déjà/);
    assert.equal(await readFile(path.join(destination, "travail.txt"), "utf8"), "contenu local\n");
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("refuse une destination située dans l’usine", async () => {
  await assert.rejects(createProject({ slug: "interne", preset: "minimal", target: path.join(factoryRoot, "interne") }), /hors de l’usine/);
  await assert.rejects(createProject({ slug: "racine", preset: "minimal", target: factoryRoot }), /hors de l’usine/);
  if (process.platform === "win32") {
    await assert.rejects(createProject({ slug: "casse", preset: "minimal", target: path.join(factoryRoot.toUpperCase(), "casse") }), /hors de l’usine/);
  }
  await assert.rejects(access(path.join(factoryRoot, "interne")));
});

test("retire uniquement le dossier créé si Git échoue et explique pourquoi", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "sans-git");
  const voisin = path.join(temporaryRoot, "voisin.txt");
  try {
    await writeFile(voisin, "à garder\n", "utf8");
    const isolatedPath = path.dirname(process.execPath);
    const result = spawnSync(process.execPath, [path.join(factoryRoot, "tooling/factory.mjs"), "create", "sans-git", "--preset", "minimal", "--target", destination], {
      encoding: "utf8",
      env: { ...process.env, PATH: isolatedPath, Path: isolatedPath }
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Git n’a pas pu être initialisé \(git est introuvable/);
    await assert.rejects(access(destination));
    assert.equal(await readFile(voisin, "utf8"), "à garder\n");
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("la CLI rejette une option inconnue", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "option");
  try {
    const result = spawnSync(process.execPath, [path.join(factoryRoot, "tooling/factory.mjs"), "create", "option", "--presett", "marketing", "--target", destination], { encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Option inconnue : --presett/);
    await assert.rejects(access(destination));
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("catalogue, disque et configuration décrivent les mêmes presets", async () => {
  const config = JSON.parse(await readFile(path.join(factoryRoot, "factory.config.json"), "utf8"));
  const assets = JSON.parse(await readFile(path.join(factoryRoot, "catalog/assets.json"), "utf8")).assets;
  const presetDirectories = (await readdir(path.join(factoryRoot, "presets"), { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const presetAssets = assets.filter((asset) => asset.type === "preset");

  assert.ok(config.presets.includes(config.defaultPreset));
  assert.deepEqual(config.presets.filter((preset) => preset !== "minimal").sort(), presetDirectories);
  assert.deepEqual(presetAssets.map((asset) => asset.path).sort(), presetDirectories.map((name) => `presets/${name}`));
  for (const name of presetDirectories) await access(path.join(factoryRoot, "presets", name, "preset.json"));
  for (const asset of assets) await access(path.join(factoryRoot, asset.path));
  const skills = (await readdir(path.join(factoryRoot, "skills"), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => `skills/${entry.name}`).sort();
  assert.deepEqual(assets.filter((asset) => asset.type === "skill").map((asset) => asset.path).sort(), skills);
});

test("protège les briefs privés et expose le workflow aux agents", async () => {
  const skill = await readFile(path.join(factoryRoot, "skills/create-site-from-brief/SKILL.md"), "utf8");
  const githubSkill = await readFile(path.join(factoryRoot, "skills/publish-project-to-github/SKILL.md"), "utf8");
  const auditSkill = await readFile(path.join(factoryRoot, "skills/audit-existing-site/SKILL.md"), "utf8");
  const deploySkill = await readFile(path.join(factoryRoot, "skills/deploy-project-to-vercel/SKILL.md"), "utf8");
  const learningSkill = await readFile(path.join(factoryRoot, "skills/review-factory-learning/SKILL.md"), "utf8");
  const cursorCommand = await readFile(path.join(factoryRoot, ".cursor/commands/create-site-from-brief.md"), "utf8");
  const githubCursorCommand = await readFile(path.join(factoryRoot, ".cursor/commands/publish-to-github.md"), "utf8");
  const projectIgnore = await readFile(path.join(factoryRoot, "templates/base-next/.gitignore"), "utf8");

  assert.match(skill, /Transforme un brief client/);
  assert.doesNotMatch(skill, /\[TODO/);
  assert.doesNotMatch(githubSkill, /\[TODO/);
  assert.match(githubSkill, /dépôt GitHub \*\*privé\*\*/);
  assert.match(githubSkill, /gh api user --jq \.login/);
  assert.match(auditSkill, /UX, son UI/);
  assert.match(deploySkill, /\.vercel\/project\.json/);
  assert.match(learningSkill, /deux preuves distinctes/i);
  assert.match(cursorCommand, /Ne déploie rien/);
  assert.match(githubCursorCommand, /Ne crée jamais de dépôt public/);
  assert.match(projectIgnore, /\*\.private\.md/);
  assert.match(projectIgnore, /docs\/private\//);
});
test("chaque preset multi-pages se génère avec ses pages, son thème, ses patterns et sans manifeste copié", async () => {
  const config = JSON.parse(await readFile(path.join(factoryRoot, "factory.config.json"), "utf8"));
  for (const preset of config.presets.filter((name) => name !== "minimal")) {
    const manifest = JSON.parse(await readFile(path.join(factoryRoot, "presets", preset, "preset.json"), "utf8"));
    const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
    const destination = path.join(temporaryRoot, `site-${preset}`);
    try {
      const result = await createProject({ slug: `site-${preset}`, preset, target: destination, initializeGit: false });
      assert.equal(result.theme, manifest.theme);
      assert.deepEqual(result.patterns, manifest.patterns);
      await assert.rejects(access(path.join(destination, "preset.json")));
      const pages = await readFile(path.join(destination, "content/pages.ts"), "utf8");
      const sitemap = await readFile(path.join(destination, "app/sitemap.ts"), "utf8");
      assert.match(sitemap, /PAGES/);
      assert.doesNotMatch(pages, /__[A-Z_]+__/);
      for (const page of manifest.pages) {
        assert.ok(pages.includes(JSON.stringify(page.title)), `${preset} : titre ${page.route} absent de content/pages.ts`);
        await access(path.join(destination, page.route === "/" ? "app/page.tsx" : `app${page.route}/page.tsx`));
      }
      for (const id of manifest.patterns) await access(path.join(destination, "app/components/patterns", `${id}.tsx`));
      const lock = JSON.parse(await readFile(path.join(destination, "patterns.lock.json"), "utf8"));
      for (const id of manifest.patterns) assert.ok(lock.patterns[id], `${preset} : ${id} absent de patterns.lock.json`);
      await access(path.join(destination, "tests/e2e/pages.spec.ts"));
    } finally {
      await rm(temporaryRoot, { recursive: true, force: true });
    }
  }
});
test("le preset blog ajoute ses dépendances épinglées, son lockfile, MDX, RSS et sitemap", async () => {
  const manifest = JSON.parse(await readFile(path.join(factoryRoot, "presets/blog/preset.json"), "utf8"));
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "carnet");
  try {
    await createProject({ slug: "carnet", preset: "blog", target: destination, initializeGit: false });
    const packageJson = JSON.parse(await readFile(path.join(destination, "package.json"), "utf8"));
    const lock = (await readFile(path.join(destination, "pnpm-lock.yaml"), "utf8")).replace(/\r\n/g, "\n");
    assert.ok(manifest.dependencies.length > 0);
    for (const { name, version } of manifest.dependencies) {
      assert.equal(packageJson.dependencies[name], version);
      assert.ok(lock.includes(`'${name}':\n        specifier: ${version}\n`), `${name}@${version} absent du lockfile`);
    }
    assert.equal(packageJson.dependencies.next, JSON.parse(await readFile(path.join(factoryRoot, "templates/base-next/package.json"), "utf8")).dependencies.next);
    assert.match(await readFile(path.join(destination, "next.config.ts"), "utf8"), /Content-Security-Policy[\s\S]*withMDX\(nextConfig\)/);
    await access(path.join(destination, "mdx-components.tsx"));
    await access(path.join(destination, "app/articles/[slug]/page.tsx"));
    await access(path.join(destination, "app/feed.xml/route.ts"));
    assert.match(await readFile(path.join(destination, "app/sitemap.ts"), "utf8"), /POSTS/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});
test("le next.config.ts du preset blog reprend celui du gabarit", async () => {
  const base = (await readFile(path.join(factoryRoot, "templates/base-next/next.config.ts"), "utf8")).replace(/\r\n/g, "\n");
  const blog = (await readFile(path.join(factoryRoot, "presets/blog/next.config.ts"), "utf8")).replace(/\r\n/g, "\n");
  const expected = base
    .replace('import type { NextConfig } from "next";', 'import createMDX from "@next/mdx";\nimport type { NextConfig } from "next";')
    .replace(/export default nextConfig;\n$/, "");
  assert.ok(blog.startsWith(expected), "presets/blog/next.config.ts a divergé de templates/base-next/next.config.ts");
});
test("le preset boutique génère catalogue, fiches, panier et recherche, et garde le socle légal du gabarit", async () => {
  // content/legal.ts du preset : identique au gabarit, sauf la phrase sur les traceurs, qui mentionne le panier local.
  const baseLegal = (await readFile(path.join(factoryRoot, "templates/base-next/content/legal.ts"), "utf8")).replace(/\r\n/g, "\n");
  const shopLegal = (await readFile(path.join(factoryRoot, "presets/boutique/content/legal.ts"), "utf8")).replace(/\r\n/g, "\n");
  const withoutStatement = (text) => text.replace(/statement: "[^"]*"/, 'statement: ""');
  assert.equal(withoutStatement(shopLegal), withoutStatement(baseLegal), "presets/boutique/content/legal.ts a divergé de templates/base-next/content/legal.ts");
  assert.match(shopLegal, /stockage local/);
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "echoppe");
  try {
    await createProject({ slug: "echoppe", name: "Échoppe", preset: "boutique", target: destination, initializeGit: false });
    for (const file of ["app/boutique/page.tsx", "app/boutique/[slug]/page.tsx", "app/panier/page.tsx", "content/products.ts", "content/search.ts", "app/components/shop/site-search.tsx", "tests/e2e/boutique.spec.ts"]) {
      await access(path.join(destination, file));
    }
    assert.match(await readFile(path.join(destination, "app/sitemap.ts"), "utf8"), /PRODUCTS/);
    assert.match(await readFile(path.join(destination, "app/components/cart/cart-store.ts"), "utf8"), /CART_KEY = "echoppe:panier:v1"/);
    assert.match(await readFile(path.join(destination, "app/components/site-header.tsx"), "utf8"), /Navigation principale/);
    const packageJson = JSON.parse(await readFile(path.join(destination, "package.json"), "utf8"));
    assert.deepEqual(Object.keys(packageJson.dependencies).sort(), ["next", "react", "react-dom"], "la boutique n’ajoute aucune dépendance");
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});
test("le content/site.ts des presets service-local, landing et boutique reprend celui du gabarit et reste bloqué par release:check", async () => {
  const base = (await readFile(path.join(factoryRoot, "templates/base-next/content/site.ts"), "utf8")).replace(/\r\n/g, "\n");
  for (const [preset, exported] of [["service-local", "BUSINESS"], ["landing", "LAUNCH"], ["boutique", "SHOP"]]) {
    const local = (await readFile(path.join(factoryRoot, "presets", preset, "content/site.ts"), "utf8")).replace(/\r\n/g, "\n");
    assert.ok(local.startsWith(base), `presets/${preset}/content/site.ts a divergé de templates/base-next/content/site.ts`);
    assert.match(local, new RegExp(`export const ${exported}`));
    assert.match(local, /À compléter/);
  }
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "boulangerie");
  try {
    await createProject({ slug: "boulangerie", name: "Boulangerie", preset: "service-local", target: destination, initializeGit: false });
    const site = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.match(site, /name: "Boulangerie"/);
    assert.match(site, /hours: \[/);
    await access(path.join(destination, "app/components/opening-hours.tsx"));
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});
test("minimal reste un gabarit nu : ni dossier, ni pages, ni patterns", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "nu");
  try {
    await assert.rejects(access(path.join(factoryRoot, "presets/minimal")));
    const result = await createProject({ slug: "nu", preset: "minimal", target: destination, initializeGit: false });
    assert.equal(result.theme, "default");
    assert.deepEqual(result.patterns, []);
    await assert.rejects(access(path.join(destination, "content/pages.ts")));
    await assert.rejects(access(path.join(destination, "patterns.lock.json")));
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});