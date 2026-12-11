
const STATUS_LABELS = {
  stable: "Stable",
  tested: "Testé",
  experimental: "Expérimental",
  quarantined: "Quarantaine",
};



function applyPatternMeta(patterns) {
  const byId = new Map(patterns.map((pattern) => [pattern.id, pattern]));
  for (const card of document.querySelectorAll("[data-pattern]")) {
    const pattern = byId.get(card.dataset.pattern);
    if (!pattern) continue;
    const badge = card.querySelector(".pattern-meta .status");
    if (badge) {
      badge.className = `status ${pattern.status}`;
      badge.textContent = STATUS_LABELS[pattern.status] ?? pattern.status;
    }
    card.dataset.patternCategory = pattern.category;
    card.dataset.patternStatus = pattern.status;
  }
}

function updateInventory(patterns) {
  const stableCount = patterns.filter((pattern) => pattern.status === "stable").length;
  const testedCount = patterns.filter((pattern) => pattern.status === "tested").length;
  const countNode = document.querySelector("[data-pattern-count]");
  const stableNode = document.querySelector("[data-stable-count]");
  const testedNode = document.querySelector("[data-tested-count]");
  if (countNode) countNode.textContent = String(patterns.length);
  if (stableNode) stableNode.textContent = String(stableCount);
  if (testedNode) testedNode.textContent = String(testedCount);
}

function getActiveFilters(root) {
  const category = root.querySelector("[data-filter-category].is-active")?.dataset.filterCategory ?? "all";
  const status = root.querySelector("[data-filter-status].is-active")?.dataset.filterStatus ?? "all";
  return { category, status };
}

function applyFilters(root) {
  const { category, status } = getActiveFilters(root);
  let visible = 0;
  for (const card of document.querySelectorAll("[data-pattern]")) {
    const matchesCategory = category === "all" || card.dataset.patternCategory === category;
    const matchesStatus = status === "all" || card.dataset.patternStatus === status;
    const show = matchesCategory && matchesStatus;
    card.hidden = !show;
    if (show) visible += 1;
  }
  const grids = [...document.querySelectorAll(".showroom-section .pattern-grid")].reverse();
  for (const grid of grids) {
    grid.hidden = ![...grid.querySelectorAll(":scope > [data-pattern], :scope > .pattern-grid [data-pattern]")]
      .some((card) => !card.hidden);
  }
  for (const section of document.querySelectorAll(".showroom-section:not(#catalog)")) {
    section.hidden = ![...section.querySelectorAll("[data-pattern]")].some((card) => !card.hidden);
  }
  const empty = document.querySelector("[data-showroom-empty]");
  if (empty) empty.hidden = visible > 0;
  const summary = document.querySelector("[data-filter-summary]");
  if (summary) {
    summary.textContent = visible === document.querySelectorAll("[data-pattern]").length
      ? `${visible} patterns visibles`
      : `${visible} pattern${visible > 1 ? "s" : ""} sur ${document.querySelectorAll("[data-pattern]").length}`;
  }
}

function initFilters() {
  const toolbar = document.querySelector("[data-showroom-toolbar]");
  if (!toolbar) return;
  const setActive = (group, selector, value) => {
    for (const button of toolbar.querySelectorAll(selector)) {
      const active = button.dataset[group] === value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  };
  toolbar.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter-category], button[data-filter-status]");
    if (!button) return;
    if (button.dataset.filterCategory) setActive("filterCategory", "[data-filter-category]", button.dataset.filterCategory);
    if (button.dataset.filterStatus) setActive("filterStatus", "[data-filter-status]", button.dataset.filterStatus);
    applyFilters(toolbar);
  });
  applyFilters(toolbar);
}

function initUniverseMenus() {
  const closeAll = (except = null) => {
    for (const panel of document.querySelectorAll("[data-universe-panel].is-open")) {
      if (panel === except) continue;
      panel.classList.remove("is-open");
      panel.closest(".universe-card")?.classList.remove("is-menu-open");
      const key = panel.dataset.universePanel;
      document.querySelector(`[data-universe-menu="${key}"]`)?.setAttribute("aria-expanded", "false");
    }
  };
  for (const button of document.querySelectorAll("[data-universe-menu]")) {
    const key = button.dataset.universeMenu;
    const panel = document.querySelector(`[data-universe-panel="${key}"]`);
    if (!panel) continue;
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      closeAll(open ? null : panel);
      button.setAttribute("aria-expanded", String(!open));
      panel.classList.toggle("is-open", !open);
      panel.closest(".universe-card")?.classList.toggle("is-menu-open", !open);
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAll();
  });
}

