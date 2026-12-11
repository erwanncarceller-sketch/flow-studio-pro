#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";
import { applyInstall, lockFileName, planInstall } from "./lib/pattern-install.mjs";

async function loadPatterns() {
  const catalogPath = path.join(factoryRoot, "catalog", "patterns.json");
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  return catalog.patterns;
}

function usage() {
  console.log(`FlowStudioPro patterns

Commandes :
  node tooling/patterns.mjs list
  node tooling/patterns.mjs inspect <id>
  node tooling/patterns.mjs add <id> --project <chemin> [--dry-run] [--force]
add copie le composant TSX et son CSS dans app/components/patterns/ du projet et consigne les empreintes dans ${lockFileName}. Un fichier modifié localement n'est jamais écrasé sans --force ; --dry-run n'écrit rien.

Un pattern décrit un comportement réutilisable. Son apparence doit être remappée vers les tokens du projet ; il n'est jamais injecté automatiquement.`);
}

function printPattern(pattern) {
  console.log(`${pattern.title} (${pattern.id})`);
  console.log(`Statut : ${pattern.status}`);
  console.log(`Catégorie : ${pattern.category}`);
  console.log(`Comportement : ${pattern.description}`);
  console.log(`Sélecteur : ${pattern.selector}`);
  console.log(`Dépendances : ${pattern.dependencies.length === 0 ? "aucune" : pattern.dependencies.join(", ")}`);
  console.log(`Mouvement réduit : ${pattern.reducedMotion}`);
  console.log(`Installable : ${pattern.install ? `oui (pattern:add ${pattern.id} --project <chemin>)` : "non"}`);
  console.log("Réutilisation : reprendre le comportement, conserver clavier et fallback, puis adapter les tokens du projet.");
}

function parseAddOptions(args) {
  let id;
  let project;
  let dryRun = false;
  let force = false;
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === "--dry-run") dryRun = true;
    else if (argument === "--force") force = true;
    else if (argument === "--project") {
      project = args[index + 1];
      if (!project || project.startsWith("--")) throw new Error("Valeur manquante pour --project.");
      index += 1;
    } else if (argument.startsWith("--")) throw new Error(`Option inconnue : ${argument}. Options : --project, --dry-run, --force.`);
    else if (id === undefined) id = argument;
    else throw new Error(`Argument en trop : ${argument}`);
  }
  if (!id) throw new Error("Identifiant de pattern manquant.");
  if (!project) throw new Error("--project <chemin> est obligatoire.");
  return { id, project, dryRun, force };
}
async function addPattern(args, patterns) {
  const { id, project, dryRun, force } = parseAddOptions(args);
  const plan = await planInstall({ root: factoryRoot, patterns, id, projectDir: path.resolve(project), force });
  for (const file of plan.files) console.log(`${file.action.padEnd(9)} ${file.path} (${file.patternId})`);
  if (dryRun) {
    console.log(`Simulation : rien n'a été écrit (${plan.files.length} fichier(s), ${plan.conflicts.length} conflit(s)).`);
    if (plan.conflicts.length > 0) process.exitCode = 1;
    return;
  }
  await applyInstall(plan);
  console.log(`Installé : ${plan.order.join(", ")}. Manifeste : ${lockFileName}. Importer le composant depuis app/components/patterns/.`);
}
async function main() {
  const [command, id] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help") return usage();

  const patterns = await loadPatterns();
  if (command === "list") {
    for (const pattern of patterns) console.log(`${pattern.id} | ${pattern.status} | ${pattern.category} | ${pattern.title}`);
    return;
  }

  if (command === "inspect") {
    const pattern = patterns.find((item) => item.id === id);
    if (!pattern) throw new Error(`Pattern inconnu : ${id ?? "absent"}`);
    printPattern(pattern);
    return;
  }

  if (command === "add") return addPattern(process.argv.slice(3), patterns);
  throw new Error(`Commande inconnue : ${command}`);
}

main().catch((error) => {
  console.error(`Échec pattern : ${error.message}`);
  process.exitCode = 1;
});
