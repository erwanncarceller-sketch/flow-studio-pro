import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { archiveLearning, captureLearning, listLearning, promoteLearning, summarizeLearning, validateLearningInput } from "../lib/learning-core.mjs";

const valid = {
  id: "navigation-mobile-stable",
  learningKey: "mobile-menu-anchor",
  contextKey: "portfolio-mobile-navigation",
  title: "Navigation mobile sans saut",
  rule: "Conserver une cible stable lors de l’ouverture du menu mobile.",
  limits: "Ne concerne que les navigations superposées avec ancres internes.",
  context: "Portfolio créatif avec navigation compacte sur petit écran.",
  proof: "Le test mobile ne reproduit plus de déplacement vertical à l’ouverture.",
};

test("capture et relit un apprentissage anonymisé", async () => {
  const inbox = await mkdtemp(path.join(os.tmpdir(), "flow-learning-"));
  try {
    await captureLearning(valid, inbox);
    const candidates = await listLearning(inbox);
    assert.equal(candidates.length, 1);
    assert.equal(candidates[0].status, "candidate");
    assert.equal(candidates[0].schemaVersion, 2);
    assert.equal(candidates[0].id, valid.id);
  } finally {
    await rm(inbox, { recursive: true, force: true });
  }
});

test("refuse les données potentiellement privées", () => {
  assert.throws(() => validateLearningInput({ ...valid, proof: "Visible sur https://client.example" }), /potentiellement privé/);
  assert.throws(() => validateLearningInput({ ...valid, context: "Projet dans \/Users\/personne\/Sites" }), /potentiellement privé/);
});

test("signale les captures invalides sans bloquer la revue", async () => {
  const inbox = await mkdtemp(path.join(os.tmpdir(), "flow-learning-"));
  try {
    await captureLearning(valid, inbox);
    await writeFile(path.join(inbox, "capture-invalide-20260901000000000.json"), "{", "utf8");
    const candidates = await listLearning(inbox);
    const report = summarizeLearning(candidates);
    assert.equal(candidates.length, 2);
    assert.equal(report.invalid.length, 1);
    assert.equal(report.groups[0].reviewReady, false);
  } finally {
    await rm(inbox, { recursive: true, force: true });
  }
});

test("archive une capture sans la supprimer", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "flow-learning-"));
  const inbox = path.join(root, "inbox");
  const archive = path.join(root, "archive");
  try {
    await captureLearning(valid, inbox);
    const [candidate] = await listLearning(inbox);
    const destination = await archiveLearning({ file: candidate.file, decision: "deferred" }, inbox, archive);
    await access(destination);
    assert.equal((await readdir(inbox)).length, 0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("enregistre une promotion seulement avec deux contextes distincts", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "flow-learning-"));
  const inbox = path.join(root, "inbox");
  const archive = path.join(root, "archive");
  const catalog = path.join(root, "catalog");
  const promotionsPath = path.join(catalog, "promotions.json");
  try {
    await mkdir(catalog, { recursive: true });
    await Promise.all([
      writeFile(path.join(catalog, "assets.json"), JSON.stringify({ assets: [{ id: "preset-marketing", status: "tested" }] })),
      writeFile(path.join(catalog, "patterns.json"), JSON.stringify({ patterns: [] })),
      writeFile(promotionsPath, JSON.stringify({ schemaVersion: 1, records: [] })),
    ]);
    await captureLearning(valid, inbox);
    await captureLearning({ ...valid, id: "navigation-mobile-stable-b", contextKey: "marketing-mobile-navigation" }, inbox);
    const candidates = await listLearning(inbox);
    const promotion = await promoteLearning({
      files: candidates.map((candidate) => candidate.file),
      assetId: "preset-marketing",
      targetStatus: "tested",
      checks: ["pnpm check", "clavier vérifié"],
    }, { inbox, archive, promotionsPath });
    assert.equal(promotion.contextKeys.length, 2);
    assert.equal(JSON.parse(await readFile(promotionsPath, "utf8")).records.length, 1);
    assert.equal((await readdir(archive)).length, 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
