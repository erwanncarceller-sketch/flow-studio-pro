#!/usr/bin/env node

import { createProject, listPresets } from "./lib/factory-core.mjs";

function usage() {
  console.log(`FlowStudioPro

Commandes :
  node tooling/factory.mjs list
  node tooling/factory.mjs create <slug> [--name "Nom"] [--preset minimal|marketing|portfolio|studio] [--target chemin] [--no-git]

La création est locale. Git est initialisé sans commit, sauf avec --no-git. Aucune installation ou publication automatique.`);
}

const valueOptions = new Set(["--name", "--preset", "--target"]);
const flagOptions = new Set(["--no-git"]);

function parseCreateOptions(args) {
  const values = {};
  const flags = new Set();
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (flagOptions.has(argument)) {
      flags.add(argument);
      continue;
    }
    if (!valueOptions.has(argument)) throw new Error(`Option inconnue : ${argument}. Options : ${[...valueOptions, ...flagOptions].join(", ")}.`);
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Valeur manquante pour ${argument}.`);
    values[argument] = value;
    index += 1;
  }
  return { flags, values };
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
    return;
  }

  if (command !== "create") throw new Error(`Commande inconnue : ${command}`);

  const slug = args[0];
  if (!slug || slug.startsWith("--")) throw new Error("Le slug du projet est requis en premier argument.");

  const { flags, values } = parseCreateOptions(args.slice(1));
  const result = await createProject({
    slug,
    name: values["--name"],
    preset: values["--preset"],
    target: values["--target"],
    initializeGit: flags.has("--no-git") ? false : undefined
  });

  console.log(`Projet créé : ${result.destination}`);
  console.log(`Preset : ${result.preset}`);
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
