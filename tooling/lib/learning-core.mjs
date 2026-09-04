import { access, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const schemaVersion = 2;
const textFields = ["id", "title", "rule", "limits", "context", "proof"];
const requiredFields = ["learningKey", "contextKey", ...textFields];
const allowedStatuses = new Set(["tested", "stable"]);
const sensitivePatterns = [
  /https?:\/\//i,
  /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i,
  /\/(?:Users|home)\//,
  /\b(?:vercel|github)\.app\b/i,
];

function isKebabCase(value) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? "");
}

function hasSensitiveValue(value) {
  return sensitivePatterns.some((pattern) => pattern.test(value));
}

function validateText(value, field, errors) {
  if (typeof value !== "string" || value.trim().length < 8) errors.push(`${field} est absent ou trop court`);
}

function validatePrivateText(value, field, errors) {
  if (typeof value === "string" && hasSensitiveValue(value)) {
    errors.push(`${field} contient une URL, une adresse, un chemin local ou un identifiant potentiellement privé`);
  }
}

export function validateLearningInput(input) {
  const errors = [];

  for (const field of requiredFields) validateText(input[field], field, errors);
  for (const field of ["id", "learningKey", "contextKey"]) {
    if (!isKebabCase(input[field])) errors.push(`${field} doit être en kebab-case`);
  }
  for (const field of requiredFields) validatePrivateText(input[field], field, errors);

  if (errors.length > 0) throw new Error(errors.join(" ; "));
}

export function validateLearningCandidate(candidate) {
  validateLearningInput(candidate);
  const errors = [];
  const allowedFields = new Set(["schemaVersion", "status", "createdAt", ...requiredFields]);

  if (candidate.schemaVersion !== schemaVersion) errors.push(`schemaVersion doit être ${schemaVersion}`);
  if (candidate.status !== "candidate") errors.push("status doit être candidate");
  if (typeof candidate.createdAt !== "string" || Number.isNaN(Date.parse(candidate.createdAt))) errors.push("createdAt est invalide");
  for (const key of Object.keys(candidate)) {
    if (!allowedFields.has(key)) errors.push(`champ non autorisé : ${key}`);
  }
  if (errors.length > 0) throw new Error(errors.join(" ; "));
}

function candidateFileName(file) {
  return typeof file === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*-\d{14,}\.json$/.test(file);
}

async function readCandidate(inbox, file) {
  if (!candidateFileName(file)) throw new Error("nom de capture invalide");
  const source = path.join(inbox, file);
  const candidate = JSON.parse(await readFile(source, "utf8"));
  validateLearningCandidate(candidate);
  return { candidate, source };
}

async function destinationExists(destination) {
  try {
    await access(destination);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

export async function captureLearning(input, inbox) {
  validateLearningInput(input);
  await mkdir(inbox, { recursive: true });
  const createdAt = new Date().toISOString();
  const suffix = createdAt.replace(/[-:.TZ]/g, "");
  const destination = path.join(inbox, `${input.id}-${suffix}.json`);
  const payload = {
    schemaVersion,
    status: "candidate",
    createdAt,
    ...Object.fromEntries(requiredFields.map((field) => [field, input[field].trim()])),
  };
  await writeFile(destination, `${JSON.stringify(payload, null, 2)}\n`, { encoding: "utf8", flag: "wx" });
  return destination;
}

export async function listLearning(inbox) {
  let entries;
  try {
    entries = await readdir(inbox, { withFileTypes: true });
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }

  const candidates = [];
  for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith(".json")).sort((a, b) => a.name.localeCompare(b.name))) {
    try {
      const value = JSON.parse(await readFile(path.join(inbox, entry.name), "utf8"));
      validateLearningCandidate(value);
      candidates.push({ file: entry.name, valid: true, ...value });
    } catch (error) {
      candidates.push({ file: entry.name, valid: false, error: error instanceof Error ? error.message : "capture illisible" });
    }
  }
  return candidates;
}

