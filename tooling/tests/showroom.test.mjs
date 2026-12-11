import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { factoryRoot } from "../lib/factory-core.mjs";

test("le showroom expose les catégories et tous les patterns", async () => {
  const html = await readFile(path.join(factoryRoot, "showroom/index.html"), "utf8");
  const catalog = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns.json"), "utf8"));

  for (const anchor of ["navigation", "buttons", "motion", "galleries", "catalog"]) {
    assert.match(html, new RegExp(`id="${anchor}"`));
  }
  // Les patterns structurels installables (lot 7) rejoignent le showroom au lot 9.
  const legacy = catalog.patterns.filter((pattern) => ["navigation", "button", "motion", "gallery"].includes(pattern.category));
  for (const pattern of legacy) {
    assert.match(html, new RegExp(`data-pattern="${pattern.id}"`));
  }
  assert.equal(legacy.length, 34);
  const minimums = { navigation: 9, button: 7, motion: 10, gallery: 8 };
  for (const [category, minimum] of Object.entries(minimums)) {
    assert.ok(catalog.patterns.filter((pattern) => pattern.category === category).length >= minimum);
  }
  assert.equal(catalog.patterns.find((pattern) => pattern.id === "immersive-architecture-gallery")?.status, "tested");
  assert.equal(legacy.some((pattern) => pattern.status === "experimental"), false);
  const htmlPatternIds = [...html.matchAll(/data-pattern="([a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.deepEqual(htmlPatternIds.sort(), legacy.map((pattern) => pattern.id).sort());
  assert.doesNotMatch(html, /Voar|Legrain|Remy|Rémy/i);
});

test("le showroom prévoit filtres et synchronisation catalogue", async () => {
  const html = await readFile(path.join(factoryRoot, "showroom/index.html"), "utf8");
  const app = await readFile(path.join(factoryRoot, "showroom/app.js"), "utf8");

  assert.match(html, /data-showroom-toolbar/);
  assert.match(html, /data-filter-category/);
  assert.match(html, /data-stable-count/);
  assert.match(app, /applyPatternMeta/);
  assert.match(app, /initFilters/);
  assert.match(await readFile(path.join(factoryRoot, "patterns/museum-webgl.js"), "utf8"), /MuseumWebGL/);
  assert.match(await readFile(path.join(factoryRoot, "tooling/showroom.mjs"), "utf8"), /vendor\/three\.core\.js/);
});

test("la bibliothèque prévoit clavier et réduction des mouvements", async () => {
  const css = await readFile(path.join(factoryRoot, "patterns/pattern-library.css"), "utf8");
  const script = await readFile(path.join(factoryRoot, "patterns/pattern-library.js"), "utf8");
  const server = await readFile(path.join(factoryRoot, "tooling/showroom.mjs"), "utf8");

  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /requestAnimationFrame/);
  assert.match(script, /fspMuseumMode/);
  assert.match(script, /canUseWebGL/);
  assert.match(script, /data-fsp-museum-upload/);
  assert.match(script, /data-fsp-museum-scroll/);
  assert.match(script, /data-fsp-compare/);
  assert.match(script, /ArrowUp/);
  assert.match(script, /pointermove/);
  assert.match(script, /window\.FlowStudioPatterns/);
  assert.match(server, /allowedRoots/);
  assert.doesNotMatch(script, /https?:\/\//);
});

test("chaque sélecteur du catalogue existe dans les fichiers de patterns et le showroom", async () => {
  const catalog = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns.json"), "utf8"));
  const html = await readFile(path.join(factoryRoot, "showroom/index.html"), "utf8");
  const sources = (await Promise.all(["patterns/pattern-library.css", "patterns/pattern-library.js"]
    .map((file) => readFile(path.join(factoryRoot, file), "utf8")))).join("\n");
  for (const pattern of catalog.patterns.filter((item) => ["navigation", "button", "motion", "gallery"].includes(item.category))) {
    const token = pattern.selector.replace(/^\./, "").replace(/^\[(.+)\]$/, "$1");
    assert.ok(sources.includes(token), `${pattern.id} : ${pattern.selector} absent de patterns/`);
    assert.ok(html.includes(token), `${pattern.id} : ${pattern.selector} absent du showroom`);
    assert.match(html, new RegExp(`id="${pattern.showroomAnchor}"`), `${pattern.id} : ancre absente`);
  }
});

test("une URL mal formée renvoie 400 sans arrêter le serveur", async () => {
  const { createShowroomServer, resolveRequest } = await import("../showroom.mjs");
  assert.equal(resolveRequest("/%E0%A4%A").status, 400);
  assert.equal(resolveRequest("/../package.json").status, 403);
  const server = createShowroomServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    const bad = await fetch(`http://127.0.0.1:${port}/%E0%A4%A`);
    assert.equal(bad.status, 400);
    const home = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(home.status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("le showroom n’injecte aucune valeur du catalogue en HTML", async () => {
  const app = await readFile(path.join(factoryRoot, "showroom/app.js"), "utf8");
  assert.doesNotMatch(app, /innerHTML|insertAdjacentHTML|outerHTML/);
});

test("un pattern expose un contrat consultable sans injection automatique", () => {
  const result = spawnSync(process.execPath, ["tooling/patterns.mjs", "inspect", "button-magnetic"], {
    cwd: factoryRoot,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /attraction magnétique/);
  assert.match(result.stdout, /Mouvement réduit/);
  assert.match(result.stdout, /Réutilisation/);
});
