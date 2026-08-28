#!/usr/bin/env node

import { access } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { factoryRoot, loadConfig } from "./lib/factory-core.mjs";

function commandVersion(command, args = ["--version"]) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
}

async function main() {
  const config = await loadConfig();
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const checks = [
    ["Node.js", nodeMajor >= config.minimumNodeMajor, process.versions.node],
    ["pnpm", Boolean(commandVersion("pnpm")), commandVersion("pnpm") ?? "absent"],
    ["Git", Boolean(commandVersion("git")), commandVersion("git") ?? "absent"]
  ];

  for (const relativePath of ["AGENTS.md", "catalog/assets.json", "templates/base-next", "tooling/factory.mjs"]) {
    try {
      await access(path.join(factoryRoot, relativePath));
      checks.push([relativePath, true, "présent"]);
    } catch {
      checks.push([relativePath, false, "absent"]);
    }
  }

  for (const [label, ok, detail] of checks) {
    console.log(`${ok ? "OK" : "ERREUR"} — ${label} (${detail})`);
  }

  if (checks.some(([, ok]) => !ok)) {
    throw new Error("L’environnement n’est pas prêt.");
  }

  console.log("Environnement prêt pour créer des sites.");
}

main().catch((error) => {
  console.error(`Doctor : ${error.message}`);
  process.exitCode = 1;
});
