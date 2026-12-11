#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { parseArgs } from "node:util";
import { runSteps } from "./lib/check-runner.mjs";
import { factoryRoot, planUpgrade } from "./lib/factory-core.mjs";

const upgradeLabels = {
  identique: "identique",
  "mise-a-jour": "mise à jour disponible (fichier non modifié localement)",
  "modifie-localement": "modifié localement (l’usine n’a pas changé)",
  conflit: "conflit : modifié localement et dans l’usine",
  "deja-aligne": "déjà aligné sur l’usine",
  "nouveau-dans-usine": "nouveau dans l’usine",
  "retire-de-usine": "retiré de l’usine",
  "supprime-localement": "supprimé localement",
  "non-comparable": "non comparable (projet sans jetons dans .factory.json)"
};

function usage() {
  console.log(`FlowStudioPro : CLI unifiée
Commandes :
  node tooling/flow.mjs create <slug> [options]        voir node tooling/factory.mjs --help
  node tooling/flow.mjs list                           presets et thèmes
  node tooling/flow.mjs pattern list|inspect|add ...   voir node tooling/patterns.mjs --help
  node tooling/flow.mjs audit                          contrôles de l’usine hors tests (catalogue, thèmes, skills, sécurité)
  node tooling/flow.mjs upgrade <projet> [--json]      rapport fichier par fichier entre un projet généré et l’usine
upgrade est en lecture seule : il n’écrit ni n’écrase rien dans le projet.
Les scripts pnpm existants (site:create, pattern:add, check…) restent valables.`);
}

function forward(script, args) {
  const result = spawnSync(process.execPath, [path.join(factoryRoot, "tooling", script), ...args], { stdio: "inherit" });
  process.exitCode = result.status ?? 1;
}

async function upgrade(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { project: { type: "string" }, json: { type: "boolean", default: false } }
  });
  if (positionals.length > 1) throw new Error(`Argument en trop : ${positionals[1]}`);
  const project = values.project ?? positionals[0];
  if (!project) throw new Error("Chemin du projet manquant : flow upgrade <projet>.");
  const report = await planUpgrade(path.resolve(project));
  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  console.log(`Projet : ${report.projectDir}`);
  console.log(`Preset : ${report.preset} · Thème : ${report.theme}`);
  console.log(`Version de l’usine : projet ${report.projectFactoryVersion}, usine ${report.factoryVersion}`);
  console.log(`Gabarit : ${report.templateChanged ? "modifié depuis la création du projet" : "identique à la création"}`);
  if (!report.hasTokens) console.log("Ce projet ne conserve pas les jetons de création : les fichiers qui en dépendent ne sont pas comparables.");
  for (const { path: file, status } of report.files) if (status !== "identique") console.log(`  ${file} : ${upgradeLabels[status]}`);
  const summary = Object.entries(report.counts).map(([status, count]) => `${count} ${status}`).join(", ");
  console.log(`Résumé : ${summary || "aucun fichier"}.`);
  console.log("Rien n’a été écrit. Reporter les changements à la main ou demander explicitement leur application.");
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help" || command === "-h") return usage();
  if (command === "create") return forward("factory.mjs", ["create", ...args]);
  if (command === "list") return forward("factory.mjs", ["list"]);
  if (command === "pattern") return forward("patterns.mjs", args);
  if (command === "upgrade") return upgrade(args);
  if (command === "audit") {
    parseArgs({ args, options: {} });
    const failures = runSteps([
      ["catalogue", [path.join(factoryRoot, "tooling/catalog-check.mjs")]],
      ["thèmes", [path.join(factoryRoot, "tooling/theme-check.mjs")]],
      ["skills", [path.join(factoryRoot, "tooling/skill-check.mjs")]],
      ["sécurité", [path.join(factoryRoot, "tooling/security-check.mjs")]]
    ], { cwd: factoryRoot });
    if (failures.length > 0) process.exitCode = 1;
    return;
  }
  throw new Error(`Commande inconnue : ${command}. Commandes : create, list, pattern, audit, upgrade.`);
}

main().catch((error) => {
  console.error(`Erreur : ${error.message}`);
  process.exitCode = 1;
});
