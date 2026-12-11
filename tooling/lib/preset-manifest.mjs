import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
// Manifeste de preset : presets/<nom>/preset.json. Le contrat lisible est docs/PRESETS.md ; ce module en est l'implémentation.
export const manifestFileName = "preset.json";
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const routePattern = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/;
const statuses = new Set(["experimental", "tested", "stable"]);
const allowedKeys = ["schemaVersion", "id", "description", "theme", "pages", "patterns", "dependencies", "maturity"];
const pageKeys = ["route", "label", "title", "description", "nav", "sections"];
export const routeFile = (route) => (route === "/" ? "app/page.tsx" : `app${route}/page.tsx`);
export async function loadPresetManifest(root, preset) {
  return JSON.parse(await readFile(path.join(root, "presets", preset, manifestFileName), "utf8"));
}
async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}
async function pageFiles(directory, prefix = "") {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...(await pageFiles(path.join(directory, entry.name), relative)));
    else if (entry.name === "page.tsx") found.push(relative);
  }
  return found;
}
// Retourne la liste des erreurs d'un manifeste (vide si valide).
export async function checkPresetManifest({ root, id, manifest, themes, patterns, assetStatus }) {
  const errors = [];
  const fail = (message) => errors.push(`preset ${id} : ${message}`);
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) return [`preset ${id} : objet attendu`];
  for (const key of Object.keys(manifest)) if (!allowedKeys.includes(key)) fail(`champ inconnu ${key}`);
  if (manifest.schemaVersion !== 1) fail("schemaVersion doit valoir 1");
  if (manifest.id !== id) fail(`id « ${manifest.id} » différent du dossier`);
  if (typeof manifest.description !== "string" || manifest.description.length < 20) fail("description insuffisante");
  if (!themes.includes(manifest.theme)) fail(`thème inconnu : ${manifest.theme}`);
  if (!Array.isArray(manifest.dependencies) || manifest.dependencies.length > 0) {
    fail("dependencies doit être un tableau vide (aucune dépendance npm ajoutée au gabarit sans décision explicite)");
  }
  const byId = new Map(patterns.map((pattern) => [pattern.id, pattern]));
  if (!Array.isArray(manifest.patterns)) fail("patterns doit être un tableau");
  else {
    for (const patternId of manifest.patterns) {
      const pattern = byId.get(patternId);
      if (!pattern?.install) fail(`pattern non installable : ${patternId}`);
      else if (pattern.status === "quarantined") fail(`pattern en quarantaine : ${patternId}`);
    }
    if (new Set(manifest.patterns).size !== manifest.patterns.length) fail("patterns dupliqués");
  }
  const maturity = manifest.maturity;
  if (!maturity || !statuses.has(maturity.status)) fail("maturity.status invalide");
  else {
    if (typeof maturity.justification !== "string" || maturity.justification.length < 40) fail("maturity.justification insuffisante");
    if (assetStatus !== undefined && assetStatus !== maturity.status) fail(`maturité ${maturity.status} différente du catalogue (${assetStatus})`);
  }
  const overlay = path.join(root, "presets", id);
  if (!Array.isArray(manifest.pages) || manifest.pages.length < 2) {
    fail("pages doit lister au moins 2 pages");
    return errors;
  }
  const routes = new Set();
  const labels = new Set();
  const titles = new Set();
  for (const page of manifest.pages) {
    if (!page || typeof page !== "object") {
      fail("page invalide");
      continue;
    }
    for (const key of Object.keys(page)) if (!pageKeys.includes(key)) fail(`champ de page inconnu ${key}`);
    if (typeof page.route !== "string" || !routePattern.test(page.route)) {
      fail(`route invalide : ${page.route}`);
      continue;
    }
    if (routes.has(page.route)) fail(`route dupliquée : ${page.route}`);
    routes.add(page.route);
    if (typeof page.label !== "string" || page.label.length < 2 || page.label.length > 24) fail(`label invalide pour ${page.route}`);
    if (typeof page.title !== "string" || page.title.length < 5 || page.title.length > 60 || titles.has(page.title)) fail(`titre invalide ou dupliqué pour ${page.route}`);
    titles.add(page.title);
    if (typeof page.description !== "string" || page.description.length < 50 || page.description.length > 160) fail(`description de 50 à 160 caractères attendue pour ${page.route}`);
    if (typeof page.nav !== "boolean") fail(`nav booléen attendu pour ${page.route}`);
    else if (page.nav) {
      if (labels.has(page.label)) fail(`label de navigation dupliqué : ${page.label}`);
      labels.add(page.label);
    }
    const file = path.join(overlay, ...routeFile(page.route).split("/"));
    if (!(await exists(file))) {
      fail(`fichier absent pour ${page.route} : presets/${id}/${routeFile(page.route)}`);
      continue;
    }
    const source = await readFile(file, "utf8");
    if (!source.includes(`pageMetadata("${page.route}")`)) fail(`${routeFile(page.route)} doit exporter pageMetadata("${page.route}")`);
    for (const section of page.sections ?? []) {
      if (!idPattern.test(section) || !source.includes(`id="${section}"`)) fail(`section ${section} absente de ${routeFile(page.route)}`);
    }
  }
  if (!routes.has("/")) fail("la page / est obligatoire");
  for (const file of await pageFiles(path.join(overlay, "app"))) {
    const route = file === "page.tsx" ? "/" : `/${file.slice(0, -"/page.tsx".length)}`;
    if (!routes.has(route)) fail(`page non déclarée dans le manifeste : ${route}`);
  }
  return errors;
}
