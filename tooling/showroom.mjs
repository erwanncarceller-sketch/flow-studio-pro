#!/usr/bin/env node
import { createServer } from "node:http";
import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { factoryRoot } from "./lib/factory-core.mjs";
import { loadPresetManifest } from "./lib/preset-manifest.mjs";
import { loadTheme } from "./lib/themes.mjs";

const allowedRoots = ["showroom", "patterns", "catalog"];

const vendorFiles = new Map([
  ["/vendor/three.module.js", "node_modules/three/build/three.module.js"],
  ["/vendor/three.core.js", "node_modules/three/build/three.core.js"],
]);

const mime = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
]);

// Renvoie { target } pour un fichier autorisé, { status } sinon (400 URL mal formée, 403 hors périmètre).
export function resolveRequest(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, "http://localhost").pathname);
  } catch {
    return { status: 400 };
  }

  const vendorTarget = vendorFiles.get(pathname);
  if (vendorTarget) {
    const normalized = path.normalize(vendorTarget);
    if (normalized.includes("..")) return { status: 403 };
    return { target: path.join(factoryRoot, normalized) };
  }

  const rootAsset = pathname === "/app.js" || pathname === "/showroom.css";
  const relative = pathname === "/"
    ? "showroom/index.html"
    : rootAsset
      ? `showroom/${pathname.slice(1)}`
      : pathname.replace(/^\/+/, "");
  const normalized = path.normalize(relative);
  const root = normalized.split(path.sep)[0];

  if (!allowedRoots.includes(root) || normalized.includes("..") || normalized.includes("\0")) return { status: 403 };
  return { target: path.join(factoryRoot, normalized) };
}

