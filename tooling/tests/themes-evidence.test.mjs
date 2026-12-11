import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { checkPatternEvidence } from "../lib/evidence.mjs";
import { createProject, factoryRoot, listThemes } from "../lib/factory-core.mjs";
import { contrastRatio, loadTheme, renderThemeCss, validateTheme } from "../lib/themes.mjs";

const pattern = (overrides) => ({ id: "demo", status: "stable", ...overrides });
const full = ["automated-test", "keyboard", "reduced-motion", "contrast", "js-weight"].map((kind) => ({ kind, ref: "README.md" }));
const exists = (file) => file === "README.md";

test("un statut tested ou stable sans preuve échoue", () => {
  assert.match(checkPatternEvidence([pattern({})], [], exists)[0], /sans preuve suffisante pour demo/);
  assert.match(checkPatternEvidence([pattern({ status: "tested" })], [], exists)[0], /sans preuve suffisante/);
});

test("experimental n'exige pas de preuve, stable les exige toutes", () => {
  assert.deepEqual(checkPatternEvidence([pattern({ status: "experimental" })], [], exists), []);
  assert.deepEqual(checkPatternEvidence([pattern({ evidence: full })], [], exists), []);
  assert.match(checkPatternEvidence([pattern({ evidence: full.slice(0, 3) })], [], exists)[0], /manque : contrast, js-weight/);
});

test("une preuve doit pointer un fichier existant ou justifier son inapplicabilité", () => {
  const missing = [{ kind: "keyboard", ref: "absent.md" }];
  assert.match(checkPatternEvidence([pattern({ status: "tested", evidence: missing })], [], exists).join("\n"), /fichier absent/);
  const both = [{ kind: "keyboard", ref: "README.md", notApplicable: "Aucun élément interactif ici." }];
  assert.match(checkPatternEvidence([pattern({ status: "tested", evidence: both })], [], exists).join("\n"), /soit ref, soit notApplicable/);
  const traversal = [{ kind: "keyboard", ref: "../secret" }];
  assert.match(checkPatternEvidence([pattern({ status: "tested", evidence: traversal })], [], () => true).join("\n"), /non sûr/);
  const na = ["automated-test", "keyboard", "reduced-motion"].map((kind) => ({ kind, notApplicable: "Raison suffisamment détaillée." }));
  assert.deepEqual(checkPatternEvidence([pattern({ status: "tested", evidence: na })], [], exists), []);
});

test("la liste « sans preuve connue » tolère l'existant mais ne couvre ni preuve ni pattern absent", () => {
  assert.deepEqual(checkPatternEvidence([pattern({})], ["demo"], exists), []);
  assert.match(checkPatternEvidence([pattern({ evidence: full })], ["demo"], exists)[0], /le retirer de la liste/);
  assert.match(checkPatternEvidence([pattern({})], ["demo", "fantome"], exists)[0], /pattern absent fantome/);
});

test("le catalogue réel est cohérent avec la liste « sans preuve connue »", async () => {
  const patterns = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns.json"), "utf8")).patterns;
  const debt = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns-without-evidence.json"), "utf8")).ids;
  assert.deepEqual(checkPatternEvidence(patterns, debt, () => true), []);
  const newcomer = { ...patterns[0], id: "nouveau-pattern", status: "stable" };
  assert.ok(checkPatternEvidence([...patterns, newcomer], debt, () => true).length > 0);
});

test("le contraste suit la formule WCAG", () => {
  assert.equal(contrastRatio("#000000", "#ffffff").toFixed(2), "21.00");
  assert.equal(contrastRatio("#777777", "#777777").toFixed(2), "1.00");
});

test("chaque thème est valide et refuse un contraste insuffisant", async () => {
  const themes = await listThemes();
  assert.ok(themes.length >= 5 && themes.length <= 8);
  for (const id of themes) assert.deepEqual(validateTheme(await loadTheme(id), id), []);
  const base = await loadTheme("default");
  const faded = { ...base, colors: { ...base.colors, muted: "#b0aea8" } };
  assert.match(validateTheme(faded, "default").join("\n"), /contraste AA insuffisant pour muted sur background/);
  assert.match(validateTheme({ ...base, fonts: [] }, "default").join("\n"), /champ inconnu : fonts/);
});

test("le thème default reproduit les tokens du gabarit", async () => {
  const css = (await readFile(path.join(factoryRoot, "templates/base-next/app/globals.css"), "utf8")).replaceAll("\r\n", "\n");
  assert.ok(css.includes(renderThemeCss(await loadTheme("default"))));
});

test("--theme écrit les tokens du thème dans globals.css et branding.json", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-theme-"));
  try {
    const destination = path.join(directory, "site");
    await createProject({ slug: "site-theme", target: destination, theme: "ocean", initializeGit: false });
    const css = await readFile(path.join(destination, "app/globals.css"), "utf8");
    const branding = JSON.parse(await readFile(path.join(destination, "branding.json"), "utf8"));
    assert.match(css, /--primary: #0b4f7c;/);
    assert.match(css, /--density: 1;/);
    assert.equal(branding.theme, "ocean");
    assert.equal(branding.colors.primary, "#0b4f7c");
    await assert.rejects(createProject({ slug: "x-theme", target: path.join(directory, "x"), theme: "inconnu", initializeGit: false }), /Thème inconnu/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
