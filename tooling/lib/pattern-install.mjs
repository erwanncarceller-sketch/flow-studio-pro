import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, readdir, realpath, stat, writeFile } from "node:fs/promises";
import path from "node:path";

// Installation d'un pattern TSX + CSS dans un projet généré, avec manifeste patterns.lock.json.
export const lockFileName = "patterns.lock.json";
export const installDirectory = "app/components/patterns";
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const sha256 = (buffer) => `sha256:${createHash("sha256").update(buffer).digest("hex")}`;

async function readIfExists(file) {
  try {
    return await readFile(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

const isInside = (parent, child) => {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
};

// Pattern et ses dépendances (requires) dans l'ordre d'installation : dépendances d'abord.
export function resolveInstallOrder(id, patterns) {
  const byId = new Map(patterns.map((pattern) => [pattern.id, pattern]));
  const ordered = [];
  const visiting = new Set();
  const visit = (current) => {
    const pattern = byId.get(current);
    if (!pattern) throw new Error(`Pattern inconnu : ${current}`);
    if (!pattern.install) throw new Error(`Le pattern ${current} n'est pas installable (aucun composant dans patterns/components).`);
    if (pattern.status === "quarantined") throw new Error(`Le pattern ${current} est en quarantaine : référence uniquement, jamais copié.`);
    if (ordered.includes(current)) return;
    if (visiting.has(current)) throw new Error(`Dépendance circulaire sur ${current}`);
    visiting.add(current);
    for (const required of pattern.install.requires) visit(required);
    visiting.delete(current);
    ordered.push(current);
  };
  visit(id);
  return ordered;
}

// Vérifie le contrat d'un pattern installable ; retourne la liste des erreurs.
export async function checkPatternInstall(pattern, patterns, root) {
  const errors = [];
  const { source, requires } = pattern.install;
  const expected = `patterns/components/${pattern.id}`;
  if (source !== expected) errors.push(`${pattern.id} : source attendue ${expected}`);
  for (const extension of ["tsx", "css"]) {
    try {
      await stat(path.join(root, expected, `${pattern.id}.${extension}`));
    } catch {
      errors.push(`${pattern.id} : fichier ${pattern.id}.${extension} absent de ${expected}`);
    }
  }
  try {
    const css = await readFile(path.join(root, expected, `${pattern.id}.css`), "utf8");
    if (!/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css)) errors.push(`${pattern.id} : bloc prefers-reduced-motion absent du CSS`);
  } catch {
    // déjà signalé ci-dessus
  }
  const known = new Map(patterns.map((item) => [item.id, item]));
  for (const required of requires) {
    if (!idPattern.test(required) || !known.get(required)?.install) errors.push(`${pattern.id} : dépendance non installable ${required}`);
  }
  return errors;
}

// Refuse toute destination qui sort du projet : realpath du plus proche ancêtre existant,
// et refus d'un lien symbolique comme fichier cible.
async function assertSafeDestination(realProject, destination) {
  let existing = destination;
  for (;;) {
    try {
      const info = await lstat(existing);
      if (existing === destination && info.isSymbolicLink()) throw new Error(`Lien symbolique refusé : ${path.relative(realProject, destination)}`);
      break;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      const parent = path.dirname(existing);
      if (parent === existing) break;
      existing = parent;
    }
  }
  if (!isInside(realProject, await realpath(existing))) throw new Error(`Destination hors du projet (lien symbolique) : ${path.relative(realProject, destination)}`);
}

async function readLock(projectDir) {
  await assertSafeDestination(projectDir, path.join(projectDir, lockFileName));
  const raw = await readIfExists(path.join(projectDir, lockFileName));
  if (raw === null) return { schemaVersion: 1, patterns: {} };
  let lock;
  try {
    lock = JSON.parse(raw.toString("utf8"));
  } catch {
    throw new Error(`${lockFileName} illisible : corriger ou supprimer le fichier avant de continuer.`);
  }
  if (lock?.schemaVersion !== 1 || typeof lock.patterns !== "object" || lock.patterns === null) {
    throw new Error(`${lockFileName} invalide (schemaVersion 1 et objet patterns attendus).`);
  }
  return lock;
}

async function assertProject(projectDir, root) {
  let real;
  try {
    real = await realpath(projectDir);
  } catch {
    throw new Error(`Projet introuvable : ${projectDir}`);
  }
  const realRoot = await realpath(root);
  if (real === realRoot || isInside(path.join(realRoot, "templates"), real)) {
    throw new Error("Le projet cible ne peut pas être la racine de l'usine ni un gabarit : installer dans un projet généré.");
  }
  for (const required of ["package.json", "app"]) {
    try {
      await stat(path.join(real, required));
    } catch {
      throw new Error(`Projet invalide : ${required} absent de ${projectDir} (projet Next.js généré attendu).`);
    }
  }
  const target = path.join(real, installDirectory);
  try {
    if (!isInside(real, await realpath(target))) throw new Error(`Le dossier ${installDirectory} sort du projet (lien symbolique).`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  return real;
}

// Construit le plan sans rien écrire. Actions par fichier :
// create (absent), unchanged (identique), update (inchangé depuis la dernière installation),
// conflict (modifié ou non suivi, refusé sans force), overwrite (conflit écrasé avec force).
export async function planInstall({ root, patterns, id, projectDir, force = false }) {
  const real = await assertProject(projectDir, root);
  const lock = await readLock(real);
  const order = resolveInstallOrder(id, patterns);
  const files = [];
  for (const patternId of order) {
    const pattern = patterns.find((item) => item.id === patternId);
    const sourceDir = path.join(root, pattern.install.source);
    const names = (await readdir(sourceDir)).filter((name) => /\.(tsx|css)$/.test(name)).sort();
    for (const name of names) {
      const content = await readFile(path.join(sourceDir, name));
      const relative = `${installDirectory}/${name}`;
      await assertSafeDestination(real, path.join(real, relative));
      const current = await readIfExists(path.join(real, relative));
      const recorded = lock.patterns[patternId]?.files?.[relative];
      const nextHash = sha256(content);
      let action;
      if (current === null) action = "create";
      else if (sha256(current) === nextHash) action = "unchanged";
      else if (recorded !== undefined && sha256(current) === recorded) action = "update";
      else action = force ? "overwrite" : "conflict";
      files.push({ patternId, path: relative, action, content, hash: nextHash });
    }
  }
  return { projectDir: real, order, files, conflicts: files.filter((file) => file.action === "conflict"), lock };
}

// Écrit le plan ; refuse en bloc (aucune écriture) s'il reste un conflit.
export async function applyInstall(plan) {
  if (plan.conflicts.length > 0) {
    throw new Error(`Fichiers modifiés localement, rien n'a été écrit : ${plan.conflicts.map((file) => file.path).join(", ")}. Utiliser --force pour les écraser.`);
  }
  for (const file of plan.files) {
    if (file.action === "unchanged") continue;
    const destination = path.join(plan.projectDir, file.path);
    await assertSafeDestination(plan.projectDir, destination);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, file.content);
  }
  const lock = { schemaVersion: 1, patterns: { ...plan.lock.patterns } };
  for (const patternId of plan.order) {
    const files = {};
    for (const file of plan.files.filter((item) => item.patternId === patternId)) files[file.path] = file.hash;
    lock.patterns[patternId] = { files };
  }
  const sorted = Object.fromEntries(Object.keys(lock.patterns).sort().map((key) => [key, lock.patterns[key]]));
  await assertSafeDestination(plan.projectDir, path.join(plan.projectDir, lockFileName));
  await writeFile(path.join(plan.projectDir, lockFileName), `${JSON.stringify({ schemaVersion: 1, patterns: sorted }, null, 2)}\n`);
}
