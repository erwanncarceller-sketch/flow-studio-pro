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
  if (!skill.startsWith("---\n")) errors.push(`${entry.name} : frontmatter absent`);
  if (!skill.includes(`name: ${entry.name}`)) errors.push(`${entry.name} : name incohérent`);
  if (!/^description: .{30,}$/m.test(skill)) errors.push(`${entry.name} : description insuffisante`);
  if (/\[TODO|TODO:|example skill/i.test(skill)) errors.push(`${entry.name} : marqueur de scaffold restant`);
  if (!ui.includes(`$${entry.name}`)) errors.push(`${entry.name} : default_prompt sans invocation explicite`);
}

if (errors.length > 0) {
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Skills valides : ${entries.filter((item) => item.isDirectory()).length}.`);
}
