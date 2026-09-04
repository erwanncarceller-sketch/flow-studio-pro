#!/usr/bin/env node

import path from "node:path";
import { archiveLearning, captureLearning, listLearning, promoteLearning, summarizeLearning } from "./lib/learning-core.mjs";
import { factoryRoot } from "./lib/factory-core.mjs";

const inbox = path.join(factoryRoot, "_private", "learning-inbox");
const archive = path.join(factoryRoot, "_private", "learning-archive");
const promotionsPath = path.join(factoryRoot, "catalog", "promotions.json");

function option(args, name) {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`Valeur manquante pour ${name}.`);
  return value;
}

function csv(value) {
  return value?.split(",").map((item) => item.trim()).filter(Boolean) ?? [];
}

function usage() {
  console.log(`FlowStudioPro learning

Commandes :
  node tooling/learning.mjs list
  node tooling/learning.mjs report
  node tooling/learning.mjs capture --id identifiant --learning-key lecon --context-key contexte-generique --title "Titre" --rule "Règle" --limits "Limites" --context "Contexte générique" --proof "Preuve"
  node tooling/learning.mjs archive --file capture.json --decision deferred|rejected
  node tooling/learning.mjs promote --files capture-a.json,capture-b.json --asset actif-catalogue --status tested|stable --checks "pnpm check,clavier vérifié"

Les captures restent privées. Une promotion exige deux contextes anonymes distincts et laisse un registre versionné sans donnée client.`);
}

function printCandidates(candidates) {
  if (candidates.length === 0) return console.log("Aucun apprentissage en attente.");
  for (const candidate of candidates) {
    if (!candidate.valid) console.log(`${candidate.file} | invalide | ${candidate.error}`);
    else console.log(`${candidate.file} | ${candidate.learningKey} | ${candidate.contextKey} | ${candidate.createdAt}`);
  }
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help") return usage();

  if (command === "list") {
    return printCandidates(await listLearning(inbox));
  }

  if (command === "report") {
    const report = summarizeLearning(await listLearning(inbox));
    if (report.groups.length === 0) console.log("Aucune leçon valide à revoir.");
    for (const group of report.groups) {
      console.log(`${group.learningKey} | ${group.contextKeys.length} contexte(s) | ${group.reviewReady ? "prêt pour revue" : "à conserver comme candidat"}`);
    }
    for (const candidate of report.invalid) console.log(`${candidate.file} | invalide | ${candidate.error}`);
    return;
  }

  if (command === "capture") {
    const fields = ["id", "learning-key", "context-key", "title", "rule", "limits", "context", "proof"];
    const values = Object.fromEntries(fields.map((field) => [field, option(args, `--${field}`)]));
    const destination = await captureLearning({
      id: values.id,
      learningKey: values["learning-key"],
      contextKey: values["context-key"],
      title: values.title,
      rule: values.rule,
      limits: values.limits,
      context: values.context,
      proof: values.proof,
    }, inbox);
    console.log(`Apprentissage capturé localement : ${path.relative(factoryRoot, destination)}`);
    console.log("Aucune promotion automatique n’a été effectuée.");
    return;
  }

  if (command === "archive") {
    const destination = await archiveLearning({ file: option(args, "--file"), decision: option(args, "--decision") }, inbox, archive);
    console.log(`Capture archivée : ${path.relative(factoryRoot, destination)}`);
    return;
  }

  if (command === "promote") {
    const promotion = await promoteLearning({
      files: csv(option(args, "--files")),
      assetId: option(args, "--asset"),
      targetStatus: option(args, "--status"),
      checks: csv(option(args, "--checks")),
    }, { inbox, archive, promotionsPath });
    console.log(`Promotion enregistrée : ${promotion.id}`);
    return;
  }

  throw new Error(`Commande inconnue : ${command}`);
}

main().catch((error) => {
  console.error(`Échec apprentissage : ${error.message}`);
  process.exitCode = 1;
});
