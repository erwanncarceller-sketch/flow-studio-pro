import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadBrief, siteTypePresets, supportedLanguages, validateBrief } from "../lib/brief.mjs";
import { createProject, factoryRoot } from "../lib/factory-core.mjs";

const factoryCli = path.join(factoryRoot, "tooling/factory.mjs");
const exampleBrief = path.join(factoryRoot, "docs/brief.example.json");

test("le schéma publié et le validateur décrivent le même contrat", async () => {
  const schema = JSON.parse(await readFile(path.join(factoryRoot, "brief.schema.json"), "utf8"));
  assert.deepEqual(schema.required, ["schemaVersion", "name", "siteType"]);
  assert.deepEqual(schema.properties.siteType.enum, Object.keys(siteTypePresets));
  assert.deepEqual(schema.properties.language.enum, Object.keys(supportedLanguages));
  const brief = await loadBrief(exampleBrief);
  assert.equal(brief.slug, "atelier-lumiere");
  assert.equal(brief.preset, "marketing");
});

test("chaque preset de l’usine est accessible depuis un brief", async () => {
  const config = JSON.parse(await readFile(path.join(factoryRoot, "factory.config.json"), "utf8"));
  assert.deepEqual([...new Set(Object.values(siteTypePresets))].sort(), [...config.presets].sort());
  const shop = validateBrief({ schemaVersion: 1, name: "Échoppe", siteType: "boutique" });
  assert.equal(shop.preset, "boutique");
  assert.equal(validateBrief({ schemaVersion: 1, name: "Carnet", siteType: "blog" }).preset, "blog");
});

test("un brief invalide nomme chaque champ fautif", () => {
  assert.throws(
    () => validateBrief({ schemaVersion: 1, name: "X", siteType: "forum", contact: { email: "pas-un-email" }, couleur: "rouge" }),
    (error) => {
      assert.match(error.message, /brief\.name : longueur/);
      assert.match(error.message, /brief\.siteType : valeurs possibles/);
      assert.match(error.message, /brief\.contact\.email : adresse e-mail invalide/);
      assert.match(error.message, /brief\.couleur : champ inconnu/);
      return true;
    }
  );
  assert.throws(() => validateBrief({ schemaVersion: 1, name: "Studio <script>", siteType: "vitrine" }), /brief\.name : caractères interdits/);
  assert.throws(() => validateBrief({ schemaVersion: 1, name: "Studio", siteType: "vitrine", theme: "inconnu" }), /brief\.theme/);
});

test("la CLI rejette un brief illisible avec un message clair", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-brief-"));
  try {
    const file = path.join(directory, "brief.json");
    await writeFile(file, "{ pas du json", "utf8");
    const result = spawnSync(process.execPath, [factoryCli, "create", "--brief", file, "--target", path.join(directory, "site")], { encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Brief illisible/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("les valeurs du brief contenant $& ou $$ sont écrites telles quelles", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-brief-"));
  try {
    const description = "Tarif 5$$ pour $& et plus, sur rendez-vous uniquement.";
    const brief = validateBrief({ schemaVersion: 1, name: "Studio $& Test", siteType: "vitrine", content: { description } });
    const destination = path.join(directory, "site");
    await createProject({ brief, target: destination, initializeGit: false });
    const site = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.ok(site.includes(description));
    assert.ok(site.includes("Studio $& Test"));
    assert.ok(!site.includes("__SITE_DESCRIPTION__"));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("--dry-run liste fichiers et valeurs sans rien écrire", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-brief-"));
  try {
    const destination = path.join(directory, "simulation");
    const result = spawnSync(process.execPath, [factoryCli, "create", "--brief", exampleBrief, "--target", destination, "--dry-run"], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Simulation \(aucun fichier écrit\)/);
    assert.match(result.stdout, /content\/site\.ts/);
    assert.match(result.stdout, /bonjour@atelier-lumiere\.test/);
    await assert.rejects(access(destination));
    assert.deepEqual(await readdir(directory), []);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("un brief renseigne site.ts, branding.json, PROJECT.md et .factory.json", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-brief-"));
  try {
    const destination = path.join(directory, "atelier-lumiere");
    const brief = await loadBrief(exampleBrief);
    const result = await createProject({ brief, target: destination, initializeGit: false });
    assert.equal(result.slug, "atelier-lumiere");
    assert.equal(result.preset, "marketing");

    const site = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.match(site, /name: "Atelier Lumière"/);
    assert.match(site, /bonjour@atelier-lumiere\.test/);
    assert.match(site, /restauration de luminaires/);
    assert.doesNotMatch(site, /__[A-Z_]+__/);
    const branding = JSON.parse(await readFile(path.join(destination, "branding.json"), "utf8"));
    assert.equal(branding.project.name, "Atelier Lumière");
    assert.equal(branding.theme, "default");
    assert.match(await readFile(path.join(destination, "PROJECT.md"), "utf8"), /`\/services` : Services/);

    const manifest = JSON.parse(await readFile(path.join(destination, ".factory.json"), "utf8"));
    assert.equal(manifest.schemaVersion, 2);
    assert.equal(manifest.source, "brief");
    assert.match(manifest.templateFingerprint, /^[a-f0-9]{64}$/);
    assert.match(manifest.factoryVersion, /^\d+\.\d+\.\d+/);
    assert.match(manifest.files["content/site.ts"], /^[a-f0-9]{64}$/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("les valeurs absentes du brief restent marquées à compléter", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-brief-"));
  try {
    const destination = path.join(directory, "brief-court");
    const brief = validateBrief({ schemaVersion: 1, name: "Brief Court", siteType: "page-simple" });
    await createProject({ brief, target: destination, initializeGit: false });
    const site = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.match(site, /À compléter/);
    assert.match(site, /contact@example\.com/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("sans brief, le contenu par défaut reste celui du gabarit historique", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-brief-"));
  try {
    const destination = path.join(directory, "sans-brief");
    await createProject({ slug: "sans-brief", preset: "minimal", target: destination, initializeGit: false });
    const site = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.match(site, /Une description claire et spécifique à remplacer avant publication\./);
    assert.match(site, /email: "contact@example\.com"/);
    assert.match(site, /locale: "fr_FR"/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
