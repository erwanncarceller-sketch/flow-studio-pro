#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

const testDirectory = path.join(factoryRoot, "tooling/tests");
const testFiles = readdirSync(testDirectory)
  .filter((file) => file.endsWith(".test.mjs"))
  .sort()
  .map((file) => path.join(testDirectory, file));

const steps = [
  ["catalogue", [path.join(factoryRoot, "tooling/catalog-check.mjs")]],
  ["skills", [path.join(factoryRoot, "tooling/skill-check.mjs")]],
  ["sécurité", [path.join(factoryRoot, "tooling/security-check.mjs")]],
  ["tests", ["--test", ...testFiles]]
];

const failures = [];
for (const [label, args] of steps) {
  console.log(`\n[${label}]`);
  const result = spawnSync(process.execPath, args, {
    cwd: factoryRoot,
    encoding: "utf8",
    stdio: "inherit"
  });
  if (result.status !== 0) failures.push(label);
}

console.log("\n[résumé]");
for (const [label] of steps) console.log(`${failures.includes(label) ? "ÉCHEC" : "OK   "} ${label}`);
if (failures.length > 0) {
  console.error(`\n${failures.length} étape(s) en échec : ${failures.join(", ")}.`);
  process.exit(1);
}
console.log("\nTous les contrôles de l’usine sont réussis.");
