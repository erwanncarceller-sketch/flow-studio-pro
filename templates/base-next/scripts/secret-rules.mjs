// Source unique des règles de détection, partagée par l’usine (tooling/lib/secret-rules.mjs)
// et par chaque projet généré. Ne jamais afficher la valeur détectée : seulement fichier, ligne et règle.
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const placeholder = String.raw`(?!replace_me\b|your_[a-z_]+\b|example\b|changeme\b|<|\$\{)`;

export const secretRules = [
  ["private-key", /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/],
  ["aws-access-key", /\bAKIA[0-9A-Z]{16}\b/],
  ["github-token", /\b(?:gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ["openai-key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/],
  ["stripe-live-key", /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/],
  ["slack-token", /\bxox[abposr]-[A-Za-z0-9-]{10,}\b/],
  ["slack-webhook", /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9]+\/[A-Za-z0-9]+\/[A-Za-z0-9]+/],
  ["google-api-key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["url-credentials", new RegExp(String.raw`\b[a-z][a-z0-9+.-]*:\/\/[^\s:@\/"'<>]+:(?!password@|pass@|changeme@|replace_me@)${placeholder}[^\s@\/"'<>]{3,}@[^\s"'<>]`, "i")],
  ["generic-secret-assignment", new RegExp(String.raw`\b(?:API_KEY|AUTH_TOKEN|ACCESS_TOKEN|CLIENT_SECRET|PASSWORD|SECRET_KEY)\s*=\s*["']?${placeholder}[^\s"'#]{8,}`, "i")],
  ["generic-secret-property", new RegExp(String.raw`["']?\b(?:api[_-]?key|apikey|secret[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|password)["']?\s*:\s*["']${placeholder}[^"'\s]{12,}["']`, "i")]
];

// Marqueurs provisoires qui bloquent une publication publique (release-check, garde-fou GitHub public).
export const placeholderPatterns = [
  /À compléter/i,
  /À confirmer/i,
  /contact@example\.com/i,
  /replace_me/i,
  /your_[a-z_]+/i
];

export const defaultIgnoredDirectories = new Set([".git", ".next", "build", "coverage", "dist", "node_modules", "out"]);

export function scanText(content, rules = secretRules) {
  const findings = [];
  const lines = content.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    for (const [rule, pattern] of rules) {
      if (pattern.test(lines[index])) findings.push({ line: index + 1, rule });
    }
  }
  return findings;
}

export async function readScannableText(file) {
  const metadata = await stat(file).catch(() => null);
  if (!metadata?.isFile() || metadata.size > 1_000_000) return null;
  let content;
  try {
    content = await readFile(file, "utf8");
  } catch {
    return null;
  }
  return content.includes("\u0000") ? null : content;
}

export async function collectFiles(directory, ignored = defaultIgnoredDirectories) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(entryPath, ignored));
    else if (entry.isFile()) files.push(entryPath);
  }
  return files;
}

// Analyse une liste de fichiers (chemins absolus) et renvoie { file, line, rule } relatifs à root.
export async function scanFiles(root, files, rules = secretRules) {
  const findings = [];
  for (const file of files) {
    const content = await readScannableText(file);
    if (content === null) continue;
    for (const finding of scanText(content, rules)) {
      findings.push({ file: path.relative(root, file).replaceAll("\\", "/"), ...finding });
    }
  }
  return findings;
}
