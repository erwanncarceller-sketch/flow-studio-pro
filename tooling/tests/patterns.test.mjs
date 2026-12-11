import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { factoryRoot } from "../lib/factory-core.mjs";
import { applyInstall, checkPatternInstall, installDirectory, lockFileName, planInstall, resolveInstallOrder } from "../lib/pattern-install.mjs";

const catalog = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns.json"), "utf8"));
const patterns = catalog.patterns;
const installable = patterns.filter((pattern) => pattern.install);

async function makeProject() {
  const dir = await mkdtemp(path.join(os.tmpdir(), "fsp-pattern-"));
  await mkdir(path.join(dir, "app"), { recursive: true });
  await writeFile(path.join(dir, "package.json"), "{}\n");
  return dir;
}
const run = (args) => spawnSync(process.execPath, [path.join(factoryRoot, "tooling/patterns.mjs"), ...args], { encoding: "utf8" });
const fileFor = (project, name) => path.join(project, installDirectory, name);

test("les patterns structurels prioritaires sont installables et respectent reduced-motion", async () => {
  const ids = installable.map((pattern) => pattern.id);
  for (const id of ["navigation-editorial", "buttons-core", "hero-split", "section-block", "card-grid", "faq-accordion", "pricing-tiers", "testimonials-grid", "footer-columns", "state-panel"]) {
    assert.ok(ids.includes(id), `${id} installable`);
  }
  for (const pattern of installable) {
    assert.deepEqual(await checkPatternInstall(pattern, patterns, factoryRoot), [], pattern.id);
    const css = await readFile(path.join(factoryRoot, pattern.install.source, `${pattern.id}.css`), "utf8");
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\{[^}]*(animation|transition|scroll-behavior|transform)/, `${pattern.id} : bloc reduced-motion actif`);
    const tsx = await readFile(path.join(factoryRoot, pattern.install.source, `${pattern.id}.tsx`), "utf8");
    assert.doesNotMatch(tsx, /dangerouslySetInnerHTML|innerHTML|"use client"/);
  }
});

test("l'ordre d'installation place les dépendances d'abord et refuse l'inconnu", () => {
  assert.deepEqual(resolveInstallOrder("hero-split", patterns), ["buttons-core", "hero-split"]);
  assert.throws(() => resolveInstallOrder("inconnu", patterns), /inconnu/);
  assert.throws(() => resolveInstallOrder("scroll-reveal", patterns), /pas installable/);
});

test("installation, réinstallation idempotente et manifeste", async () => {
  const project = await makeProject();
  try {
    const plan = await planInstall({ root: factoryRoot, patterns, id: "hero-split", projectDir: project });
    assert.ok(plan.files.every((file) => file.action === "create"));
    await applyInstall(plan);
    const lock = JSON.parse(await readFile(path.join(project, lockFileName), "utf8"));
    assert.deepEqual(Object.keys(lock.patterns), ["buttons-core", "hero-split"]);
    const again = await planInstall({ root: factoryRoot, patterns, id: "hero-split", projectDir: project });
    assert.ok(again.files.every((file) => file.action === "unchanged"));
  } finally {
    await rm(project, { recursive: true, force: true });
  }
});

test("un fichier modifié n'est jamais écrasé sans --force", async () => {
  const project = await makeProject();
  try {
    await applyInstall(await planInstall({ root: factoryRoot, patterns, id: "faq-accordion", projectDir: project }));
    const file = fileFor(project, "faq-accordion.css");
    await writeFile(file, "/* modification locale */\n");
    const plan = await planInstall({ root: factoryRoot, patterns, id: "faq-accordion", projectDir: project });
    assert.equal(plan.conflicts.length, 1);
    await assert.rejects(applyInstall(plan), /modifiés localement/);
    assert.equal(await readFile(file, "utf8"), "/* modification locale */\n");
    const forced = await planInstall({ root: factoryRoot, patterns, id: "faq-accordion", projectDir: project, force: true });
    assert.equal(forced.files.find((item) => item.path.endsWith(".css")).action, "overwrite");
    await applyInstall(forced);
    assert.doesNotMatch(await readFile(file, "utf8"), /modification locale/);
  } finally {
    await rm(project, { recursive: true, force: true });
  }
});

