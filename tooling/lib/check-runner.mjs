import { spawnSync } from "node:child_process";

// Exécute chaque étape même après un échec, puis affiche un résumé.
// steps : [libellé, arguments passés à node]. Retourne la liste des étapes en échec.
export function runSteps(steps, { cwd, log = console.log, error = console.error } = {}) {
  const failures = [];
  for (const [label, args] of steps) {
    log(`\n[${label}]`);
    const result = spawnSync(process.execPath, args, { cwd, encoding: "utf8", stdio: "inherit" });
    if (result.status !== 0) failures.push(label);
  }

  log("\n[résumé]");
  for (const [label] of steps) log(`${failures.includes(label) ? "ÉCHEC" : "OK   "} ${label}`);
  if (failures.length > 0) error(`\n${failures.length} étape(s) en échec : ${failures.join(", ")}.`);
  return failures;
}
