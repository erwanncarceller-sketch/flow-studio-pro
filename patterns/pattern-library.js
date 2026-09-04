const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initReveal(root) {
  const items = [...root.querySelectorAll("[data-fsp-reveal]")];
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });
  items.forEach((item) => observer.observe(item));
}

function initMorph(root) {
  for (const button of root.querySelectorAll("[data-fsp-morph-toggle]")) {
    const target = root.querySelector(button.dataset.fspMorphToggle);
    if (!target) continue;
    const setCollapsed = (collapsed) => {
      target.classList.toggle("is-collapsed", collapsed);
      button.setAttribute("aria-pressed", String(collapsed));
      button.textContent = collapsed ? "Déployer le nom" : "Simuler le scroll";
    };
    button.addEventListener("click", () => {
      setCollapsed(!target.classList.contains("is-collapsed"));
    });
    if (!reduceMotion.matches) {
      const update = () => {
        const card = target.closest(".pattern-card");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        setCollapsed(rect.top < 110 && rect.bottom > 110);
      };
      window.addEventListener("scroll", update, { passive: true });
      update();
    }
  }
}

function initOverlayMenus(root) {
  for (const button of root.querySelectorAll("[data-fsp-overlay-toggle]")) {
    const target = root.querySelector(button.dataset.fspOverlayToggle);
    if (!target) continue;
    target.inert = true;
    const setOpen = (open) => {
      target.classList.toggle("is-open", open);
      target.setAttribute("aria-hidden", String(!open));
      target.inert = !open;
      button.setAttribute("aria-expanded", String(open));
      if (open) window.setTimeout(() => target.querySelector("a")?.focus(), 30);
    };
    button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
    target.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.focus();
      }
      if (event.key === "Tab" && target.classList.contains("is-open")) {
        const links = [...target.querySelectorAll("a[href]")];
        if (!links.length) return;
        const first = links[0];
        const last = links.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    target.addEventListener("keydown", handleEscape);
    button.addEventListener("keydown", handleEscape);
  }
}

function bindRange(root, selector, targetSelector, property, transform = (value) => value) {
  const input = root.querySelector(selector);
  const target = root.querySelector(targetSelector);
  if (!input || !target) return;
  const update = () => target.style.setProperty(property, transform(Number(input.value)));
  input.addEventListener("input", update, { passive: true });
  update();
}

