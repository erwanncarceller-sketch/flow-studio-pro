#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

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
  console.log("Réutilisation : reprendre le comportement, conserver clavier et fallback, puis adapter les tokens du projet.");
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

  throw new Error(`Commande inconnue : ${command}`);
}

main().catch((error) => {
  console.error(`Échec pattern : ${error.message}`);
  process.exitCode = 1;
});
