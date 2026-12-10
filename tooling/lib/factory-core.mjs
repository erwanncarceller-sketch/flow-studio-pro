import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runCommand } from "./run-command.mjs";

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

  // path.relative ignore la casse sous Windows, contrairement à startsWith.
  const relativeToFactory = path.relative(factoryRoot, destination);
  if (relativeToFactory === "" || (relativeToFactory.split(path.sep)[0] !== ".." && !path.isAbsolute(relativeToFactory))) {
    throw new Error("Le projet doit être créé hors de l’usine afin de garder le maître propre.");
  }

  if (await pathExists(destination)) {
    throw new Error(`La destination existe déjà : ${destination}`);
  }

  await mkdir(path.dirname(destination), { recursive: true });
  // Création non récursive : échoue si le dossier est apparu entre-temps. Le nettoyage
  // après échec ne touche donc que le dossier créé par cet appel.
  await mkdir(destination);

  const projectName = name?.trim() || slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const shouldInitializeGit = initializeGit ?? config.initializeGit;

  try {
    await populateProject({ destination, preset: selectedPreset, projectName, slug });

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

  return { destination, gitInitialized: shouldInitializeGit, name: projectName, preset: selectedPreset, slug };
}

async function populateProject({ destination, preset, projectName, slug }) {
  const baseTemplate = path.join(factoryRoot, "templates/base-next");
  await cp(baseTemplate, destination, {
    recursive: true,
    errorOnExist: true,
    filter(source) {
      return !generatedTemplateEntries.has(path.basename(source));
    },
  });

  if (preset !== "minimal") {
    const overlay = path.join(factoryRoot, "presets", preset);
    if (!(await pathExists(overlay))) throw new Error(`Overlay manquant : ${preset}`);
    await cp(overlay, destination, { recursive: true, force: true });
  }

  await replaceTokens(destination, {
    __PROJECT_NAME__: projectName,
    __PROJECT_SLUG__: slug,
    __PRESET__: preset
  });

  await writeFile(
    path.join(destination, ".factory.json"),
    `${JSON.stringify({ schemaVersion: 1, factory: "FlowStudioPro", preset }, null, 2)}\n`,
    "utf8"
  );
}

export async function listPresets() {
  const config = await loadConfig();
  return config.presets;
}
