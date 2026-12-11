import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyInstall, planInstall } from "./pattern-install.mjs";
import { loadPresetManifest, manifestFileName } from "./preset-manifest.mjs";
import { runCommand } from "./run-command.mjs";
import { applyThemeToBranding, applyThemeToCss, loadTheme } from "./themes.mjs";

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
export const factoryRoot = path.resolve(moduleDirectory, "../..");

const textExtensions = new Set([
  ".css",
  ".example",
  ".json",
  ".md",
  ".mdc",
  ".mjs",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml"
]);
const generatedTemplateEntries = new Set(["node_modules", ".next", "coverage", "next-env.d.ts", "tsconfig.tsbuildinfo"]);

// Valeurs par défaut des jetons de contenu : elles reproduisent le gabarit historique
// pour une création sans brief.
export const defaultContentTokens = {
  __SITE_DESCRIPTION__: "Une description claire et spécifique à remplacer avant publication.",
  __SITE_EMAIL__: "contact@example.com",
  __SITE_LOCALE__: "fr_FR"
};

export async function loadConfig() {
  const raw = await readFile(path.join(factoryRoot, "factory.config.json"), "utf8");
  return JSON.parse(raw);
}

export async function factoryVersion() {
  const manifest = JSON.parse(await readFile(path.join(factoryRoot, "package.json"), "utf8"));
  return manifest.version;
}

export async function listThemes() {
  const directory = path.join(factoryRoot, "themes");
  if (!(await pathExists(directory))) return ["default"];
  const entries = await readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json") && !entry.name.endsWith(".schema.json"))
    .map((entry) => entry.name.slice(0, -".json".length))
    .sort();
}

export function validateSlug(slug) {
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Le slug doit être en minuscules kebab-case, par exemple cabinet-martin.");
  }
}

async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

