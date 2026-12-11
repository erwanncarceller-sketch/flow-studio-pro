#!/usr/bin/env node

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

const skillsRoot = path.join(factoryRoot, "skills");
const errors = [];
const entries = await readdir(skillsRoot, { withFileTypes: true });

for (const entry of entries.filter((item) => item.isDirectory())) {
  const skillPath = path.join(skillsRoot, entry.name, "SKILL.md");
  const uiPath = path.join(skillsRoot, entry.name, "agents", "openai.yaml");
  let skill;
  let ui;
  try {
    [skill, ui] = await Promise.all([readFile(skillPath, "utf8"), readFile(uiPath, "utf8")]);
  } catch {
    errors.push(`${entry.name} : SKILL.md ou agents/openai.yaml absent`);
    continue;
  }
  if (!/^---\r?\n/.test(skill)) errors.push(`${entry.name} : frontmatter absent`);
  if (!skill.includes(`name: ${entry.name}`)) errors.push(`${entry.name} : name incohérent`);
  if (!/^description: .{30,}$/m.test(skill)) errors.push(`${entry.name} : description insuffisante`);
  if (/\[TODO|TODO:|example skill/i.test(skill)) errors.push(`${entry.name} : marqueur de scaffold restant`);
  if (!ui.includes(`$${entry.name}`)) errors.push(`${entry.name} : default_prompt sans invocation explicite`);
}

// Cohérence skill ↔ commande Cursor ↔ règle .mdc : la skill est la source ; chaque commande et chaque
// règle (hors socle commun sans renvoi) doit citer une skill existante, et chaque skill doit avoir les deux.
const skillNames = entries.filter((item) => item.isDirectory()).map((item) => item.name);
const referenced = { commands: new Map(), rules: new Map() };
for (const [kind, directory, extension] of [["commands", ".cursor/commands", ".md"], ["rules", ".cursor/rules", ".mdc"]]) {
  let files = [];
  try {
    files = (await readdir(path.join(factoryRoot, directory))).filter((file) => file.endsWith(extension)).sort();
  } catch {
    errors.push(`${directory} : dossier absent`);
  }
  for (const file of files) {
    const text = await readFile(path.join(factoryRoot, directory, file), "utf8");
    const cited = [...new Set([...text.matchAll(/skills\/([a-z0-9-]+)\//g)].map((match) => match[1]))];
    if (cited.length === 0 && kind === "rules" && /^alwaysApply: true$/m.test(text)) continue;
    if (cited.length === 0) errors.push(`${directory}/${file} : aucune skill citée`);
    for (const name of cited) {
      if (!skillNames.includes(name)) errors.push(`${directory}/${file} : skill inconnue ${name}`);
      else referenced[kind].set(name, [...(referenced[kind].get(name) ?? []), file]);
    }
  }
}
for (const name of skillNames) {
  if (!referenced.commands.has(name)) errors.push(`${name} : aucune commande Cursor ne la cite`);
  if (!referenced.rules.has(name)) errors.push(`${name} : aucune règle .mdc ne la cite`);
}if (errors.length > 0) {
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Skills valides : ${entries.filter((item) => item.isDirectory()).length}.`);
}
