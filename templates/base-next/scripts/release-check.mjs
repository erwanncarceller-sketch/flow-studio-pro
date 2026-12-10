import { readFile } from "node:fs/promises";
import { placeholderPatterns } from "./secret-rules.mjs";

const requiredFiles = ["content/site.ts", "content/legal.ts"];
const findings = [];

for (const file of requiredFiles) {
  const content = await readFile(file, "utf8");
  for (const pattern of placeholderPatterns) {
    if (pattern.test(content)) findings.push(`${file} contient encore une valeur provisoire (${pattern.source}).`);
  }
}

if (findings.length > 0) {
  for (const finding of findings) console.error(`- ${finding}`);
  console.error("Publication bloquée : complétez et vérifiez les informations éditoriales et légales.");
  process.exitCode = 1;
} else {
  console.log("Contrôle de publication réussi : aucun marqueur provisoire détecté.");
}
