#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

const checks = [
  ["catalogue", "tooling/catalog-check.mjs"],
  ["skills", "tooling/skill-check.mjs"],
  ["sécurité", "tooling/security-check.mjs"]
];

for (const [label, script] of checks) {
  console.log(`\n[${label}]`);
  const result = spawnSync(process.execPath, [path.join(factoryRoot, script)], {
    cwd: factoryRoot,
    encoding: "utf8",
    stdio: "inherit"
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log("\n[tests]");
const testDirectory = path.join(factoryRoot, "tooling/tests");
const testFiles = readdirSync(testDirectory)
  .filter((file) => file.endsWith(".test.mjs"))
  .sort()
  .map((file) => path.join(testDirectory, file));
const tests = spawnSync(process.execPath, ["--test", ...testFiles], {
  cwd: factoryRoot,
  encoding: "utf8",
  stdio: "inherit"
});
if (tests.status !== 0) process.exit(tests.status ?? 1);

console.log("\nTous les contrôles de l’usine sont réussis.");
