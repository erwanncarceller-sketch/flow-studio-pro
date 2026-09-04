import * as THREE from "/vendor/three.module.js";
import { computeFrameLayout, evaluateRoute } from "./museum-route.js";

const TITLES = ["Volume", "Matière", "Lumière", "Usage", "Espace"];
const PALETTE = [
  ["#8d5e45", "#d3ae7a", "#485957"],
  ["#5f6d86", "#9eb0cf", "#2f3d4f"],
  ["#6f5a49", "#c7a98c", "#3f4a42"],
  ["#7a4f63", "#d7a7b8", "#3d3a4f"],
  ["#4f6a63", "#9ec7b8", "#2f3f3a"],
];

const CORRIDOR_LENGTH = 30;
const CORRIDOR_WIDTH = 9.2;
const CORRIDOR_HEIGHT = 4.1;
const CAMERA_HEIGHT = 1.62;
const DOOR_TRAVEL = CORRIDOR_WIDTH / 2 + 0.4;
const PAN_DAMPING = 2.4;
const ROTATION_DAMPING = 2.8;
const DOOR_DAMPING = 2.6;
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function smoothstep(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function prefersReducedMotion() {
  return reducedMotionQuery.matches;
}

function blendToward(lambda, delta) {
  return prefersReducedMotion() ? 1 : 1 - Math.exp(-lambda * delta);
}

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function createArtTexture(label, colors) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Texture();

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.55, colors[1]);
  gradient.addColorStop(1, colors[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgb(255 255 255 / 0.12)";
  ctx.fillRect(36, 36, canvas.width - 72, canvas.height - 72);

  ctx.fillStyle = "#fff";
  ctx.font = "700 42px Georgia, 'Times New Roman', serif";
  ctx.fillText(label, 56, canvas.height - 72);
  ctx.font = "600 24px Inter, ui-sans-serif, sans-serif";
  ctx.fillStyle = "rgb(255 255 255 / 0.72)";
  ctx.fillText("FLOWSTUDIO", 56, 96);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function disposeMaterial(material) {
  if (!material) return;
  if (Array.isArray(material)) {
    material.forEach(disposeMaterial);
    return;
  }
  for (const value of Object.values(material)) {
    if (value?.isTexture) value.dispose();
  }
  material.dispose();
}

class MuseumWebGL {
  constructor(root) {
    this.root = root;
    this.scope = root.closest(".pattern-card");
    this.scrollStage = this.scope?.querySelector("[data-fsp-museum-scroll]");
    this.positionLabel = root.querySelector("[data-fsp-museum-position]");
    this.indexLabel = root.querySelector("[data-fsp-museum-index]");
    this.titleLabel = root.querySelector("[data-fsp-museum-title]");
    this.state = { progress: 0, manualX: 0, manualZ: 0 };
    this.frames = computeFrameLayout({ corridorLength: CORRIDOR_LENGTH, corridorWidth: CORRIDOR_WIDTH });
    this.frameMeshes = [];
    this.loadedTextures = [];
    this.animationId = 0;
    this.targetCameraPos = new THREE.Vector3(0, CAMERA_HEIGHT, 5.5);
    this.targetLookAt = new THREE.Vector3(0, CAMERA_HEIGHT, -8);
    this.smoothCameraPos = new THREE.Vector3(0, CAMERA_HEIGHT, 5.5);
    this.smoothQuaternion = new THREE.Quaternion();
    this.targetDoorOffset = 0;
    this.smoothDoorOffset = 0;
    this.lastFrameTime = performance.now();
    this.tempMatrix = new THREE.Matrix4();
    this.tempUp = new THREE.Vector3(0, 1, 0);
    this.tempTargetQuat = new THREE.Quaternion();
    this.pointerTarget = new THREE.Vector3();
    this.pointer = new THREE.Vector2(0.5, 0.5);
    this.activeIndex = 0;
    this.paintingFace = 0;
  }

  start() {
    this.root.classList.add("is-webgl");
    this.canvas = this.root.querySelector("[data-fsp-museum-canvas]") ?? this.createCanvas();
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setClearColor(0x0d0d0c, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0d0d0c, 14, 38);
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
    this.camera.position.set(0, CAMERA_HEIGHT, 5.5);

    this.buildRoom();
    this.buildFrames();
    this.buildDoors();
    this.buildLights();

    this.resize();
    this.bindEvents();
    this.applyCamera();
    this.smoothCameraPos.copy(this.targetCameraPos);
    this.smoothDoorOffset = this.targetDoorOffset;
    this.updateDoorPositions(this.smoothDoorOffset);
    this.syncCameraRotation(true);
    this.renderer.render(this.scene, this.camera);

    this.isIntersecting = false;
    this.onVisibilityChange = () => this.updatePlayback();
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    if ("IntersectionObserver" in window) {
      this.visibilityObserver = new IntersectionObserver((entries) => {
        this.isIntersecting = entries.some((entry) => entry.isIntersecting);
        this.updatePlayback();
      }, { rootMargin: "240px 0px" });
      this.visibilityObserver.observe(this.root);
    } else {
      this.isIntersecting = true;
      this.updatePlayback();
    }

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.root);

    this.root.__fspMuseum = this;
  }

  createCanvas() {
    const canvas = document.createElement("canvas");
    canvas.className = "fsp-museum-canvas";
    canvas.setAttribute("data-fsp-museum-canvas", "");
    canvas.setAttribute("aria-hidden", "true");
    this.root.prepend(canvas);
    return canvas;
  }

  buildRoom() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(CORRIDOR_WIDTH, CORRIDOR_LENGTH),
      new THREE.MeshStandardMaterial({ color: 0x5b4b3e, roughness: 0.48, metalness: 0.08 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -CORRIDOR_LENGTH / 2 + 1.5);
    this.scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(CORRIDOR_WIDTH, CORRIDOR_LENGTH),
      new THREE.MeshStandardMaterial({ color: 0x1a1917, roughness: 0.96, metalness: 0.02 }),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, CORRIDOR_HEIGHT, -CORRIDOR_LENGTH / 2 + 1.5);
    this.scene.add(ceiling);

    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xe8e0d4, roughness: 0.94, metalness: 0.01 });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_LENGTH, CORRIDOR_HEIGHT), wallMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, -CORRIDOR_LENGTH / 2 + 1.5);
    this.scene.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.x = CORRIDOR_WIDTH / 2;
    this.scene.add(rightWall);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(CORRIDOR_WIDTH, CORRIDOR_HEIGHT),
      new THREE.MeshStandardMaterial({ color: 0xb8aea0, roughness: 0.9, metalness: 0.02 }),
    );
    backWall.position.set(0, CORRIDOR_HEIGHT / 2, -CORRIDOR_LENGTH + 1.5);
    this.scene.add(backWall);

    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(CORRIDOR_WIDTH - 0.2, 0.16, CORRIDOR_LENGTH - 0.4),
      new THREE.MeshStandardMaterial({ color: 0x30271f, roughness: 0.82 }),
    );
    baseboard.position.set(0, 0.08, -CORRIDOR_LENGTH / 2 + 1.5);
    this.scene.add(baseboard);
  }

  buildFrames() {
    const nicheMaterial = new THREE.MeshStandardMaterial({ color: 0xddd5c8, roughness: 0.92, metalness: 0.01 });
    for (const frame of this.frames) {
      const texture = createArtTexture(TITLES[frame.index], PALETTE[frame.index % PALETTE.length]);
      const group = new THREE.Group();
      group.position.set(frame.side * (CORRIDOR_WIDTH / 2 - 0.12), 1.85, frame.z);

      const niche = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 2.55, 2.05),
        nicheMaterial,
      );
      // Keep the structural niche inside the wall. The artwork and its frame
      // sit a few centimetres toward the corridor so they never z-fight or get
      // hidden inside the niche volume.
      niche.position.set(frame.side * 0.22, 0, 0);
      group.add(niche);

      const frameMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 2.35, 1.55),
        new THREE.MeshStandardMaterial({ color: 0x30271f, roughness: 0.72, metalness: 0.08 }),
      );
      group.add(frameMesh);

      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(1.28, 1.72),
        new THREE.MeshStandardMaterial({ map: texture, roughness: 0.82, metalness: 0.02 }),
      );
      art.position.set(frame.side * -0.13, 0, 0);
      // A PlaneGeometry faces +Z by default. On the right wall it must face
      // toward -X (and the inverse on the left wall), otherwise visitors only
      // see the wall behind the painting.
      art.rotation.y = -frame.side * Math.PI / 2;
      group.add(art);

      const lamp = new THREE.PointLight(0xffddb0, 12, 5.5, 2);
      lamp.position.set(frame.side * -0.35, 1.15, 0.2);
      group.add(lamp);

      this.scene.add(group);
      this.frameMeshes.push({ group, art, texture, index: frame.index });
    }
  }

  syncCameraRotation(instant = false) {
    this.tempMatrix.lookAt(this.smoothCameraPos, this.targetLookAt, this.tempUp);
    this.tempTargetQuat.setFromRotationMatrix(this.tempMatrix);
    if (instant) {
      this.smoothQuaternion.copy(this.tempTargetQuat);
    }
    this.camera.quaternion.copy(this.smoothQuaternion);
  }

  buildDoors() {
    this.doors = new THREE.Group();
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0xd9d0c1, roughness: 0.88, metalness: 0.02 });
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT, 0.18), doorMaterial);
    leftDoor.position.set(-CORRIDOR_WIDTH / 4, CORRIDOR_HEIGHT / 2, 2.2);
    const rightDoor = leftDoor.clone();
    rightDoor.position.x = CORRIDOR_WIDTH / 4;
    this.doors.add(leftDoor, rightDoor);
    this.scene.add(this.doors);
    this.doorMeshes = [leftDoor, rightDoor];
  }

  buildLights() {
    this.ambient = new THREE.AmbientLight(0xfff4e8, 0.34);
    this.scene.add(this.ambient);

    this.hemi = new THREE.HemisphereLight(0xfff0dd, 0x1a1714, 0.42);
    this.scene.add(this.hemi);

    this.pointerLight = new THREE.PointLight(0xffd6a8, 18, 24, 1.6);
    this.pointerLight.position.set(0, 2.8, 2);
    this.scene.add(this.pointerLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 0.55);
    this.keyLight.position.set(2.5, 5.5, 4);
    this.scene.add(this.keyLight);
  }

  bindEvents() {
    this.onPointerMove = (event) => {
      const rect = this.root.getBoundingClientRect();
      this.pointer.x = (event.clientX - rect.left) / rect.width;
      this.pointer.y = (event.clientY - rect.top) / rect.height;
    };
    this.onKeyDown = (event) => {
      const keyMap = {
        ArrowUp: "forward",
        w: "forward",
        z: "forward",
        ArrowDown: "back",
        s: "back",
        ArrowLeft: "left",
        a: "left",
        q: "left",
        ArrowRight: "right",
        d: "right",
      };
      const direction = keyMap[event.key];
      if (!direction) return;
      event.preventDefault();
      this.move(direction);
    };
    this.onScroll = () => this.updateScrollProgress();
    this.onResize = () => this.resize();

    this.root.addEventListener("pointermove", this.onPointerMove, { passive: true });
    this.root.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onResize);

    this.scope?.querySelectorAll("[data-fsp-museum-move]").forEach((button) => {
      button.addEventListener("click", () => this.move(button.dataset.fspMuseumMove));
    });
    this.scope?.querySelector("[data-fsp-museum-reset]")?.addEventListener("click", () => {
      this.state.manualX = 0;
      this.state.manualZ = 0;
      this.applyCamera();
      this.root.focus();
    });
    this.scope?.querySelector("[data-fsp-museum-upload]")?.addEventListener("change", (event) => {
      this.applyFiles(event.target.files);
    });

    this.root.addEventListener("click", () => this.root.focus());
    this.updateScrollProgress();
  }

  move(direction) {
    if (direction === "forward") this.state.manualZ = Math.min(2.8, this.state.manualZ + 0.75);
    if (direction === "back") this.state.manualZ = Math.max(-2.8, this.state.manualZ - 0.75);
    if (direction === "left") this.state.manualX = Math.max(-0.5, this.state.manualX - 0.25);
    if (direction === "right") this.state.manualX = Math.min(0.5, this.state.manualX + 0.25);
    this.applyCamera();
  }

  updateScrollProgress() {
    if (!this.scrollStage) return;
    const rect = this.scrollStage.getBoundingClientRect();
    const travel = Math.max(1, rect.height - window.innerHeight);
    this.state.progress = Math.min(Math.max((76 - rect.top) / travel, 0), 1);
    this.applyCamera();
  }

  setProgress(progress, { instant = false } = {}) {
    this.state.progress = Math.min(Math.max(progress, 0), 1);
    this.applyCamera();
    if (instant) {
      this.smoothCameraPos.copy(this.targetCameraPos);
      this.smoothDoorOffset = this.targetDoorOffset;
      this.updateDoorPositions(this.smoothDoorOffset);
      this.camera.position.copy(this.targetCameraPos);
      this.syncCameraRotation(true);
      this.renderer.render(this.scene, this.camera);
    }
  }

  updateDoorPositions(offset) {
    const travel = DOOR_TRAVEL * offset;
    this.doorMeshes[0].position.x = -CORRIDOR_WIDTH / 4 - travel;
    this.doorMeshes[1].position.x = CORRIDOR_WIDTH / 4 + travel;
  }

  applyCamera() {
    const route = evaluateRoute(this.state.progress, this.frames);
    const manualX = this.state.manualX * (1 - route.face * 0.75);
    const z = route.cameraZ + this.state.manualZ;

    this.targetCameraPos.set(route.camera.x + manualX, CAMERA_HEIGHT, z);
    this.targetLookAt.set(route.lookAt.x + manualX * 0.15, route.lookAt.y, route.lookAt.z);
    this.activeIndex = route.index;
    this.paintingFace = route.face;

    const doorProgress = Math.min(Math.max((this.state.progress - 0.01) / 0.2, 0), 1);
    this.targetDoorOffset = smoothstep(doorProgress);

    if (this.indexLabel) this.indexLabel.textContent = String(route.index + 1).padStart(2, "0");
    if (this.titleLabel) this.titleLabel.textContent = TITLES[route.index];
    if (this.positionLabel) {
      this.positionLabel.textContent = `Position ${String(Math.round(Math.abs(z) * 3.6)).padStart(2, "0")} m`;
    }
  }

  applyFiles(fileList) {
    const files = [...fileList].filter((file) => file.type.startsWith("image/"));
    files.slice(0, this.frameMeshes.length).forEach((file, index) => {
      const entry = this.frameMeshes[index];
      if (!entry) return;
      const url = URL.createObjectURL(file);
      this.loadedTextures.push(url);
      const loader = new THREE.TextureLoader();
      loader.load(url, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        entry.art.material.map?.dispose();
        entry.art.material.map = texture;
        entry.art.material.needsUpdate = true;
      });
    });
  }

  resize() {
    const width = this.root.clientWidth;
    const height = this.root.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  updatePlayback() {
    if (this.isIntersecting && !document.hidden) this.startAnimation();
    else this.stopAnimation();
  }

  startAnimation() {
    if (this.animationId) return;
    this.lastFrameTime = performance.now();
    this.animate();
  }

  stopAnimation() {
    if (!this.animationId) return;
    window.cancelAnimationFrame(this.animationId);
    this.animationId = 0;
  }

  animate() {
    this.animationId = window.requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const delta = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;
    const panBlend = blendToward(PAN_DAMPING, delta);
    const rotBlend = blendToward(ROTATION_DAMPING, delta);
    const doorBlend = blendToward(DOOR_DAMPING, delta);

    this.smoothCameraPos.x += (this.targetCameraPos.x - this.smoothCameraPos.x) * panBlend;
    this.smoothCameraPos.y = this.targetCameraPos.y;
    this.smoothCameraPos.z = this.targetCameraPos.z;
    this.camera.position.copy(this.smoothCameraPos);

    this.smoothDoorOffset += (this.targetDoorOffset - this.smoothDoorOffset) * doorBlend;
    this.updateDoorPositions(this.smoothDoorOffset);

    this.tempMatrix.lookAt(this.smoothCameraPos, this.targetLookAt, this.tempUp);
    this.tempTargetQuat.setFromRotationMatrix(this.tempMatrix);
    this.smoothQuaternion.slerp(this.tempTargetQuat, rotBlend);
    this.camera.quaternion.copy(this.smoothQuaternion);

    const px = (this.pointer.x - 0.5) * CORRIDOR_WIDTH * 0.9;
    const py = 2.2 + (0.5 - this.pointer.y) * 1.2;
    const pz = this.camera.position.z - 1.8;
    this.pointerTarget.set(px, py, pz);
    this.pointerLight.position.lerp(this.pointerTarget, blendToward(5.5, delta));

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stopAnimation();
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.root.removeEventListener("pointermove", this.onPointerMove);
    this.root.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onResize);
    this.loadedTextures.forEach((url) => URL.revokeObjectURL(url));
    this.scene.traverse((object) => {
      if (object.isMesh) {
        object.geometry?.dispose();
        disposeMaterial(object.material);
      }
      if (object.isLight) object.dispose?.();
    });
    this.renderer.dispose();
  }
}

function initMuseumWebGL() {
  if (!canUseWebGL()) return;
  for (const root of document.querySelectorAll('[data-fsp-museum][data-fsp-museum-mode="webgl"]')) {
    try {
      new MuseumWebGL(root).start();
    } catch (error) {
      root.classList.remove("is-webgl");
      root.dataset.fspMuseumMode = "fallback";
      console.warn("FlowStudioPro: retour au musée CSS, WebGL indisponible.", error);
    }
  }
}

function bootMuseumWebGL() {
  initMuseumWebGL();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootMuseumWebGL);
} else {
  bootMuseumWebGL();
}
