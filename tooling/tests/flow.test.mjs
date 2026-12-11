import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createProject, factoryRoot, planUpgrade, sha256 } from "../lib/factory-core.mjs";

const flow = path.join(factoryRoot, "tooling/flow.mjs");
const statusOf = (report, file) => report.files.find((item) => item.path === file)?.status;

async function withProject(preset, callback) {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-upgrade-"));
  const destination = path.join(temporaryRoot, "site-test");
  try {
    await createProject({ slug: "site-test", name: "Site Test", preset, target: destination, initializeGit: false });
    await callback(destination);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
}

async function snapshot(directory, prefix = "") {
  const result = {};
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) Object.assign(result, await snapshot(path.join(directory, entry.name), relative));
    else result[relative] = sha256(await readFile(path.join(directory, entry.name)));
  }
  return result;
}

test("upgrade : un projet intact est identique et le manifeste garde les jetons", async () => {
  await withProject("marketing", async (destination) => {
    const report = await planUpgrade(destination);
    assert.equal(report.hasTokens, true);
    assert.equal(report.templateChanged, false);
    assert.deepEqual(Object.keys(report.counts), ["identique"]);
  });
});

test("upgrade signale les fichiers modifiés localement sans rien écrire", async () => {
  await withProject("minimal", async (destination) => {
    const edited = path.join(destination, "content/site.ts");
    await writeFile(edited, `${await readFile(edited, "utf8")}// retouche locale\n`, "utf8");
    await rm(path.join(destination, "README.md"), { force: true });
    const before = await snapshot(destination);
    const report = await planUpgrade(destination);
    assert.equal(statusOf(report, "content/site.ts"), "modifie-localement");
    assert.equal(statusOf(report, "README.md"), "supprime-localement");
    assert.deepEqual(await snapshot(destination), before);
    const cli = spawnSync(process.execPath, [flow, "upgrade", destination], { encoding: "utf8" });
    assert.equal(cli.status, 0, cli.stderr);
    assert.match(cli.stdout, /content\/site\.ts : modifié localement/);
    assert.match(cli.stdout, /Rien n’a été écrit/);
    assert.deepEqual(await snapshot(destination), before);
  });
});

test("upgrade distingue mise à jour, conflit et fichier déjà aligné", async () => {
  await withProject("minimal", async (destination) => {
    const manifestPath = path.join(destination, ".factory.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    // Usine changée, fichier non modifié : le manifeste et le fichier portent l’ancien contenu.
    const old = "ancien contenu\n";
    await writeFile(path.join(destination, "next.config.ts"), old, "utf8");
    manifest.files["next.config.ts"] = sha256(Buffer.from(old));
    // Modifié des deux côtés : le fichier diffère du manifeste et de l’usine.
    await writeFile(path.join(destination, "tsconfig.json"), "{}\n", "utf8");
    manifest.files["tsconfig.json"] = sha256(Buffer.from("autre\n"));
    // Fichier local égal à l’usine alors que le manifeste date.
    manifest.files["eslint.config.mjs"] = sha256(Buffer.from("périmé\n"));
    await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
    const report = await planUpgrade(destination);
    assert.equal(statusOf(report, "next.config.ts"), "mise-a-jour");
    assert.equal(statusOf(report, "tsconfig.json"), "conflit");
    assert.equal(statusOf(report, "eslint.config.mjs"), "deja-aligne");
    assert.equal(await readFile(path.join(destination, "next.config.ts"), "utf8"), old);
  });
});

test("upgrade refuse un dossier sans .factory.json valide", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-upgrade-"));
  try {
    await assert.rejects(planUpgrade(temporaryRoot), /\.factory\.json absent/);
    await writeFile(path.join(temporaryRoot, ".factory.json"), "{", "utf8");
    await assert.rejects(planUpgrade(temporaryRoot), /illisible/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("upgrade sur un ancien manifeste sans jetons marque les fichiers dépendants non comparables", async () => {
  await withProject("minimal", async (destination) => {
    const manifestPath = path.join(destination, ".factory.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    delete manifest.tokens;
    await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
    const report = await planUpgrade(destination);
    assert.equal(report.hasTokens, false);
    assert.equal(statusOf(report, "content/site.ts"), "non-comparable");
  });
});

test("la CLI flow rejette une commande ou une option inconnue", () => {
  const unknown = spawnSync(process.execPath, [flow, "inconnue"], { encoding: "utf8" });
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stderr, /Commande inconnue : inconnue/);
  const option = spawnSync(process.execPath, [flow, "upgrade", "--force", "x"], { encoding: "utf8" });
  assert.notEqual(option.status, 0);
  assert.match(option.stderr, /force/);
});

test("flow create et flow pattern délèguent aux scripts historiques", () => {
  const list = spawnSync(process.execPath, [flow, "list"], { encoding: "utf8" });
  assert.equal(list.status, 0);
  assert.match(list.stdout, /Presets disponibles/);
  const patterns = spawnSync(process.execPath, [flow, "pattern", "list"], { encoding: "utf8" });
  assert.equal(patterns.status, 0);
  assert.match(patterns.stdout, /navigation-editorial/);
});

test("les anciens scripts pnpm existent toujours et visent des fichiers présents", async () => {
  const scripts = JSON.parse(await readFile(path.join(factoryRoot, "package.json"), "utf8")).scripts;
  for (const name of ["site:create", "site:list", "pattern:add", "pattern:list", "pattern:inspect", "learning:capture", "learning:list", "learning:report", "learning:archive", "learning:promote", "github:guard", "github:check", "doctor", "catalog:check", "theme:check", "security:check", "skills:check", "showroom", "showroom:build", "test", "check"]) {
    assert.ok(scripts[name], `script ${name} manquant`);
  }
  for (const [name, command] of Object.entries(scripts)) {
    const match = command.match(/^node (tooling\/\S+\.mjs)/);
    if (match) assert.ok((await readFile(path.join(factoryRoot, match[1]), "utf8")).length > 0, `${name} : ${match[1]} vide`);
  }
});

test("skills:check échoue sur une incohérence skill, commande ou règle", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-skills-"));
  try {
    for (const entry of ["skills", ".cursor", "tooling"]) await cp(path.join(factoryRoot, entry), path.join(temporaryRoot, entry), { recursive: true });
    const run = () => spawnSync(process.execPath, [path.join(temporaryRoot, "tooling/skill-check.mjs")], { encoding: "utf8" });
    const ok = run();
    assert.equal(ok.status, 0, ok.stderr);
    await rm(path.join(temporaryRoot, ".cursor/commands/deploy-vercel.md"));
    const missingCommand = run();
    assert.notEqual(missingCommand.status, 0);
    assert.match(missingCommand.stderr, /deploy-project-to-vercel : aucune commande Cursor/);
    await writeFile(path.join(temporaryRoot, ".cursor/commands/deploy-vercel.md"), "Utilise `skills/deploy-project-to-vercel/SKILL.md`.\n", "utf8");
    await writeFile(path.join(temporaryRoot, ".cursor/rules/40-learning.mdc"), "---\nalwaysApply: false\n---\nApplique `skills/inexistante/SKILL.md`.\n", "utf8");
    const brokenRule = run();
    assert.notEqual(brokenRule.status, 0);
    assert.match(brokenRule.stderr, /skill inconnue inexistante/);
    assert.match(brokenRule.stderr, /review-factory-learning : aucune règle/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});