function initPhotoWall(root) {
  const wall = root.querySelector(".fsp-photo-wall");
  if (!wall || reduceMotion.matches) return;
  let scheduled = false;
  const update = () => {
    scheduled = false;
    const rect = wall.getBoundingClientRect();
    const range = window.innerHeight + rect.height;
    const progress = Math.min(Math.max((window.innerHeight - rect.top) / range, 0), 1);
    wall.style.setProperty("--wall-shift", progress.toFixed(3));
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  wall.addEventListener("pointermove", (event) => {
    const rect = wall.getBoundingClientRect();
    wall.style.setProperty("--wall-shift", String((event.clientX - rect.left) / rect.width));
  }, { passive: true });
  update();
}

function initPointerEffects(root) {
  for (const target of root.querySelectorAll("[data-fsp-magnetic]")) {
    target.addEventListener("pointermove", (event) => {
      if (reduceMotion.matches) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--magnetic-x", `${(event.clientX - rect.left - rect.width / 2) * 0.14}px`);
      target.style.setProperty("--magnetic-y", `${(event.clientY - rect.top - rect.height / 2) * 0.14}px`);
    }, { passive: true });
    target.addEventListener("pointerleave", () => {
      target.style.setProperty("--magnetic-x", "0px");
      target.style.setProperty("--magnetic-y", "0px");
    });
  }

  for (const target of root.querySelectorAll("[data-fsp-spotlight]")) {
    const update = (event) => {
      if (reduceMotion.matches) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--light-x", `${event.clientX - rect.left}px`);
      target.style.setProperty("--light-y", `${event.clientY - rect.top}px`);
    };
    target.addEventListener("pointermove", update, { passive: true });
    target.addEventListener("focus", () => {
      target.style.setProperty("--light-x", "68%");
      target.style.setProperty("--light-y", "38%");
    });
  }

  for (const target of root.querySelectorAll("[data-fsp-tilt]")) {
    target.addEventListener("pointermove", (event) => {
      if (reduceMotion.matches) return;
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      target.style.setProperty("--tilt-x", `${x * 13}deg`);
      target.style.setProperty("--tilt-y", `${y * -13}deg`);
    }, { passive: true });
    target.addEventListener("pointerleave", () => {
      target.style.setProperty("--tilt-x", "0deg");
      target.style.setProperty("--tilt-y", "0deg");
    });
  }
}

function initProgressSpines(root) {
  const spines = [...root.querySelectorAll("[data-fsp-progress-spine]")];
  if (!spines.length) return;
  const update = () => {
    const travel = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(Math.max(window.scrollY / travel, 0), 1);
    spines.forEach((spine) => spine.style.setProperty("--spine-progress", `${progress * 100}%`));
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function initScrollActive(root) {
  const targets = [...root.querySelectorAll("[data-fsp-scroll-active]")];
  if (!targets.length) return;
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-active"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle("is-active", entry.isIntersecting));
  }, { threshold: 0.5 });
  targets.forEach((target) => observer.observe(target));
}

function initCounters(root) {
  for (const counter of root.querySelectorAll("[data-fsp-counter]")) {
    let step = 0;
    const render = () => counter.querySelectorAll("span").forEach((item, index) => item.style.setProperty("--counter-offset", `${(index - step) * 100}%`));
    const advance = () => {
      step = (step + 1) % 4;
      counter.style.setProperty("--counter-step", String(step));
      render();
    };
    counter.addEventListener("pointerenter", advance);
    counter.addEventListener("focus", advance);
    render();
  }
}

function initRepulsion(root) {
  for (const grid of root.querySelectorAll("[data-fsp-repulse]")) {
    const reset = () => grid.querySelectorAll("i").forEach((tile) => {
      tile.style.setProperty("--dx", "0px");
      tile.style.setProperty("--dy", "0px");
    });
    grid.addEventListener("pointermove", (event) => {
      if (reduceMotion.matches) return;
      const rect = grid.getBoundingClientRect();
      grid.style.setProperty("--repulse-x", `${event.clientX - rect.left}px`);
      grid.style.setProperty("--repulse-y", `${event.clientY - rect.top}px`);
      grid.querySelectorAll("i").forEach((tile) => {
        const tileRect = tile.getBoundingClientRect();
        const dx = tileRect.left + tileRect.width / 2 - event.clientX;
        const dy = tileRect.top + tileRect.height / 2 - event.clientY;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const force = Math.max(0, 1 - distance / 150) * 22;
        tile.style.setProperty("--dx", `${dx / distance * force}px`);
        tile.style.setProperty("--dy", `${dy / distance * force}px`);
      });
    }, { passive: true });
    grid.addEventListener("pointerleave", reset);
    grid.addEventListener("blur", reset);
  }
}

function initScrollFrames(root) {
  const frames = [...root.querySelectorAll(".fsp-cinematic")];
  if (!frames.length) return;
  if (reduceMotion.matches) {
    frames.forEach((frame) => {
      frame.style.setProperty("--frame-progress", "1");
      const input = frame.parentElement?.querySelector("[data-fsp-frame-control]");
      if (input) input.value = "100";
    });
    return;
  }
  let scheduled = false;
  const update = () => {
    scheduled = false;
    frames.forEach((frame) => {
      if (frame.dataset.manual === "true") return;
      const rect = frame.getBoundingClientRect();
      const travel = window.innerHeight + rect.height;
      const raw = (window.innerHeight - rect.top) / travel;
      const progress = Math.min(Math.max((raw - 0.15) * 1.45, 0), 1);
      frame.style.setProperty("--frame-progress", progress.toFixed(3));
      const input = frame.parentElement?.querySelector("[data-fsp-frame-control]");
      if (input) input.value = String(Math.round(progress * 100));
    });
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  };
  root.querySelectorAll("[data-fsp-frame-control]").forEach((input) => {
    input.addEventListener("input", () => {
      const frame = input.closest(".pattern-demo")?.querySelector(".fsp-cinematic");
      if (!frame) return;
      frame.dataset.manual = "true";
      window.setTimeout(() => delete frame.dataset.manual, 1400);
    });
  });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}

function applyFiles(files, targets) {
  [...files].slice(0, targets.length).forEach((file, index) => {
    if (!file.type.startsWith("image/")) return;
    const target = targets[index];
    const previous = target.dataset.objectUrl;
    if (previous) URL.revokeObjectURL(previous);
    const url = URL.createObjectURL(file);
    target.dataset.objectUrl = url;
    target.style.backgroundImage = `url("${url}")`;
    target.textContent = "";
  });
}

function canUseWebGL() {
  if (reduceMotion.matches) return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function initMuseum(root) {
  for (const museum of root.querySelectorAll("[data-fsp-museum]")) {
    if (canUseWebGL()) {
      museum.dataset.fspMuseumMode = "webgl";
    }
    museum.dataset.fspMuseumFallback = "true";
    const scope = museum.closest(".pattern-card");
    const scrollStage = scope?.querySelector("[data-fsp-museum-scroll]");
    const position = museum.querySelector("[data-fsp-museum-position]");
    const indexLabel = museum.querySelector("[data-fsp-museum-index]");
    const title = museum.querySelector("[data-fsp-museum-title]");
    const titles = ["Volume", "Matière", "Lumière", "Usage", "Espace"];
    const state = { manualX: 0, manualZ: 0, progress: 0 };
    const smooth = (value) => value * value * (3 - 2 * value);
    const easeInOut = (value) => smooth(smooth(value));
    const introEnd = 0.05;
    const outroStart = 0.95;
    const resolveView = (progress) => {
      if (progress <= introEnd || progress >= outroStart) {
        return { index: progress < 0.5 ? 0 : titles.length - 1, focus: 0, yaw: 0 };
      }
      const gallery = (progress - introEnd) / (outroStart - introEnd);
      const scaled = gallery * titles.length;
      const index = Math.min(titles.length - 1, Math.floor(scaled));
      const local = scaled - index;
      let focus = 0;
      if (local < 0.22) focus = easeInOut(local / 0.22);
      else if (local > 0.78) focus = 1 - easeInOut((local - 0.78) / 0.22);
      else focus = 1;
      const yaw = (index % 2 === 0 ? 1 : -1) * 18 * focus;
      return { index, focus, yaw };
    };
    const apply = () => {
      const trackZ = state.progress * 760 + state.manualZ;
      const { index, focus, yaw } = resolveView(state.progress);
      museum.style.setProperty("--camera-x", `${state.manualX * (1 - focus * 0.7)}px`);
      museum.style.setProperty("--camera-y", `${Math.sin(focus * Math.PI) * -4}px`);
      museum.style.setProperty("--camera-z", `${trackZ}px`);
      museum.style.setProperty("--camera-yaw", `${yaw}deg`);
      const doorProgress = Math.min(Math.max((state.progress - 0.01) / 0.2, 0), 1);
      const door = doorProgress * doorProgress * (3 - 2 * doorProgress);
      museum.style.setProperty("--museum-door-left", `${door * -101}%`);
      museum.style.setProperty("--museum-door-right", `${door * 101}%`);
      if (position) position.textContent = `Position ${String(Math.round(trackZ / 24)).padStart(2, "0")} m`;
      if (indexLabel) indexLabel.textContent = String(index + 1).padStart(2, "0");
      if (title) title.textContent = titles[index];
    };
    const move = (direction) => {
      if (museum.classList.contains("is-webgl")) return;
      if (direction === "forward") state.manualZ = Math.min(120, state.manualZ + 35);
      if (direction === "back") state.manualZ = Math.max(-120, state.manualZ - 35);
      if (direction === "left") state.manualX = Math.min(110, state.manualX + 24);
      if (direction === "right") state.manualX = Math.max(-110, state.manualX - 24);
      apply();
    };
    museum.addEventListener("click", () => museum.focus());
    museum.addEventListener("keydown", (event) => {
      if (museum.classList.contains("is-webgl")) return;
      const keyMap = { ArrowUp: "forward", w: "forward", z: "forward", ArrowDown: "back", s: "back", ArrowLeft: "left", a: "left", q: "left", ArrowRight: "right", d: "right" };
      const direction = keyMap[event.key];
      if (!direction) return;
      event.preventDefault();
      move(direction);
    });
    museum.addEventListener("pointermove", (event) => {
      if (museum.classList.contains("is-webgl")) return;
      const rect = museum.getBoundingClientRect();
      museum.style.setProperty("--museum-light-x", `${event.clientX - rect.left}px`);
      museum.style.setProperty("--museum-light-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
    scope?.querySelectorAll("[data-fsp-museum-move]").forEach((button) => button.addEventListener("click", () => move(button.dataset.fspMuseumMove)));
    scope?.querySelector("[data-fsp-museum-reset]")?.addEventListener("click", () => {
      state.manualX = 0;
      state.manualZ = 0;
      apply();
      museum.focus();
    });
    scope?.querySelector("[data-fsp-museum-upload]")?.addEventListener("change", (event) => {
      if (museum.classList.contains("is-webgl")) return;
      applyFiles(event.target.files, museum.querySelectorAll(".fsp-museum-art"));
    });
    if (scrollStage && !reduceMotion.matches) {
      let scheduled = false;
      const update = () => {
        scheduled = false;
        const rect = scrollStage.getBoundingClientRect();
        const travel = Math.max(1, rect.height - window.innerHeight);
        state.progress = Math.min(Math.max((76 - rect.top) / travel, 0), 1);
        apply();
      };
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(update);
      };
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      update();
    } else {
      state.progress = 0.22;
    }
    apply();
  }
}

function initLitWalls(root) {
  for (const wall of root.querySelectorAll("[data-fsp-lit-wall]")) {
    wall.addEventListener("pointermove", (event) => {
      if (reduceMotion.matches) return;
      const rect = wall.getBoundingClientRect();
      wall.style.setProperty("--wall-light-x", `${event.clientX - rect.left}px`);
      wall.style.setProperty("--wall-light-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
    wall.querySelector("[data-fsp-wall-upload]")?.addEventListener("change", (event) => applyFiles(event.target.files, wall.querySelectorAll(".fsp-wall-art")));
  }
}

function initComparators(root) {
  for (const input of root.querySelectorAll("[data-fsp-compare]")) {
    const target = input.closest(".fsp-before-after");
    if (!target) continue;
    const update = () => target.style.setProperty("--compare", `${input.value}%`);
    input.addEventListener("input", update, { passive: true });
    update();
  }
}

function initFlowStudioPatterns(root = document) {
  initReveal(root);
  initMorph(root);
  initOverlayMenus(root);
  initPhotoWall(root);
  initPointerEffects(root);
  initProgressSpines(root);
  initScrollActive(root);
  initCounters(root);
  initRepulsion(root);
  initMuseum(root);
  initLitWalls(root);
  initComparators(root);
  bindRange(root, "[data-fsp-frame-control]", ".fsp-cinematic", "--frame-progress", (value) => String(value / 100));
  initScrollFrames(root);
}

window.FlowStudioPatterns = { init: initFlowStudioPatterns };
