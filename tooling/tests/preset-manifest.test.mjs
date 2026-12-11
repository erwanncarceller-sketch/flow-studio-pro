import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { factoryRoot } from "../lib/factory-core.mjs";
import { checkPresetManifest } from "../lib/preset-manifest.mjs";
const patterns = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns.json"), "utf8")).patterns;
async function withPreset(mutate) {
  const root = await mkdtemp(path.join(os.tmpdir(), "flow-manifest-"));
  try {
    await cp(path.join(factoryRoot, "presets/studio"), path.join(root, "presets/studio"), { recursive: true });
    const manifest = JSON.parse(await readFile(path.join(root, "presets/studio/preset.json"), "utf8"));
    await mutate(manifest, root);
    return await checkPresetManifest({ root, id: "studio", manifest, themes: ["default", "atelier"], patterns, assetStatus: "tested" });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
test("le manifeste du preset studio est valide", async () => {
  assert.deepEqual(await withPreset(() => {}), []);
});
test("refuse un thème, un pattern et une dépendance invalides", async () => {
  const errors = await withPreset((manifest) => {
    manifest.theme = "inconnu";
    manifest.patterns.push("pattern-fantome");
    manifest.dependencies = ["left-pad"];
  });
  assert.ok(errors.some((error) => /thème inconnu/.test(error)));
  assert.ok(errors.some((error) => /pattern non installable : pattern-fantome/.test(error)));
  assert.ok(errors.some((error) => /dependencies/.test(error)));
});
test("refuse une page sans fichier, un fichier non déclaré et une maturité incohérente", async () => {
  const errors = await withPreset(async (manifest, root) => {
    manifest.pages.push({ route: "/fantome", label: "Fantôme", title: "Page fantôme", description: "Une description suffisamment longue pour passer la validation de longueur.", nav: true });
    manifest.pages = manifest.pages.filter((page) => page.route !== "/methode");
    manifest.maturity.status = "stable";
    await writeFile(path.join(root, "presets/studio/app/page.tsx"), "export default function Page() { return null; }\n");
  });
  assert.ok(errors.some((error) => /fichier absent pour \/fantome/.test(error)));
  assert.ok(errors.some((error) => /page non déclarée dans le manifeste : \/methode/.test(error)));
  assert.ok(errors.some((error) => /maturité stable différente du catalogue/.test(error)));
  assert.ok(errors.some((error) => /pageMetadata\("\/"\)/.test(error)));
});
