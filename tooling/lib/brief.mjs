// Validation du brief structuré, sans dépendance externe.
// Le contrat lisible par les éditeurs est brief.schema.json ; ce module en est l’implémentation.
import { readFile } from "node:fs/promises";

// Un type de site par preset : chaque preset de factory.config.json est accessible depuis un brief.
export const siteTypePresets = {
  "page-simple": "minimal",
  vitrine: "marketing",
  portfolio: "portfolio",
  agence: "studio",
  blog: "blog",
  "commerce-local": "service-local",
  lancement: "landing",
  boutique: "boutique"
};

export const supportedLanguages = { fr: "fr_FR" };

export const PLACEHOLDER = "À compléter";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const emailPattern = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;
// Ces caractères casseraient le code généré (chaînes TS, JSX, JSON) : ils sont refusés.
const unsafeText = /["\\<>{}`\u0000-\u001f]/;

function fail(errors, field, message) {
  errors.push(`brief.${field} : ${message}`);
}

function text(errors, value, field, { required = false, min = 1, max = 200 } = {}) {
  if (value === undefined || value === null) {
    if (required) fail(errors, field, "champ obligatoire absent");
    return undefined;
  }
  if (typeof value !== "string") {
    fail(errors, field, "doit être une chaîne de caractères");
    return undefined;
  }
  const trimmed = value.trim().replaceAll("'", "’");
  if (trimmed.length < min || trimmed.length > max) fail(errors, field, `longueur attendue entre ${min} et ${max} caractères`);
  if (unsafeText.test(trimmed)) fail(errors, field, "caractères interdits (\" \\ < > { } ` ou caractères de contrôle)");
  return trimmed;
}

function rejectUnknown(errors, object, allowed, prefix) {
  for (const key of Object.keys(object)) {
    if (!allowed.includes(key)) fail(errors, prefix ? `${prefix}.${key}` : key, "champ inconnu");
  }
}

export function slugFromName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

// Retourne un brief normalisé ou lève une erreur listant chaque champ fautif.
export function validateBrief(input, { themes = ["default"] } = {}) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Brief invalide : un objet JSON est attendu.");
  }

  rejectUnknown(errors, input, ["$schema", "schemaVersion", "name", "slug", "siteType", "language", "theme", "pages", "content", "contact"], "");
  if (input.schemaVersion !== 1) fail(errors, "schemaVersion", "doit valoir 1");

  const name = text(errors, input.name, "name", { required: true, min: 2, max: 80 });
  let slug = input.slug;
  if (slug === undefined && name) slug = slugFromName(name);
  if (typeof slug !== "string" || !slugPattern.test(slug)) fail(errors, "slug", "kebab-case minuscule attendu, par exemple cabinet-martin");

  const siteType = input.siteType;
  if (!Object.hasOwn(siteTypePresets, siteType ?? "")) {
    fail(errors, "siteType", `valeurs possibles : ${Object.keys(siteTypePresets).join(", ")}`);
  }

  const language = input.language ?? "fr";
  if (!Object.hasOwn(supportedLanguages, language)) fail(errors, "language", `valeurs possibles : ${Object.keys(supportedLanguages).join(", ")}`);

  const theme = input.theme ?? "default";
  if (!themes.includes(theme)) fail(errors, "theme", `valeurs possibles : ${themes.join(", ")}`);

  const pages = [];
  if (input.pages !== undefined) {
    if (!Array.isArray(input.pages) || input.pages.length > 20) {
      fail(errors, "pages", "tableau de 20 pages au maximum attendu");
    } else {
      const seen = new Set();
      input.pages.forEach((page, index) => {
        const field = `pages[${index}]`;
        if (!page || typeof page !== "object" || Array.isArray(page)) {
          fail(errors, field, "objet { slug, title } attendu");
          return;
        }
        rejectUnknown(errors, page, ["slug", "title"], field);
        if (typeof page.slug !== "string" || !slugPattern.test(page.slug)) fail(errors, `${field}.slug`, "kebab-case minuscule attendu");
        else if (seen.has(page.slug)) fail(errors, `${field}.slug`, "slug de page dupliqué");
        seen.add(page.slug);
        const title = text(errors, page.title, `${field}.title`, { required: true, min: 2, max: 80 });
        pages.push({ slug: page.slug, title });
      });
    }
  }

  const content = input.content ?? {};
  let description;
  if (typeof content !== "object" || Array.isArray(content)) {
    fail(errors, "content", "objet attendu");
  } else {
    rejectUnknown(errors, content, ["description"], "content");
    description = text(errors, content.description, "content.description", { min: 20, max: 300 });
  }

  const contact = input.contact ?? {};
  let email;
  if (typeof contact !== "object" || Array.isArray(contact)) {
    fail(errors, "contact", "objet attendu");
  } else {
    rejectUnknown(errors, contact, ["email"], "contact");
    if (contact.email !== undefined && (typeof contact.email !== "string" || !emailPattern.test(contact.email))) {
      fail(errors, "contact.email", "adresse e-mail invalide");
    } else {
      email = contact.email;
    }
  }

  if (errors.length > 0) {
    const error = new Error(`Brief invalide :\n- ${errors.join("\n- ")}`);
    error.fields = errors;
    throw error;
  }

  return {
    name,
    slug,
    siteType,
    preset: siteTypePresets[siteType],
    language,
    locale: supportedLanguages[language],
    theme,
    pages,
    // Les valeurs absentes restent marquées pour que release-check bloque la publication.
    description: description ?? `${PLACEHOLDER} : description claire et spécifique du site.`,
    email: email ?? "contact@example.com"
  };
}

export async function loadBrief(file, options) {
  let raw;
  try {
    raw = await readFile(file, "utf8");
  } catch {
    throw new Error(`Brief introuvable : ${file}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Brief illisible (JSON invalide) : ${error.message}`);
  }
  return validateBrief(parsed, options);
}