function initLiquidSurfaces() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const surface of document.querySelectorAll("[data-liquid-surface]")) {
    let frame = 0;
    let latestEvent = null;
    const renderLight = () => {
      frame = 0;
      if (!latestEvent) return;
      const bounds = surface.getBoundingClientRect();
      const x = Math.min(100, Math.max(0, ((latestEvent.clientX - bounds.left) / bounds.width) * 100));
      const y = Math.min(100, Math.max(0, ((latestEvent.clientY - bounds.top) / bounds.height) * 100));
      surface.style.setProperty("--liquid-x", `${x}%`);
      surface.style.setProperty("--liquid-y", `${y}%`);
    };
    surface.addEventListener("pointermove", (event) => {
      latestEvent = event;
      if (!frame) frame = window.requestAnimationFrame(renderLight);
    });
    surface.addEventListener("pointerleave", () => {
      latestEvent = null;
      surface.style.removeProperty("--liquid-x");
      surface.style.removeProperty("--liquid-y");
    });
  }
}

async function loadCatalog() {
  try {
    const catalogUrl = new URL("../catalog/patterns.json", window.location.href);
    const response = await fetch(catalogUrl);
    if (!response.ok) throw new Error("catalog unavailable");
    const data = await response.json();
    applyPatternMeta(data.patterns);
    updateInventory(data.patterns);
    initFilters();
    return data.patterns;
  } catch {
    const cards = [...document.querySelectorAll("[data-pattern]")];
    const patterns = cards.map((card) => {
      const statusElement = card.querySelector(".pattern-meta .status");
      const status = statusElement?.classList.contains("stable") ? "stable"
        : statusElement?.classList.contains("tested") ? "tested"
          : statusElement?.textContent?.trim().toLowerCase() ?? "tested";
      const sectionId = card.closest(".showroom-section")?.id ?? "";
      card.dataset.patternCategory = sectionId === "buttons" ? "button" : sectionId === "galleries" ? "gallery" : sectionId;
      card.dataset.patternStatus = status;
      return {
        id: card.dataset.pattern,
        title: card.querySelector("h3")?.textContent?.trim() || card.dataset.pattern,
        category: card.dataset.patternCategory,
        status,
        showroomAnchor: card.closest(".showroom-section")?.id ?? "catalog",
      };
    });
    updateInventory(patterns);
    initFilters();
    return patterns;
  }
}

function initSitePreviews() {
  for (const card of document.querySelectorAll("[data-site-preset]")) {
    const mark = (selector, key, value) => {
      for (const button of card.querySelectorAll(selector)) {
        const active = button.dataset[key] === value;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      }
    };
    card.addEventListener("click", (event) => {
      const theme = event.target.closest("[data-site-theme]");
      const viewport = event.target.closest("[data-site-viewport]");
      if (theme) {
        mark("[data-site-theme]", "siteTheme", theme.dataset.siteTheme);
        for (const preview of card.querySelectorAll("[data-preview-theme]")) preview.hidden = preview.dataset.previewTheme !== theme.dataset.siteTheme;
      }
      if (viewport) {
        mark("[data-site-viewport]", "siteViewport", viewport.dataset.siteViewport);
        card.dataset.viewport = viewport.dataset.siteViewport;
      }
    });
  }
}
// La commande est écrite dans la page à la génération : le script ne fait que l’afficher et la copier.
function initCommands() {
  for (const button of document.querySelectorAll("[data-show-command]")) {
    const box = document.getElementById("command-" + button.dataset.showCommand);
    if (!box) continue;
    button.addEventListener("click", () => {
      box.hidden = !box.hidden;
      button.setAttribute("aria-expanded", String(!box.hidden));
    });
    const copy = box.querySelector("[data-copy-command]");
    const status = box.querySelector("[data-copy-status]");
    const text = box.querySelector("[data-command-text]");
    copy?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text.textContent);
        status.textContent = "Copié.";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(text);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
        status.textContent = "Sélectionné : copiez avec Ctrl+C.";
      }
    });
  }
}
window.FlowStudioPatterns?.init(document);
initSitePreviews();
initCommands();
initUniverseMenus();
initLiquidSurfaces();
loadCatalog();
