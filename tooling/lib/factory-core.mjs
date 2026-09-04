import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

export async function loadConfig() {
  const raw = await readFile(path.join(factoryRoot, "factory.config.json"), "utf8");
  return JSON.parse(raw);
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

async function replaceTokens(directory, replacements) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      await replaceTokens(entryPath, replacements);
      continue;
    }

    if (!entry.isFile() || !textExtensions.has(path.extname(entry.name))) continue;

    const original = await readFile(entryPath, "utf8");
    let updated = original;

    for (const [token, value] of Object.entries(replacements)) {
      updated = updated.replaceAll(token, value);
    }

    if (updated !== original) await writeFile(entryPath, updated, "utf8");
  }
}

export async function createProject({ slug, name, preset, target, initializeGit }) {
  validateSlug(slug);

  const config = await loadConfig();
  const selectedPreset = preset ?? config.defaultPreset;

  if (!config.presets.includes(selectedPreset)) {
    throw new Error(`Preset inconnu : ${selectedPreset}. Valeurs : ${config.presets.join(", ")}.`);
  }

  const defaultParent = path.resolve(factoryRoot, config.defaultProjectsDirectory);
  const destination = path.resolve(target ?? path.join(defaultParent, slug));

  if (destination === factoryRoot || destination.startsWith(`${factoryRoot}${path.sep}`)) {
    throw new Error("Le projet doit être créé hors de l’usine afin de garder le maître propre.");
  }

  if (await pathExists(destination)) {
    throw new Error(`La destination existe déjà : ${destination}`);
  }

  const baseTemplate = path.join(factoryRoot, "templates/base-next");
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(baseTemplate, destination, {
    recursive: true,
    errorOnExist: true,
    filter(source) {
      return !generatedTemplateEntries.has(path.basename(source));
    },
  });

  if (selectedPreset !== "minimal") {
    const overlay = path.join(factoryRoot, "presets", selectedPreset);
    if (!(await pathExists(overlay))) throw new Error(`Overlay manquant : ${selectedPreset}`);
    await cp(overlay, destination, { recursive: true, force: true });
  }

  const projectName = name?.trim() || slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  await replaceTokens(destination, {
    __PROJECT_NAME__: projectName,
    __PROJECT_SLUG__: slug,
    __PRESET__: selectedPreset
  });

  await writeFile(
    path.join(destination, ".factory.json"),
    `${JSON.stringify({ schemaVersion: 1, factory: "FlowStudioPro", preset: selectedPreset }, null, 2)}\n`,
    "utf8"
  );

  const shouldInitializeGit = initializeGit ?? config.initializeGit;
  if (shouldInitializeGit) {
    const git = spawnSync("git", ["init", "-b", "main"], { cwd: destination, encoding: "utf8" });
    if (git.status !== 0) {
      await rm(destination, { recursive: true, force: true });
      throw new Error("Git n’a pas pu être initialisé ; le dossier incomplet a été retiré.");
    }
  }

  return { destination, gitInitialized: shouldInitializeGit, name: projectName, preset: selectedPreset, slug };
}

export async function listPresets() {
  const config = await loadConfig();
  return config.presets;
}