// Liste récursive des fichiers d’un dossier, en chemins relatifs POSIX triés.
export async function listFiles(directory, prefix = "") {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (generatedTemplateEntries.has(entry.name)) continue;
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(path.join(directory, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files.sort();
}

export function sha256(content) {
  return createHash("sha256").update(content).digest("hex");
}

async function fingerprint(directory) {
  const hash = createHash("sha256");
  for (const file of await listFiles(directory)) {
    hash.update(file).update("\0").update(await readFile(path.join(directory, file))).update("\0");
  }
  return hash.digest("hex");
}

function applyTokens(relativePath, content, tokens) {
  if (!textExtensions.has(path.extname(relativePath))) return content;
  let text = content.toString("utf8");
  for (const [token, value] of Object.entries(tokens)) text = text.replaceAll(token, () => value);
  return Buffer.from(text, "utf8");
}

// Calcule le contenu final de chaque fichier en mémoire, sans rien écrire.
async function renderFiles({ preset, tokens }) {
  const baseTemplate = path.join(factoryRoot, "templates/base-next");
  const sources = new Map();
  for (const file of await listFiles(baseTemplate)) sources.set(file, path.join(baseTemplate, file));

  if (preset !== "minimal") {
    // Fichiers communs aux presets multi-pages (en-tête, sitemap, métadonnées, tests de pages), puis surcouche du preset.
    const shared = path.join(factoryRoot, "templates/preset-pages");
    for (const file of await listFiles(shared)) sources.set(file, path.join(shared, file));
    const overlay = path.join(factoryRoot, "presets", preset);
    if (!(await pathExists(overlay))) throw new Error(`Overlay manquant : ${preset}`);
    for (const file of await listFiles(overlay)) if (file !== manifestFileName) sources.set(file, path.join(overlay, file));
  }

  const rendered = new Map();
  for (const [file, source] of [...sources].sort(([a], [b]) => a.localeCompare(b))) {
    rendered.set(file, applyTokens(file, await readFile(source), tokens));
  }
  return rendered;
}

// Calcule les fichiers d’un projet (gabarit, preset, dépendances, thème) sans le brief ni .factory.json.
// Sert à la création et au rapport d’upgrade, pour qu’ils comparent exactement la même chose.
async function buildProjectFiles({ preset, theme, tokens, presetManifest }) {
  const allTokens = {
    ...tokens,
    __PAGES_JSON__: JSON.stringify(presetManifest?.pages.map(({ route, label, title, description, nav }) => ({ route, label, title, description, nav })) ?? [], null, 2)
  };
  const files = await renderFiles({ preset, tokens: allTokens });
  if (presetManifest?.dependencies.length) {
    // Versions exactes issues du manifeste ; le preset livre le pnpm-lock.yaml qui les verrouille.
    const packageJson = JSON.parse(files.get("package.json").toString("utf8"));
    for (const { name: dependency, version } of presetManifest.dependencies) packageJson.dependencies[dependency] = version;
    packageJson.dependencies = Object.fromEntries(Object.entries(packageJson.dependencies).sort(([a], [b]) => a.localeCompare(b)));
    files.set("package.json", Buffer.from(`${JSON.stringify(packageJson, null, 2)}\n`, "utf8"));
  }
  const themeDefinition = await loadTheme(theme);
  const branding = applyThemeToBranding(JSON.parse(files.get("branding.json").toString("utf8")), themeDefinition);
  files.set("branding.json", Buffer.from(`${JSON.stringify(branding, null, 2)}\n`, "utf8"));
  files.set("app/globals.css", Buffer.from(applyThemeToCss(files.get("app/globals.css").toString("utf8"), themeDefinition), "utf8"));
  return files;
}
function briefSection(brief) {
  const pages = brief.pages.length > 0
    ? brief.pages.map((page) => `- [ ] \`/${page.slug}\` : ${page.title}`).join("\n")
    : "- aucune page secondaire demandée";
  return `\n## Brief structuré\n\n- Type de site : ${brief.siteType}\n- Langue : ${brief.language}\n- Thème : ${brief.theme}\n\nPages demandées (à construire) :\n\n${pages}\n`;
}

export async function createProject({ slug, name, preset, target, initializeGit, brief, theme, dryRun = false }) {
  const config = await loadConfig();
  const selectedSlug = slug ?? brief?.slug;
  validateSlug(selectedSlug);

  // Les options explicites de la CLI priment sur le brief.
  const selectedPreset = preset ?? brief?.preset ?? config.defaultPreset;
  if (!config.presets.includes(selectedPreset)) {
    throw new Error(`Preset inconnu : ${selectedPreset}. Valeurs : ${config.presets.join(", ")}.`);
  }

  const themes = await listThemes();
  const presetManifest = selectedPreset === "minimal" ? undefined : await loadPresetManifest(factoryRoot, selectedPreset);
  // Sans option ni brief, le thème par défaut du preset s’applique ; un brief porte toujours son propre thème.
  const selectedTheme = theme ?? brief?.theme ?? presetManifest?.theme ?? "default";
  if (!themes.includes(selectedTheme)) {
    throw new Error(`Thème inconnu : ${selectedTheme}. Valeurs : ${themes.join(", ")}.`);
  }

  const defaultParent = path.resolve(factoryRoot, config.defaultProjectsDirectory);
  const destination = path.resolve(target ?? path.join(defaultParent, selectedSlug));

  // path.relative ignore la casse sous Windows, contrairement à startsWith.
  const relativeToFactory = path.relative(factoryRoot, destination);
  if (relativeToFactory === "" || (relativeToFactory.split(path.sep)[0] !== ".." && !path.isAbsolute(relativeToFactory))) {
    throw new Error("Le projet doit être créé hors de l’usine afin de garder le maître propre.");
  }

  if (await pathExists(destination)) {
    throw new Error(`La destination existe déjà : ${destination}`);
  }

  const projectName = name?.trim() || brief?.name || selectedSlug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const shouldInitializeGit = initializeGit ?? config.initializeGit;

  const tokens = {
    __PROJECT_NAME__: projectName,
    __PROJECT_SLUG__: selectedSlug,
    __PRESET__: selectedPreset,
    __SITE_DESCRIPTION__: brief?.description ?? defaultContentTokens.__SITE_DESCRIPTION__,
    __SITE_EMAIL__: brief?.email ?? defaultContentTokens.__SITE_EMAIL__,
    __SITE_LOCALE__: brief?.locale ?? defaultContentTokens.__SITE_LOCALE__
  };
  const files = await buildProjectFiles({ preset: selectedPreset, theme: selectedTheme, tokens, presetManifest });  if (brief) {
    files.set("PROJECT.md", Buffer.concat([files.get("PROJECT.md"), Buffer.from(briefSection(brief), "utf8")]));
  }

  const manifest = {
    schemaVersion: 2,
    factory: "FlowStudioPro",
    factoryVersion: await factoryVersion(),
    preset: selectedPreset,
    theme: selectedTheme,
    source: brief ? "brief" : "cli",
    tokens,
    templateFingerprint: await fingerprint(path.join(factoryRoot, "templates/base-next")),
    files: Object.fromEntries([...files].map(([file, content]) => [file, sha256(content)]))
  };
  files.set(".factory.json", Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`, "utf8"));

  const result = {
    destination,
    dryRun,
    files: [...files.keys()].sort(),
    patterns: presetManifest?.patterns ?? [],
    gitInitialized: dryRun ? false : shouldInitializeGit,
    name: projectName,
    preset: selectedPreset,
    slug: selectedSlug,
    theme: selectedTheme,
    values: {
      name: projectName,
      description: tokens.__SITE_DESCRIPTION__,
      email: tokens.__SITE_EMAIL__,
      locale: tokens.__SITE_LOCALE__
    }
  };
  if (dryRun) return result;

  await mkdir(path.dirname(destination), { recursive: true });
  // Création non récursive : échoue si le dossier est apparu entre-temps. Le nettoyage
  // après échec ne touche donc que le dossier créé par cet appel.
  await mkdir(destination);

  try {
    for (const [file, content] of files) {
      const output = path.join(destination, ...file.split("/"));
      await mkdir(path.dirname(output), { recursive: true });
      await writeFile(output, content, { flag: "wx" });
    }

    if (presetManifest) {
      const catalog = JSON.parse(await readFile(path.join(factoryRoot, "catalog/patterns.json"), "utf8"));
      for (const id of presetManifest.patterns) {
        await applyInstall(await planInstall({ root: factoryRoot, patterns: catalog.patterns, id, projectDir: destination }));
      }
    }
    if (shouldInitializeGit) {
      const git = runCommand("git", ["init", "-b", "main"], { cwd: destination });
      if (git.status !== 0) {
        const detail = (git.found ? git.stderr.trim() : "git est introuvable dans le PATH") || `code ${git.status}`;
        throw new Error(`Git n’a pas pu être initialisé (${detail}) ; le dossier incomplet a été retiré.`);
      }
    }
  } catch (error) {
    await rm(destination, { recursive: true, force: true });
    throw error;
  }

  return result;
}

export async function listPresets() {
  const config = await loadConfig();
  return config.presets;
}

// Fichiers dont le contenu appartient au projet après création : jamais comparés à l’usine.
const projectOwnedFiles = new Set(["PROJECT.md"]);

async function readIfExists(file) {
  try {
    return await readFile(file);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

// Rapport de différences entre un projet généré et l’usine actuelle. Lecture seule :
// rien n’est écrit dans le projet. Chaque fichier reçoit un statut :
//   identique, mise-a-jour (usine changée, fichier non modifié), modifie-localement,
//   conflit (modifié des deux côtés), deja-aligne, nouveau-dans-usine, retire-de-usine,
//   supprime-localement, non-comparable (dépend de jetons absents du manifeste).
export async function planUpgrade(projectDir) {
  const manifestRaw = await readIfExists(path.join(projectDir, ".factory.json"));
  if (manifestRaw === null) throw new Error(`.factory.json absent de ${projectDir} : ce dossier n’a pas été généré par l’usine.`);
  let manifest;
  try {
    manifest = JSON.parse(manifestRaw.toString("utf8"));
  } catch {
    throw new Error(".factory.json illisible (JSON invalide).");
  }
  if (manifest?.schemaVersion !== 2 || typeof manifest.files !== "object" || manifest.files === null) {
    throw new Error(".factory.json invalide : schemaVersion 2 et objet files attendus.");
  }
  const config = await loadConfig();
  if (!config.presets.includes(manifest.preset)) throw new Error(`Preset du projet inconnu de l’usine : ${manifest.preset}.`);
  if (!(await listThemes()).includes(manifest.theme)) throw new Error(`Thème du projet inconnu de l’usine : ${manifest.theme}.`);
  const presetManifest = manifest.preset === "minimal" ? undefined : await loadPresetManifest(factoryRoot, manifest.preset);
  const hasTokens = typeof manifest.tokens === "object" && manifest.tokens !== null;
  const tokens = hasTokens ? manifest.tokens : { ...defaultContentTokens, __PROJECT_NAME__: "", __PROJECT_SLUG__: "", __PRESET__: manifest.preset };
  const factoryFiles = await buildProjectFiles({ preset: manifest.preset, theme: manifest.theme, tokens, presetManifest });
  // Sans jetons enregistrés (projet créé avant le lot 10), un fichier qui varie avec les jetons ne se compare pas.
  const tokenDependent = new Set();
  if (!hasTokens) {
    const probe = Object.fromEntries(Object.keys(tokens).map((key) => [key, `~${key}~`]));
    const probed = await buildProjectFiles({ preset: manifest.preset, theme: manifest.theme, tokens: probe, presetManifest });
    for (const [file, content] of factoryFiles) if (!content.equals(probed.get(file))) tokenDependent.add(file);
  }
  const names = [...new Set([...Object.keys(manifest.files), ...factoryFiles.keys()])].filter((file) => !projectOwnedFiles.has(file)).sort();
  const files = [];
  for (const file of names) {
    const recorded = manifest.files[file];
    const factoryContent = factoryFiles.get(file);
    const local = await readIfExists(path.join(projectDir, ...file.split("/")));
    const localHash = local === null ? null : sha256(local);
    const factoryHash = factoryContent === undefined ? null : sha256(factoryContent);
    let status;
    if (recorded === undefined) status = localHash === factoryHash ? "deja-aligne" : "nouveau-dans-usine";
    else if (tokenDependent.has(file)) status = localHash === recorded ? "non-comparable" : "modifie-localement";
    else if (factoryHash === null) status = "retire-de-usine";
    else if (localHash === null) status = "supprime-localement";
    else if (localHash === recorded && factoryHash === recorded) status = "identique";
    else if (localHash === recorded) status = "mise-a-jour";
    else if (localHash === factoryHash) status = "deja-aligne";
    else if (factoryHash === recorded) status = "modifie-localement";
    else status = "conflit";
    files.push({ path: file, status });
  }
  const counts = {};
  for (const { status } of files) counts[status] = (counts[status] ?? 0) + 1;
  return {
    projectDir,
    preset: manifest.preset,
    theme: manifest.theme,
    projectFactoryVersion: manifest.factoryVersion,
    factoryVersion: await factoryVersion(),
    templateChanged: manifest.templateFingerprint !== await fingerprint(path.join(factoryRoot, "templates/base-next")),
    hasTokens,
    files,
    counts
  };
}

// Lignes affichées après une création (partagées par factory.mjs et flow.mjs).
export function formatCreateResult(result) {
  if (result.dryRun) {
    const lines = [`Simulation (aucun fichier écrit) : ${result.destination}`, `Preset : ${result.preset} · Thème : ${result.theme}`];
    for (const [key, value] of Object.entries(result.values)) lines.push(`  ${key} : ${value}`);
    if (result.patterns.length > 0) lines.push(`Patterns installés à la création : ${result.patterns.join(", ")}`);
    lines.push(`Fichiers (${result.files.length}) :`, ...result.files.map((file) => `  ${file}`));
    return lines;
  }
  return [
    `Projet créé : ${result.destination}`,
    `Preset : ${result.preset} · Thème : ${result.theme}`,
    `Git : ${result.gitInitialized ? "initialisé sur main, sans commit" : "non initialisé"}`,
    "Étapes suivantes :",
    `  cd ${JSON.stringify(result.destination)}`,
    "  pnpm install",
    "  pnpm check",
    "  pnpm dev"
  ];
}