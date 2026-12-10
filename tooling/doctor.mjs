#!/usr/bin/env node
import { access } from "node:fs/promises";
import path from "node:path";
import { factoryRoot, loadConfig } from "./lib/factory-core.mjs";
import { commandVersion } from "./lib/run-command.mjs";

function pnpmVersion() {
  const direct = commandVersion("pnpm");
  if (direct) return direct;
  const env = { ...process.env, COREPACK_ENABLE_DOWNLOAD_PROMPT: "0" };
  const viaCorepack = commandVersion("corepack", ["pnpm", "--version"], { env });
  return viaCorepack ? `${viaCorepack} via corepack` : null;
}

async function main() {
  const config = await loadConfig();
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const pnpm = pnpmVersion();
  const git = commandVersion("git");
  const gh = commandVersion("gh");
  // [libellé, ok, détail, indice de correction, bloquant]
  const checks = [
    ["Node.js", nodeMajor >= config.minimumNodeMajor, process.versions.node, `installer Node.js ${config.minimumNodeMajor} ou plus récent (voir .nvmrc, par exemple fnm use ${config.minimumNodeMajor})`, true],
    ["pnpm", Boolean(pnpm), pnpm ?? "absent", "exécuter corepack enable, ou utiliser corepack pnpm <script>", true],
    ["Git", Boolean(git), git ?? "absent", "installer Git depuis https://git-scm.com", true],
    ["GitHub CLI", Boolean(gh), gh ?? "absent", "installer gh (https://cli.github.com) puis gh auth login ; requis seulement pour publier", false]
  ];

  for (const relativePath of ["AGENTS.md", "catalog/assets.json", "templates/base-next", "tooling/factory.mjs"]) {
    try {
      await access(path.join(factoryRoot, relativePath));
      checks.push([relativePath, true, "présent", "", true]);
    } catch {
      checks.push([relativePath, false, "absent", "relancer depuis la racine d’un clone complet de l’usine", true]);
    }
  }

  for (const [label, ok, detail, hint, blocking] of checks) {
    const level = ok ? "OK" : blocking ? "ERREUR" : "AVERTISSEMENT";
    console.log(`${level} — ${label} (${detail})${ok ? "" : ` → ${hint}`}`);
  }

  if (checks.some(([, ok, , , blocking]) => !ok && blocking)) {
    throw new Error("L’environnement n’est pas prêt.");
  }
  console.log("Environnement prêt pour créer des sites.");
}

main().catch((error) => {
  console.error(`Doctor : ${error.message}`);
  process.exitCode = 1;
});
