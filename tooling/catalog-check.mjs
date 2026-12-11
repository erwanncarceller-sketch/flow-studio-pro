#!/usr/bin/env node

import { existsSync } from "node:fs";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { checkPatternEvidence } from "./lib/evidence.mjs";
import { checkPatternInstall } from "./lib/pattern-install.mjs";
import { factoryRoot, listThemes, loadConfig } from "./lib/factory-core.mjs";
import { checkPresetManifest, loadPresetManifest } from "./lib/preset-manifest.mjs";

const allowedTypes = new Set(["template", "preset", "pattern", "integration", "skill", "archive"]);
const allowedStatuses = new Set(["experimental", "tested", "stable", "quarantined"]);

async function main() {
  const catalogPath = path.join(factoryRoot, "catalog/assets.json");
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const patternsPath = path.join(factoryRoot, "catalog/patterns.json");
  const patternsCatalog = JSON.parse(await readFile(patternsPath, "utf8"));
  const promotionsPath = path.join(factoryRoot, "catalog/promotions.json");
  const promotionsCatalog = JSON.parse(await readFile(promotionsPath, "utf8"));
  const errors = [];
  const ids = new Set();

  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.assets)) {
    errors.push("structure racine invalide");
  } else {
    for (const asset of catalog.assets) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset.id ?? "")) errors.push(`id invalide : ${asset.id ?? "absent"}`);
      if (ids.has(asset.id)) errors.push(`id dupliqué : ${asset.id}`);
      ids.add(asset.id);
      if (!allowedTypes.has(asset.type)) errors.push(`type invalide pour ${asset.id}`);
      if (!allowedStatuses.has(asset.status)) errors.push(`statut invalide pour ${asset.id}`);
      if (typeof asset.description !== "string" || asset.description.length < 10) errors.push(`description insuffisante pour ${asset.id}`);
      if (!asset.path || path.isAbsolute(asset.path) || asset.path.split(/[\\/]/).includes("..")) {
        errors.push(`chemin non sûr pour ${asset.id}`);
        continue;
      }
      try {
        await access(path.join(factoryRoot, asset.path));
      } catch {
        errors.push(`chemin absent pour ${asset.id} : ${asset.path}`);
      }
    }
  }

  const patternCategories = new Set(["navigation", "button", "motion", "gallery", "hero", "section", "card", "faq", "pricing", "testimonial", "footer", "state"]);
  const patternIds = new Set();
  if (patternsCatalog.schemaVersion !== 1 || !Array.isArray(patternsCatalog.patterns)) {
    errors.push("structure du catalogue de patterns invalide");
  } else {
    for (const pattern of patternsCatalog.patterns) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pattern.id ?? "")) errors.push(`pattern id invalide : ${pattern.id ?? "absent"}`);
      if (patternIds.has(pattern.id)) errors.push(`pattern dupliqué : ${pattern.id}`);
      patternIds.add(pattern.id);
      if (!patternCategories.has(pattern.category)) errors.push(`catégorie invalide pour ${pattern.id}`);
      if (!allowedStatuses.has(pattern.status)) errors.push(`statut invalide pour ${pattern.id}`);
      if (typeof pattern.title !== "string" || pattern.title.length < 5) errors.push(`titre insuffisant pour ${pattern.id}`);
      if (typeof pattern.description !== "string" || pattern.description.length < 20) errors.push(`description insuffisante pour ${pattern.id}`);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pattern.showroomAnchor ?? "")) errors.push(`ancre invalide pour ${pattern.id}`);
      if (typeof pattern.selector !== "string" || pattern.selector.length < 3) errors.push(`sélecteur absent pour ${pattern.id}`);
      if (!Array.isArray(pattern.dependencies)) errors.push(`dépendances invalides pour ${pattern.id}`);
      if (typeof pattern.reducedMotion !== "string" || pattern.reducedMotion.length < 10) errors.push(`fallback mouvement absent pour ${pattern.id}`);
      if (pattern.install !== undefined) errors.push(...(await checkPatternInstall(pattern, patternsCatalog.patterns, factoryRoot)));
    }
  }

  const config = await loadConfig();
  const themeIds = await listThemes();
  for (const preset of config.presets) {
    if (preset === "minimal") {
      if (existsSync(path.join(factoryRoot, "presets/minimal"))) errors.push("preset minimal : gabarit nu, sans dossier presets/minimal");
      continue;
    }
    let manifest;
    try {
      manifest = await loadPresetManifest(factoryRoot, preset);
    } catch {
      errors.push(`preset ${preset} : presets/${preset}/preset.json absent ou illisible`);
      continue;
    }
    const asset = catalog.assets.find((item) => item.id === `preset-${preset}`);
    if (!asset) errors.push(`preset ${preset} : actif preset-${preset} absent du catalogue`);
    errors.push(...(await checkPresetManifest({ root: factoryRoot, id: preset, manifest, themes: themeIds, patterns: patternsCatalog.patterns ?? [], assetStatus: asset?.status })));
  }  const debtPath = path.join(factoryRoot, "catalog/patterns-without-evidence.json");
  const debtCatalog = JSON.parse(await readFile(debtPath, "utf8"));
  if (debtCatalog.schemaVersion !== 1 || !Array.isArray(debtCatalog.ids) || debtCatalog.ids.some((id) => typeof id !== "string")) {
    errors.push("structure de la liste « sans preuve connue » invalide");
  } else if (Array.isArray(patternsCatalog.patterns)) {
    const fileExists = (relative) => existsSync(path.join(factoryRoot, relative));
    errors.push(...checkPatternEvidence(patternsCatalog.patterns, debtCatalog.ids, fileExists));
  }
  const promotableIds = new Set([
    ...catalog.assets.map((asset) => asset.id),
    ...(patternsCatalog.patterns ?? []).map((pattern) => pattern.id),
  ]);
  const promotionIds = new Set();
  if (promotionsCatalog.schemaVersion !== 1 || !Array.isArray(promotionsCatalog.records)) {
    errors.push("structure du registre de promotions invalide");
  } else {
    for (const record of promotionsCatalog.records) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*-\d{14,}$/.test(record.id ?? "")) errors.push(`promotion id invalide : ${record.id ?? "absent"}`);
      if (promotionIds.has(record.id)) errors.push(`promotion dupliquée : ${record.id}`);
      promotionIds.add(record.id);
      if (!promotableIds.has(record.assetId)) errors.push(`actif promu absent : ${record.assetId ?? "absent"}`);
      if (!new Set(["tested", "stable"]).has(record.targetStatus)) errors.push(`statut de promotion invalide : ${record.id}`);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.learningKey ?? "")) errors.push(`leçon de promotion invalide : ${record.id}`);
      if (!Array.isArray(record.contextKeys) || record.contextKeys.length < 2 || new Set(record.contextKeys).size !== record.contextKeys.length || record.contextKeys.some((key) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key))) {
        errors.push(`contextes de promotion invalides : ${record.id}`);
      }
      if (!Array.isArray(record.checks) || record.checks.length === 0 || record.checks.some((check) => typeof check !== "string" || check.length < 4)) errors.push(`contrôles de promotion invalides : ${record.id}`);
      if (typeof record.promotedAt !== "string" || Number.isNaN(Date.parse(record.promotedAt))) errors.push(`date de promotion invalide : ${record.id}`);
    }
  }

  if (errors.length > 0) {
    for (const error of errors) console.error(`- ${error}`);
    throw new Error(`${errors.length} erreur(s) dans le catalogue.`);
  }

  console.log(`Catalogue valide : ${catalog.assets.length} actifs, ${patternsCatalog.patterns.length} patterns et ${promotionsCatalog.records.length} promotions.`);
}

main().catch((error) => {
  console.error(`Échec catalogue : ${error.message}`);
  process.exitCode = 1;
});