export function createShowroomServer() {
  return createServer(async (request, response) => {
    const { target, status } = resolveRequest(request.url ?? "/");
    if (!target) {
      response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" }).end(status === 400 ? "Bad request" : "Forbidden");
      return;
    }

    try {
      const info = await stat(target);
      if (!info.isFile()) throw new Error("Not a file");
      const body = await readFile(target);
      response.writeHead(200, {
        "Content-Type": mime.get(path.extname(target)) ?? "application/octet-stream",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      }).end(body);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
}

export const defaultPort = 4111;
export const generatedStart = "<!-- generated:start (tooling/showroom.mjs build) -->";
export const generatedEnd = "<!-- generated:end -->";
const CATEGORY_LABELS = { navigation: "Navigation", button: "Boutons", motion: "Animations", gallery: "Galeries" };
const STATUS_LABELS = { stable: "Stable", tested: "Testé", experimental: "Expérimental", quarantined: "Quarantaine" };
const EVIDENCE_LABELS = {
  keyboard: "Clavier",
  "reduced-motion": "Mouvement réduit",
  contrast: "Contraste",
  "js-weight": "Poids JS",
  "automated-test": "Test automatisé",
};
// Toute valeur du catalogue, des presets et des thèmes passe par escapeHtml avant d'entrer dans la page.
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
export function addCommand(id) {
  return `corepack pnpm pattern:add ${id} --project <chemin-du-projet>`;
}
function renderEvidence(pattern) {
  const items = pattern.evidence ?? [];
  if (items.length === 0) return '<p class="evidence-empty">Aucune preuve référencée.</p>';
  return `<ul class="evidence-list">${items.map((item) => {
    const label = EVIDENCE_LABELS[item.kind] ?? item.kind;
    const detail = item.ref ? `<code>${escapeHtml(item.ref)}</code>` : `<span>${escapeHtml(item.notApplicable)}</span>`;
    return `<li><b>${escapeHtml(label)}</b> ${detail}</li>`;
  }).join("")}</ul>`;
}
function renderCatalogRow(pattern) {
  const id = escapeHtml(pattern.id);
  const command = pattern.install
    ? `<div class="catalog-command"><button type="button" data-show-command="${id}" aria-expanded="false" aria-controls="command-${id}">Afficher la commande pattern:add</button><div id="command-${id}" class="command-box" hidden><code data-command-text>${escapeHtml(addCommand(pattern.id))}</code><button type="button" data-copy-command>Copier</button><output aria-live="polite" data-copy-status></output></div></div>`
    : '<p class="evidence-empty">Démo du showroom, non installable.</p>';
  return `<article class="catalog-row catalog-entry" id="catalog-${id}" data-catalog-pattern="${id}" data-catalog-category="${escapeHtml(pattern.category)}">
            <div><strong><a href="#${escapeHtml(pattern.showroomAnchor)}">${escapeHtml(pattern.title)}</a></strong><small>${escapeHtml(CATEGORY_LABELS[pattern.category] ?? pattern.category)} · ${id}</small><p>${escapeHtml(pattern.description)}</p></div>
            <span class="status ${escapeHtml(pattern.status)}">${escapeHtml(STATUS_LABELS[pattern.status] ?? pattern.status)}</span>
            <div class="catalog-evidence"><p class="eyebrow">Preuves</p>${renderEvidence(pattern)}</div>
            ${command}
          </article>`;
}
function previewStyle(theme) {
  const { colors, shape } = theme;
  return [
    `--p-bg:${colors.background}`, `--p-surface:${colors.surface}`, `--p-text:${colors.text}`, `--p-muted:${colors.muted}`,
    `--p-primary:${colors.primary}`, `--p-on-primary:${colors.primaryContrast}`, `--p-border:${colors.border}`,
    `--p-radius:${shape.radiusLarge}`,
  ].join(";");
}
function renderPreview(preset, theme) {
  const pages = preset.pages ?? [];
  const home = pages[0] ?? { title: preset.id, description: preset.description };
  const links = pages.filter((page) => page.nav).map((page) => `<span>${escapeHtml(page.label)}</span>`).join("");
  return `<div class="site-preview" data-preview-theme="${escapeHtml(theme.id)}" style="${escapeHtml(previewStyle(theme))}"${theme.isDefault ? "" : " hidden"}>
              <div class="site-preview__bar"><strong>${escapeHtml(preset.id)}</strong><nav aria-label="Pages de ${escapeHtml(preset.id)} (aperçu)">${links}</nav></div>
              <div class="site-preview__body"><h4>${escapeHtml(home.title)}</h4><p>${escapeHtml(home.description)}</p><span class="site-preview__cta">Prendre contact</span></div>
              <div class="site-preview__cards"><i></i><i></i><i></i></div>
            </div>`;
}
function renderSite(preset, themes) {
  const id = escapeHtml(preset.id);
  const variants = themes.map((theme) => ({ ...theme, isDefault: theme.id === preset.theme }));
  const themeButtons = variants.map((theme) => `<button type="button" class="filter-chip${theme.isDefault ? " is-active" : ""}" data-site-theme="${escapeHtml(theme.id)}" aria-pressed="${theme.isDefault}">${escapeHtml(theme.name)}</button>`).join("");
  const pagesList = (preset.pages ?? []).map((page) => escapeHtml(page.label)).join(", ");
  const patterns = (preset.patterns ?? []).map((name) => `<code>${escapeHtml(name)}</code>`).join(" ");
  const maturity = preset.maturity ? `<span class="status ${escapeHtml(preset.maturity.status)}">${escapeHtml(STATUS_LABELS[preset.maturity.status] ?? preset.maturity.status)}</span>` : "";
  return `<article class="site-card" data-site-preset="${id}" data-viewport="mobile">
          <header><div><h3>${id}</h3><p>${escapeHtml(preset.description)}</p></div>${maturity}</header>
          <div class="site-controls">
            <div class="filter-group" role="group" aria-label="Thème de ${id}">${themeButtons}</div>
            <div class="filter-group" role="group" aria-label="Taille d’aperçu de ${id}">
              <button type="button" class="filter-chip is-active" data-site-viewport="mobile" aria-pressed="true">Mobile 360 px</button>
              <button type="button" class="filter-chip" data-site-viewport="desktop" aria-pressed="false">Bureau</button>
            </div>
          </div>
          <div class="site-frame">${variants.map((theme) => renderPreview(preset, theme)).join("")}</div>
          <p class="site-meta">Pages : ${pagesList || "page unique"}</p>
          <p class="site-meta">Patterns : ${patterns || "aucun"}</p>
        </article>`;
}
export function renderGenerated({ catalog, presets, themes }) {
  const sites = presets.map((preset) => renderSite(preset, themes)).join("\n        ");
  const rows = catalog.patterns.map(renderCatalogRow).join("\n          ");
  return `${generatedStart}
      <section class="showroom-section shell" id="sites" aria-labelledby="sites-title">
        <div class="section-title"><div><p class="eyebrow">Sites complets</p><h2 id="sites-title">Preset × thème.</h2></div><p>Aperçu schématique d’un site généré : pages du preset et palette du thème choisi. Ce n’est pas le site réel : c’est un repère de décision, sans contenu client.</p></div>
        <div class="site-grid">
        ${sites}
        </div>
      </section>
      <section class="showroom-section shell" id="catalog">
        <div class="section-title"><div><p class="eyebrow">Pour l’IA et pour vous</p><h2>Choisir avant d’inventer.</h2></div><p>Cette liste est générée depuis <code>catalog/patterns.json</code> : ${catalog.patterns.length} patterns, leurs preuves et la commande d’installation.</p></div>
        <div class="machine-panel">
          <div><p class="eyebrow">Règle de sélection</p><h3>Le plus petit pattern qui couvre vraiment le besoin.</h3><ol><li>Identifier la catégorie et le parcours.</li><li>Préférer stable, puis tested.</li><li>Adapter les tokens à la marque.</li><li>Vérifier mobile, clavier et mouvement réduit.</li><li>Ne jamais copier automatiquement un actif en quarantaine.</li></ol></div>
          <div><p class="eyebrow">catalog/patterns.json</p><div class="catalog-list" data-pattern-catalog>
          ${rows}
          </div></div>
        </div>
      </section>
      ${generatedEnd}`;
}
export function applyGenerated(html, data) {
  const start = html.indexOf(generatedStart);
  const end = html.indexOf(generatedEnd);
  if (start === -1 || end === -1 || end < start) throw new Error("Marqueurs generated:start/generated:end absents de showroom/index.html.");
  const patterns = data.catalog.patterns;
  const count = (status) => patterns.filter((pattern) => pattern.status === status).length;
  return (html.slice(0, start) + renderGenerated(data) + html.slice(end + generatedEnd.length))
    .replace(/<strong data-pattern-count>\d+<\/strong>/, `<strong data-pattern-count>${patterns.length}</strong>`)
    .replace(/<strong data-stable-count>\d+<\/strong>/, `<strong data-stable-count>${count("stable")}</strong>`)
    .replace(/<strong data-tested-count>\d+<\/strong>/, `<strong data-tested-count>${count("tested")}</strong>`);
}
const minimalPreset = {
  id: "minimal",
  description: "Gabarit nu : une page, le formulaire de contact et le socle légal, sans contenu de preset.",
  theme: "default",
  pages: [{ label: "Accueil", title: "Titre du site", description: "Une page d’accueil à remplir.", nav: false }],
  patterns: [],
};
export async function loadShowroomData(root = factoryRoot) {
  const catalog = JSON.parse(await readFile(path.join(root, "catalog/patterns.json"), "utf8"));
  const config = JSON.parse(await readFile(path.join(root, "factory.config.json"), "utf8"));
  const themeIds = (await readdir(path.join(root, "themes"))).filter((file) => file.endsWith(".json") && file !== "theme.schema.json").map((file) => file.slice(0, -5)).sort();
  const themes = await Promise.all(themeIds.map((id) => loadTheme(id)));
  const presets = await Promise.all(config.presets.map((id) => (id === "minimal" ? minimalPreset : loadPresetManifest(root, id))));
  return { catalog, presets, themes };
}
export async function buildShowroom({ root = factoryRoot, write = true } = {}) {
  const file = path.join(root, "showroom/index.html");
  const current = (await readFile(file, "utf8")).replace(/\r\n/g, "\n");
  const next = applyGenerated(current, await loadShowroomData(root));
  if (write && next !== current) await writeFile(file, next);
  return { changed: next !== current, html: next };
}
// Port : --port, puis FLOW_SHOWROOM_PORT, puis 4111.
export function resolvePort(args, environment = {}) {
  const portIndex = args.indexOf("--port");
  const raw = portIndex === -1 ? environment.FLOW_SHOWROOM_PORT ?? defaultPort : args[portIndex + 1];
  const port = Number(raw);
  if (raw === undefined || raw === "" || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Port invalide (1 à 65535, via --port ou FLOW_SHOWROOM_PORT).");
  }
  return port;
}
async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "build" || args[0] === "check") {
    const { changed } = await buildShowroom({ write: args[0] === "build" });
    if (args[0] === "check" && changed) {
      console.error("showroom/index.html n’est pas à jour : lancer `node tooling/showroom.mjs build`.");
      process.exit(1);
    }
    console.log(args[0] === "build" ? (changed ? "showroom/index.html régénéré." : "showroom/index.html déjà à jour.") : "showroom/index.html est à jour.");
    return;
  }
  const port = resolvePort(args, process["env"]);
  createShowroomServer().listen(port, "127.0.0.1", () => {
    console.log(`FlowStudioPro Showroom : http://127.0.0.1:${port}`);
    console.log("Arrêter avec Ctrl+C.");
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
