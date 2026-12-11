#!/usr/bin/env node

import path from "node:path";
import { loadBrief } from "./lib/brief.mjs";
import { createProject, listPresets, listThemes } from "./lib/factory-core.mjs";

function usage() {
  console.log(`FlowStudioPro

Commandes :
  node tooling/factory.mjs list
  node tooling/factory.mjs create <slug> [--name "Nom"] [--preset minimal|marketing|portfolio|studio] [--theme id] [--target chemin] [--no-git] [--dry-run]
  node tooling/factory.mjs create [slug] --brief brief.json [options]

--brief lit un brief structuré (voir brief.schema.json) ; le slug est alors facultatif.
Les options explicites priment sur le brief. --dry-run affiche les fichiers et valeurs sans rien écrire.
La création est locale. Git est initialisé sans commit, sauf avec --no-git. Aucune installation ou publication automatique.`);
}

const valueOptions = new Set(["--name", "--preset", "--target", "--brief", "--theme"]);
const flagOptions = new Set(["--no-git", "--dry-run"]);

function parseCreateOptions(args) {
  const values = {};
  const flags = new Set();
  const positionals = [];
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (flagOptions.has(argument)) {
      flags.add(argument);
      continue;
    }
    if (!argument.startsWith("--")) {
      positionals.push(argument);
      continue;
    }
    if (!valueOptions.has(argument)) throw new Error(`Option inconnue : ${argument}. Options : ${[...valueOptions, ...flagOptions].join(", ")}.`);
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Valeur manquante pour ${argument}.`);
    values[argument] = value;
    index += 1;
  }
  if (positionals.length > 1) throw new Error(`Argument inattendu : ${positionals[1]}`);
  return { flags, positionals, values };
}

async function main() {
  const [command, ...args] = process.argv.slice(2);

  if (!command || command === "help" || command === "--help" || command === "-h") {
    usage();
    return;
  }

  if (command === "list") {
    const presets = await listPresets();
    console.log(`Presets disponibles : ${presets.join(", ")}`);
    console.log(`Thèmes disponibles : ${(await listThemes()).join(", ")}`);
    return;
  }

  if (command !== "create") throw new Error(`Commande inconnue : ${command}`);

  const { flags, positionals, values } = parseCreateOptions(args);
  const slug = positionals[0];
  const brief = values["--brief"] ? await loadBrief(path.resolve(values["--brief"]), { themes: await listThemes() }) : undefined;
  if (!slug && !brief) throw new Error("Le slug du projet est requis en premier argument (ou fournir --brief).");

  const result = await createProject({
    slug,
    name: values["--name"],
    preset: values["--preset"],
    theme: values["--theme"],
    target: values["--target"],
    brief,
    dryRun: flags.has("--dry-run"),
    initializeGit: flags.has("--no-git") ? false : undefined
  });

  if (result.dryRun) {
    console.log(`Simulation (aucun fichier écrit) : ${result.destination}`);
    console.log(`Preset : ${result.preset} · Thème : ${result.theme}`);
    for (const [key, value] of Object.entries(result.values)) console.log(`  ${key} : ${value}`);
    if (result.patterns.length > 0) console.log(`Patterns installés à la création : ${result.patterns.join(", ")}`);
    console.log(`Fichiers (${result.files.length}) :`);
    for (const file of result.files) console.log(`  ${file}`);
    return;
  }

  console.log(`Projet créé : ${result.destination}`);
  console.log(`Preset : ${result.preset} · Thème : ${result.theme}`);
  console.log(`Git : ${result.gitInitialized ? "initialisé sur main, sans commit" : "non initialisé"}`);
  console.log("Étapes suivantes :");
  console.log(`  cd ${JSON.stringify(result.destination)}`);
  console.log("  pnpm install");
  console.log("  pnpm check");
  console.log("  pnpm dev");
}

main().catch((error) => {
  console.error(`Erreur : ${error.message}`);
  process.exitCode = 1;
});
