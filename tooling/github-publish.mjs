#!/usr/bin/env node

import { buildCreateArgs, guardBlockers, inspectRepository, publicationModes, publishBlockers, runGitHubPublish, validateRepositoryName } from "./lib/github-publish-core.mjs";

function usage() {
  console.log(`Publication GitHub privée

Commandes :
  node tooling/github-publish.mjs guard --project <chemin> [--mode private|public]
  node tooling/github-publish.mjs check --project <chemin>
  node tooling/github-publish.mjs plan --project <chemin> --repo <nom>
  node tooling/github-publish.mjs publish --project <chemin> --repo <nom> --confirm-private

guard vérifie les fichiers suivis et leur contenu (secrets) ; --mode public bloque aussi les marqueurs « À compléter ».
check exige un dépôt propre, commité et sans remote origin.
plan affiche la commande privée prévue sans contacter GitHub.
publish crée uniquement un dépôt GitHub privé.`);
}

function parseArguments(args) {
  const values = {};
  const flags = new Set();
  const allowedValues = new Set(["--project", "--repo", "--mode"]);
  const allowedFlags = new Set(["--confirm-private"]);

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (allowedFlags.has(argument)) {
      flags.add(argument);
      continue;
    }
    if (!allowedValues.has(argument)) throw new Error(`Option inconnue : ${argument}`);
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Valeur manquante pour ${argument}.`);
    values[argument] = value;
    index += 1;
  }

  return { flags, values };
}

function printReport(report) {
  console.log(`Projet : ${report.gitRoot}`);
  console.log(`Branche : ${report.branch || "non définie"}`);
  console.log(`Fichiers suivis : ${report.trackedCount}`);
  console.log(`Changements non commités : ${report.dirtyCount}`);
  console.log(`Commit présent : ${report.hasCommit ? "oui" : "non"}`);
  console.log(`Remote origin : ${report.origin ? "présent" : "absent"}`);

  console.log(`Mode de contrôle : ${report.mode}`);

  for (const finding of report.forbidden) {
    console.error(`- ${finding.file} [${finding.reason}]`);
  }
  // Seuls fichier, ligne et règle sont affichés, jamais la valeur détectée.
  for (const finding of [...report.secrets, ...report.placeholders]) {
    console.error(`- ${finding.file}:${finding.line} [${finding.rule}]`);
  }
}

async function main() {
  const [command, ...rawArgs] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help" || command === "-h") {
    usage();
    return;
  }
  if (!["guard", "check", "plan", "publish"].includes(command)) throw new Error(`Commande inconnue : ${command}`);

  const { flags, values } = parseArguments(rawArgs);
  const projectPath = values["--project"];
  if (!projectPath) throw new Error("Le chemin du projet est requis.");

  const mode = values["--mode"] ?? "private";
  if (!publicationModes.has(mode)) throw new Error(`Mode inconnu : ${mode}. Utiliser private ou public.`);
  if (command === "publish" && mode !== "private") throw new Error("publish crée uniquement un dépôt privé : --mode public n’est accepté que par guard.");

  const report = await inspectRepository(projectPath, { mode });
  printReport(report);

  const guard = guardBlockers(report);
  if (guard.length > 0) throw new Error(`Publication refusée : ${guard.join("; ")}.`);
  if (command === "guard") {
    console.log("Garde-fou GitHub réussi.");
    return;
  }

  const blockers = publishBlockers(report);
  if (blockers.length > 0) throw new Error(`Publication non prête : ${blockers.join("; ")}.`);
  console.log("Précontrôle GitHub réussi.");

  if (command === "check") return;

  const repository = validateRepositoryName(values["--repo"]);
  if (command === "plan") {
    console.log(`Plan sans exécution : gh ${buildCreateArgs({ repository, projectPath }).join(" ")}`);
    return;
  }

  if (!flags.has("--confirm-private")) throw new Error("Confirmation privée absente. Aucune ressource GitHub n’a été créée.");

  runGitHubPublish({ projectPath: report.gitRoot, repository });
  console.log(`Dépôt GitHub privé créé et poussé : ${repository}`);
}

main().catch((error) => {
  console.error(`GitHub : ${error.message}`);
  process.exitCode = 1;
});
