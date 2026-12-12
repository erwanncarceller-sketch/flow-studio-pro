#!/usr/bin/env node
import { access } from "node:fs/promises";
import path from "node:path";
import { factoryRoot, loadConfig } from "./lib/factory-core.mjs";
import { commandVersion } from "./lib/run-command.mjs";

// Retourne { version, onPath } : onPath est faux quand pnpm n'est joignable qu'à travers « corepack pnpm ».
// Dans ce cas, « corepack pnpm check » échoue dans un projet généré, car ses scripts rappellent « pnpm » directement.
function pnpmVersion() {
  const direct = commandVersion("pnpm");
  if (direct) return { version: direct, onPath: true };
  const env = { ...process.env, COREPACK_ENABLE_DOWNLOAD_PROMPT: "0" };
  const viaCorepack = commandVersion("corepack", ["pnpm", "--version"], { env });
  return viaCorepack ? { version: `${viaCorepack} via corepack`, onPath: false } : null;
}

const pnpmShimHint =
  process.platform === "win32"
    ? "pnpm n’est pas dans le PATH : les scripts des sites générés (pnpm check) échoueront. Exécuter corepack enable (terminal administrateur), ou corepack enable --install-directory \"$env:LOCALAPPDATA\\corepack-shims\" pnpm puis ajouter ce dossier au PATH"
    : "pnpm n’est pas dans le PATH : les scripts des sites générés (pnpm check) échoueront. Exécuter corepack enable, ou corepack enable --install-directory ~/.local/bin pnpm";

async function main() {
  const config = await loadConfig();
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const pnpm = pnpmVersion();
  const git = commandVersion("git");
  const gh = commandVersion("gh");
  // [libellé, ok, détail, indice de correction, bloquant]
  const checks = [
    ["Node.js", nodeMajor >= config.minimumNodeMajor, process.versions.node, `installer Node.js ${config.minimumNodeMajor} ou plus récent (voir .nvmrc, par exemple fnm use ${config.minimumNodeMajor})`, true],
    ["pnpm", Boolean(pnpm), pnpm?.version ?? "absent", "exécuter corepack enable, ou utiliser corepack pnpm <script>", true],
    ...(pnpm && !pnpm.onPath ? [["pnpm dans le PATH", false, "absent", pnpmShimHint, false]] : []),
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