export function summarizeLearning(candidates) {
  const groups = new Map();
  const invalid = candidates.filter((candidate) => !candidate.valid);

  for (const candidate of candidates.filter((item) => item.valid)) {
    const group = groups.get(candidate.learningKey) ?? {
      learningKey: candidate.learningKey,
      title: candidate.title,
      files: [],
      contextKeys: new Set(),
    };
    group.files.push(candidate.file);
    group.contextKeys.add(candidate.contextKey);
    groups.set(candidate.learningKey, group);
  }

  return {
    invalid,
    groups: [...groups.values()].map((group) => ({
      ...group,
      contextKeys: [...group.contextKeys].sort(),
      reviewReady: group.contextKeys.size >= 2,
    })).sort((a, b) => a.learningKey.localeCompare(b.learningKey)),
  };
}

function validateDecision(decision) {
  if (!new Set(["deferred", "rejected"]).has(decision)) throw new Error("decision doit être deferred ou rejected");
}

export async function archiveLearning({ file, decision }, inbox, archive) {
  validateDecision(decision);
  if (!candidateFileName(file)) throw new Error("nom de capture invalide");
  const source = path.join(inbox, file);
  await mkdir(archive, { recursive: true });
  const destination = path.join(archive, `${file.slice(0, -5)}--${decision}.json`);
  if (await destinationExists(destination)) throw new Error("une archive existe déjà pour cette capture");
  await rename(source, destination);
  return destination;
}

function validatePromotionInput(input) {
  if (!Array.isArray(input.files) || input.files.length < 2 || input.files.some((file) => !candidateFileName(file))) {
    throw new Error("au moins deux noms de captures valides sont requis");
  }
  if (!isKebabCase(input.assetId)) throw new Error("assetId doit être en kebab-case");
  if (!allowedStatuses.has(input.targetStatus)) throw new Error("targetStatus doit être tested ou stable");
  if (!Array.isArray(input.checks) || input.checks.length === 0 || input.checks.some((check) => typeof check !== "string" || check.trim().length < 4 || hasSensitiveValue(check))) {
    throw new Error("checks doit décrire au moins un contrôle non sensible");
  }
}

export async function promoteLearning(input, { inbox, archive, promotionsPath }) {
  validatePromotionInput(input);
  const uniqueFiles = [...new Set(input.files)];
  if (uniqueFiles.length !== input.files.length) throw new Error("une capture est présente plusieurs fois");

  const loaded = await Promise.all(uniqueFiles.map((file) => readCandidate(inbox, file)));
  const learningKeys = new Set(loaded.map(({ candidate }) => candidate.learningKey));
  const contextKeys = new Set(loaded.map(({ candidate }) => candidate.contextKey));
  if (learningKeys.size !== 1) throw new Error("les captures doivent concerner la même leçon");
  if (contextKeys.size < 2) throw new Error("deux contextes distincts sont requis pour une promotion");

  const catalog = JSON.parse(await readFile(promotionsPath, "utf8"));
  const catalogDirectory = path.dirname(promotionsPath);
  const [assets, patterns] = await Promise.all([
    readFile(path.join(catalogDirectory, "assets.json"), "utf8").then(JSON.parse),
    readFile(path.join(catalogDirectory, "patterns.json"), "utf8").then(JSON.parse),
  ]);
  const promotedAsset = [
    ...(assets.assets ?? []),
    ...(patterns.patterns ?? []),
  ].find((asset) => asset.id === input.assetId);
  if (!promotedAsset) throw new Error("actif promu absent du catalogue");
  if (promotedAsset.status !== input.targetStatus) {
    throw new Error("le statut de l’actif doit être mis à jour avant d’enregistrer sa promotion");
  }
  await mkdir(archive, { recursive: true });
  const archiveDestinations = loaded.map(({ source }) => path.join(archive, `${path.basename(source).slice(0, -5)}--promoted.json`));
  if ((await Promise.all(archiveDestinations.map(destinationExists))).some(Boolean)) {
    throw new Error("une archive existe déjà pour au moins une capture");
  }
  const now = new Date().toISOString();
  const promotion = {
    id: `${input.assetId}-${now.replace(/[-:.TZ]/g, "")}`,
    assetId: input.assetId,
    targetStatus: input.targetStatus,
    learningKey: [...learningKeys][0],
    contextKeys: [...contextKeys].sort(),
    checks: input.checks.map((check) => check.trim()),
    promotedAt: now,
  };
  catalog.records.push(promotion);
  await writeFile(promotionsPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");

  for (const [index, { source }] of loaded.entries()) {
    await rename(source, archiveDestinations[index]);
  }

  return promotion;
}
