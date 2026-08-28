import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildCreateArgs, inspectRepository, publishBlockers, validateRepositoryName } from "../lib/github-publish-core.mjs";

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

async function makeRepository() {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-github-"));
  git(["init", "-b", "main"], directory);
  git(["config", "user.name", "FlowStudioPro Test"], directory);
  git(["config", "user.email", "test@example.com"], directory);
  await writeFile(path.join(directory, "README.md"), "# Test\n", "utf8");
  git(["add", "README.md"], directory);
  git(["commit", "-m", "test: initial"], directory);
  return directory;
}

test("construit uniquement une création GitHub privée", () => {
  const args = buildCreateArgs({ repository: "atelier-test", projectPath: "/tmp/atelier-test" });
  assert.ok(args.includes("--private"));
  assert.ok(!args.includes("--public"));
  assert.throws(() => validateRepositoryName("../mauvais"));
  assert.throws(() => validateRepositoryName("client.git"));
});

test("valide un dépôt propre et commité", async () => {
  const directory = await makeRepository();
  try {
    const report = await inspectRepository(directory);
    assert.equal(report.branch, "main");
    assert.equal(report.dirtyCount, 0);
    assert.equal(report.hasCommit, true);
    assert.equal(report.origin, null);
    assert.deepEqual(report.forbidden, []);
    assert.deepEqual(publishBlockers(report), []);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("refuse un fichier d’environnement suivi", async () => {
  const directory = await makeRepository();
  try {
    await writeFile(path.join(directory, ".env.production"), "SECRET_KEY=replace_me\n", "utf8");
    git(["add", "-f", ".env.production"], directory);
    const report = await inspectRepository(directory);
    assert.equal(report.forbidden.length, 1);
    assert.equal(report.forbidden[0].reason, "environment-file");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("bloque les changements non commités", async () => {
  const directory = await makeRepository();
  try {
    await writeFile(path.join(directory, "README.md"), "# Modifié\n", "utf8");
    const report = await inspectRepository(directory);
    assert.ok(report.dirtyCount > 0);
    assert.ok(publishBlockers(report).some((blocker) => blocker.includes("non commités")));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
