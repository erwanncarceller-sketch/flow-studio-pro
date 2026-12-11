// Thèmes : jeu de tokens (palette, typographie, formes, densité) appliqué à la création d'un projet.
// Le contrat lisible par les éditeurs est themes/theme.schema.json ; ce module en est l'implémentation.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./factory-core.mjs";

export const colorKeys = ["background", "surface", "text", "muted", "primary", "primaryContrast", "border"];
export const themeStart = "/* theme:start */";
export const themeEnd = "/* theme:end */";
// Couleur codée en dur dans .project-inquiry__message--error, posée sur le fond primary.
const errorOnPrimary = "#ffd4d4";
const hexPattern = /^#[0-9a-f]{6}$/i;
const lengthPattern = /^\d+(?:\.\d+)?(?:rem|px)$/;
const unsafeValue = /[;{}<>\\`\u0000-\u001f]|\/\*|\*\//;

function channels(hex) {
  return [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
}

function luminance(rgb) {
  const [red, green, blue] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(foreground, background) {
  const [first, second] = [luminance(channels(foreground)), luminance(channels(background))];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

// color-mix(in srgb, primaryContrast 82%, primary), utilisé pour le texte d'introduction du formulaire.
function mixOnPrimary({ primary, primaryContrast }) {
  const [front, back] = [channels(primaryContrast), channels(primary)];
  const mixed = front.map((value, index) => Math.round(value * 0.82 + back[index] * 0.18));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

// Paires réellement superposées par globals.css, avec le seuil WCAG 2.2 AA du texte normal.
export function contrastPairs(colors) {
  return [
    ["text", "background", colors.text, colors.background],
    ["text", "surface", colors.text, colors.surface],
    ["muted", "background", colors.muted, colors.background],
    ["muted", "surface", colors.muted, colors.surface],
    ["primary", "background", colors.primary, colors.background],
    ["primary", "primaryContrast", colors.primary, colors.primaryContrast],
    ["primaryContrast", "primary", colors.primaryContrast, colors.primary],
    ["introduction du formulaire", "primary", mixOnPrimary(colors), colors.primary],
    ["message d'erreur", "primary", errorOnPrimary, colors.primary]
  ].map(([foregroundName, backgroundName, foreground, background]) => ({
    label: `${foregroundName} sur ${backgroundName}`,
    ratio: contrastRatio(foreground, background),
    minimum: 4.5
  }));
}

export function validateTheme(theme, expectedId) {
  const errors = [];
  const fail = (message) => errors.push(`thème ${expectedId} : ${message}`);
  if (!theme || typeof theme !== "object" || Array.isArray(theme)) return [`thème ${expectedId} : objet JSON attendu`];
  const known = ["schemaVersion", "id", "name", "description", "colors", "typography", "shape", "density"];
  for (const key of Object.keys(theme)) if (!known.includes(key)) fail(`champ inconnu : ${key}`);
  if (theme.schemaVersion !== 1) fail("schemaVersion doit valoir 1");
  if (theme.id !== expectedId) fail(`id « ${theme.id} » différent du nom de fichier`);
  if (typeof theme.name !== "string" || theme.name.length < 2) fail("nom insuffisant");
  if (typeof theme.description !== "string" || theme.description.length < 20) fail("description insuffisante");
  for (const key of colorKeys) {
    if (!hexPattern.test(theme.colors?.[key] ?? "")) fail(`couleur ${key} invalide (format #rrggbb)`);
  }
  for (const key of Object.keys(theme.colors ?? {})) if (!colorKeys.includes(key)) fail(`couleur inconnue : ${key}`);
  for (const key of ["sans", "display"]) {
    const value = theme.typography?.[key];
    if (typeof value !== "string" || value.length < 3 || unsafeValue.test(value)) fail(`typographie ${key} invalide`);
  }
  for (const key of ["radiusSmall", "radiusLarge"]) {
    if (!lengthPattern.test(theme.shape?.[key] ?? "")) fail(`forme ${key} invalide (rem ou px)`);
  }
  const shadow = theme.shape?.shadow;
  if (typeof shadow !== "string" || shadow.length < 3 || unsafeValue.test(shadow)) fail("ombre invalide");
  if (typeof theme.density !== "number" || theme.density < 0.75 || theme.density > 1.5) fail("densité attendue entre 0.75 et 1.5");
  if (errors.length === 0) {
    for (const pair of contrastPairs(theme.colors)) {
      if (pair.ratio < pair.minimum) fail(`contraste AA insuffisant pour ${pair.label} : ${pair.ratio.toFixed(2)} < ${pair.minimum}`);
    }
  }
  return errors;
}

export async function loadTheme(id) {
  const raw = await readFile(path.join(factoryRoot, "themes", `${id}.json`), "utf8");
  return JSON.parse(raw);
}

// Bloc de tokens inséré dans app/globals.css, entre les marqueurs theme:start et theme:end.
export function renderThemeCss(theme) {
  const { colors, typography, shape } = theme;
  return [
    themeStart,
    ":root {",
    `  --background: ${colors.background};`,
    `  --surface: ${colors.surface};`,
    `  --text: ${colors.text};`,
    `  --muted: ${colors.muted};`,
    `  --primary: ${colors.primary};`,
    `  --primary-contrast: ${colors.primaryContrast};`,
    `  --border: ${colors.border};`,
    `  --font-sans: ${typography.sans};`,
    `  --font-display: ${typography.display};`,
    `  --radius-sm: ${shape.radiusSmall};`,
    `  --radius-lg: ${shape.radiusLarge};`,
    `  --shadow: ${shape.shadow};`,
    `  --density: ${theme.density};`,
    "}",
    themeEnd
  ].join("\n");
}

export function applyThemeToCss(css, theme) {
  const start = css.indexOf(themeStart);
  const end = css.indexOf(themeEnd);
  if (start === -1 || end === -1 || end < start) throw new Error("Marqueurs theme:start / theme:end absents de globals.css.");
  const block = css.includes("\r\n") ? renderThemeCss(theme).replaceAll("\n", "\r\n") : renderThemeCss(theme);
  return `${css.slice(0, start)}${block}${css.slice(end + themeEnd.length)}`;
}

export function applyThemeToBranding(branding, theme) {
  return {
    ...branding,
    theme: theme.id,
    colors: { ...theme.colors },
    typography: { ...theme.typography },
    shape: { radiusSmall: theme.shape.radiusSmall, radiusLarge: theme.shape.radiusLarge }
  };
}
