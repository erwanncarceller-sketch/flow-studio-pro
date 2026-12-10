#!/usr/bin/env node
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";
import { collectFiles, defaultIgnoredDirectories, scanFiles, secretRules } from "./lib/secret-rules.mjs";

const ignoredDirectories = new Set([...defaultIgnoredDirectories, "_archive", "_private"]);

// Règle propre à l’usine : aucun chemin de poste personnel dans la partie versionnée.
const rules = [
  ...secretRules,
  ["personal-path", /(?:^|[^A-Za-z0-9_])(?:\/Users\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\Users\\[A-Za-z0-9._-]+\\)/]
];

async function main() {
  const scanRoot = process.argv[2] ? path.resolve(process.argv[2]) : factoryRoot;
  const files = await collectFiles(scanRoot, ignoredDirectories);
  const findings = await scanFiles(scanRoot, files, rules);

  if (findings.length > 0) {
    for (const finding of findings) {
      console.error(`- ${finding.file}:${finding.line} [${finding.rule}]`);
    }
    throw new Error(`${findings.length} secret(s) ou chemin(s) personnel(s) potentiel(s) détecté(s). Les valeurs ne sont pas affichées.`);
  }

  console.log(`Sécurité : ${files.length} fichiers contrôlés, aucun secret potentiel détecté.`);
}

main().catch((error) => {
  console.error(`Échec sécurité : ${error.message}`);
  process.exitCode = 1;
});
