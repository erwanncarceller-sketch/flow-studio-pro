#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

const allowedTypes = new Set(["template", "preset", "pattern", "integration", "skill", "archive"]);
const allowedStatuses = new Set(["experimental", "tested", "stable", "quarantined"]);

async function main() {
  const catalogPath = path.join(factoryRoot, "catalog/assets.json");
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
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

  if (errors.length > 0) {
    for (const error of errors) console.error(`- ${error}`);
    throw new Error(`${errors.length} erreur(s) dans le catalogue.`);
  }

  console.log(`Catalogue valide : ${catalog.assets.length} actifs.`);
}

main().catch((error) => {
  console.error(`Échec catalogue : ${error.message}`);
  process.exitCode = 1;
});
