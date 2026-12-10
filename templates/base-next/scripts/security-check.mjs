import { collectFiles, scanFiles } from "./secret-rules.mjs";

const root = process.cwd();
const files = await collectFiles(root);
const findings = await scanFiles(root, files);

if (findings.length > 0) {
  for (const finding of findings) console.error(`- ${finding.file}:${finding.line} [${finding.rule}]`);
  console.error(`${findings.length} secret(s) potentiel(s) détecté(s). Les valeurs ne sont pas affichées.`);
  process.exitCode = 1;
} else {
  console.log(`Sécurité : ${files.length} fichiers contrôlés, aucun secret potentiel détecté.`);
}
