#!/usr/bin/env node

import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

const ignoredDirectories = new Set([
  ".git",
  ".next",
  "_archive",
  "_private",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "out"
]);

const rules = [
  ["private-key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["aws-access-key", /\bAKIA[0-9A-Z]{16}\b/],
  ["github-token", /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/],
  ["openai-key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/],
  ["stripe-live-key", /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/],
  ["personal-path", /(?:^|[^A-Za-z0-9_])(?:\/Users\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\Users\\[A-Za-z0-9._-]+\\)/],
  ["generic-secret-assignment", /\b(?:API_KEY|AUTH_TOKEN|ACCESS_TOKEN|CLIENT_SECRET|PASSWORD|SECRET_KEY)\s*=\s*["']?(?!replace_me\b|your_[a-z_]+\b|example\b|changeme\b)[^\s"'#]{8,}/i]
];

async function collectFiles(directory) {
  const files = [];
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(entryPath));
    else if (entry.isFile()) files.push(entryPath);
  }

  return files;
}

async function main() {
  const findings = [];
  const scanRoot = process.argv[2] ? path.resolve(process.argv[2]) : factoryRoot;
  const files = await collectFiles(scanRoot);

  for (const file of files) {
    const metadata = await stat(file);
    if (metadata.size > 1_000_000) continue;

    let content;
    try {
      content = await readFile(file, "utf8");
    } catch {
      continue;
    }

    if (content.includes("\u0000")) continue;
    const lines = content.split("\n");

    for (let index = 0; index < lines.length; index += 1) {
      for (const [rule, pattern] of rules) {
        if (pattern.test(lines[index])) {
          findings.push({ file: path.relative(scanRoot, file), line: index + 1, rule });
        }
      }
    }
  }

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
