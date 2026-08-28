import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const ignored = new Set([".git", ".next", "build", "coverage", "dist", "node_modules", "out"]);
const rules = [
  ["private-key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["aws-access-key", /\bAKIA[0-9A-Z]{16}\b/],
  ["github-token", /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/],
  ["provider-key", /\b(?:sk-(?:proj-)?|sk_live_|rk_live_)[A-Za-z0-9_-]{20,}\b/],
  ["generic-secret-assignment", /\b(?:API_KEY|AUTH_TOKEN|ACCESS_TOKEN|CLIENT_SECRET|PASSWORD|SECRET_KEY)\s*=\s*["']?(?!replace_me\b|your_[a-z_]+\b|example\b|changeme\b)[^\s"'#]{8,}/i]
];

async function collect(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collect(entryPath));
    else if (entry.isFile()) files.push(entryPath);
  }
  return files;
}

const findings = [];
const files = await collect(root);

for (const file of files) {
  if ((await stat(file)).size > 1_000_000) continue;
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
      if (pattern.test(lines[index])) findings.push({ file: path.relative(root, file), line: index + 1, rule });
    }
  }
}

if (findings.length > 0) {
  for (const finding of findings) console.error(`- ${finding.file}:${finding.line} [${finding.rule}]`);
  console.error(`${findings.length} secret(s) potentiel(s) détecté(s). Les valeurs ne sont pas affichées.`);
  process.exitCode = 1;
} else {
  console.log(`Sécurité : ${files.length} fichiers contrôlés, aucun secret potentiel détecté.`);
}
