import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { factoryRoot } from "../lib/factory-core.mjs";

const doctor = path.join(factoryRoot, "tooling/doctor.mjs");

test("doctor signale Node.js et la structure de l’usine", () => {
  const result = spawnSync(process.execPath, [doctor], { cwd: factoryRoot, encoding: "utf8" });
  assert.match(result.stdout, /OK — Node\.js/);
  assert.match(result.stdout, /OK — AGENTS\.md/);
  assert.match(result.stdout, /GitHub CLI/);
});

test("doctor échoue avec un indice de correction si Git est absent", () => {
  const isolatedPath = path.dirname(process.execPath);
  const env = { ...process.env, PATH: isolatedPath, Path: isolatedPath };
  const result = spawnSync(process.execPath, [doctor], { cwd: factoryRoot, encoding: "utf8", env });
  // Le dossier de Node peut contenir corepack ; seul Git est garanti absent de ce PATH.
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /ERREUR — Git \(absent\) → installer Git/);
  assert.match(result.stdout, /AVERTISSEMENT — GitHub CLI \(absent\)/);
  assert.match(result.stderr, /pas prêt/);
});
