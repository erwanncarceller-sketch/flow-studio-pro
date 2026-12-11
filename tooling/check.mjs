#!/usr/bin/env node
import { readdirSync } from "node:fs";
import path from "node:path";
import { runSteps } from "./lib/check-runner.mjs";
import { factoryRoot } from "./lib/factory-core.mjs";

const testDirectory = path.join(factoryRoot, "tooling/tests");
const testFiles = readdirSync(testDirectory)
  .filter((file) => file.endsWith(".test.mjs"))
  .sort()
  .map((file) => path.join(testDirectory, file));

const failures = runSteps([
  ["catalogue", [path.join(factoryRoot, "tooling/catalog-check.mjs")]],
  ["thèmes", [path.join(factoryRoot, "tooling/theme-check.mjs")]],
  ["skills", [path.join(factoryRoot, "tooling/skill-check.mjs")]],
  ["sécurité", [path.join(factoryRoot, "tooling/security-check.mjs")]],
  ["tests", ["--test", ...testFiles]]
], { cwd: factoryRoot });

if (failures.length > 0) process.exit(1);
console.log("\nTous les contrôles de l’usine sont réussis.");