test("un fichier existant non suivi est protégé, un fichier suivi et inchangé est mis à jour", async () => {
  const project = await makeProject();
  const other = await makeProject();
  try {
    await mkdir(path.join(project, installDirectory), { recursive: true });
    await writeFile(fileFor(project, "card-grid.tsx"), "// à moi\n");
    const plan = await planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: project });
    assert.deepEqual(plan.conflicts.map((file) => file.path), [`${installDirectory}/card-grid.tsx`]);

    await applyInstall(await planInstall({ root: factoryRoot, patterns, id: "state-panel", projectDir: other }));
    const lockPath = path.join(other, lockFileName);
    const lock = JSON.parse(await readFile(lockPath, "utf8"));
    await writeFile(fileFor(other, "state-panel.css"), "ancienne version\n");
    lock.patterns["state-panel"].files[`${installDirectory}/state-panel.css`] = `sha256:${createHash("sha256").update("ancienne version\n").digest("hex")}`;
    await writeFile(lockPath, JSON.stringify(lock));
    const update = await planInstall({ root: factoryRoot, patterns, id: "state-panel", projectDir: other });
    assert.equal(update.files.find((item) => item.path.endsWith("state-panel.css")).action, "update");
    assert.equal(update.conflicts.length, 0);
  } finally {
    await rm(project, { recursive: true, force: true });
    await rm(other, { recursive: true, force: true });
  }
});

test("projet invalide, racine de l'usine et manifeste corrompu sont refusés", async () => {
  await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: factoryRoot }), /racine de l'usine/);
  await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: path.join(factoryRoot, "templates/base-next") }), /gabarit/);
  await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: path.join(os.tmpdir(), "fsp-absent-xyz") }), /introuvable/);
  const project = await makeProject();
  try {
    await writeFile(path.join(project, lockFileName), "{pas du json");
    await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: project }), /illisible/);
  } finally {
    await rm(project, { recursive: true, force: true });
  }
});

test("la commande pattern:add gère --dry-run, conflit et --force", async () => {
  const project = await makeProject();
  try {
    const dry = run(["add", "card-grid", "--project", project, "--dry-run"]);
    assert.equal(dry.status, 0, dry.stderr);
    assert.match(dry.stdout, /create\s+app\/components\/patterns\/card-grid\.tsx/);
    await assert.rejects(readFile(path.join(project, lockFileName)));
    const first = run(["add", "card-grid", "--project", project]);
    assert.equal(first.status, 0, first.stderr);
    await writeFile(fileFor(project, "card-grid.css"), "/* local */\n");
    const refused = run(["add", "card-grid", "--project", project]);
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /--force/);
    assert.equal(await readFile(fileFor(project, "card-grid.css"), "utf8"), "/* local */\n");
    assert.equal(run(["add", "card-grid", "--project", project, "--force"]).status, 0);
    assert.equal(run(["add", "card-grid"]).status, 1);
    assert.equal(run(["add", "card-grid", "--project", project, "--nope"]).status, 1);
  } finally {
    await rm(project, { recursive: true, force: true });
  }
});

test("un ancêtre lié hors du projet est refusé sans rien écrire", async () => {
  const project = await makeProject();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fsp-outside-"));
  try {
    await symlink(outside, path.join(project, "app", "components"), "junction");
    await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: project }), /hors du projet/);
    const result = run(["add", "card-grid", "--project", project, "--force"]);
    assert.equal(result.status, 1);
    assert.deepEqual(await readdir(outside), []);
  } finally {
    await rm(project, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("un fichier cible ou un manifeste lié est refusé, même avec --force", async () => {
  const project = await makeProject();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fsp-outside-"));
  try {
    await mkdir(path.join(project, installDirectory), { recursive: true });
    const secret = path.join(outside, "cible.txt");
    await writeFile(secret, "externe\n");
    // Sans privilège Windows, un lien de fichier échoue : une jonction au même chemin teste le même refus.
    const link = async (target) => symlink(secret, target, "file").catch(() => symlink(outside, target, "junction"));
    await link(fileFor(project, "card-grid.css"));
    await link(path.join(project, lockFileName));
    await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: project, force: true }), /Lien symbolique refusé/);
    await rm(path.join(project, lockFileName));
    await assert.rejects(planInstall({ root: factoryRoot, patterns, id: "card-grid", projectDir: project, force: true }), /Lien symbolique refusé/);
    assert.equal(await readFile(secret, "utf8"), "externe\n");
  } finally {
    await rm(project, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});