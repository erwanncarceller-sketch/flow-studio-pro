export const FRAME_COUNT = 5;
export const VIEW_STAND_X = 1.85;
export const FIRST_SIDE = 1;

const START_Z = 5.2;
const END_Z = -28.5;
const CAMERA_HEIGHT = 1.62;
const FIRST_Z = -3.8;
const Z_STEP = 5.6;

export function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function easeInOut(value) {
  return smoothstep(smoothstep(value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function computeFrameLayout({
  corridorWidth = 9.2,
  frameCount = FRAME_COUNT,
  firstZ = FIRST_Z,
  zStep = Z_STEP,
  firstSide = FIRST_SIDE,
} = {}) {
  const frames = [];

  for (let index = 0; index < frameCount; index += 1) {
    const side = firstSide * (index % 2 === 0 ? 1 : -1);
    const z = firstZ - index * zStep;
    const wallX = side * (corridorWidth / 2 - 0.12);
    const artX = wallX + side * -0.13;
    frames.push({
      index,
      side,
      z,
      lookAt: { x: artX, y: 1.84, z },
      standX: side * -VIEW_STAND_X,
    });
  }

  return frames;
}

export function buildRouteZones(frameCount = FRAME_COUNT) {
  const introEnd = 0.05;
  const outroStart = 0.95;
  const travelSpan = 0.055;
  const paintSpan = (outroStart - introEnd - travelSpan * (frameCount - 1)) / frameCount;
  const zones = [{ type: "intro", start: 0, end: introEnd }];
  let cursor = introEnd;

  for (let index = 0; index < frameCount; index += 1) {
    if (index > 0) {
      zones.push({
        type: "travel",
        start: cursor,
        end: cursor + travelSpan,
        fromIndex: index - 1,
        toIndex: index,
      });
      cursor += travelSpan;
    }
    zones.push({
      type: "painting",
      start: cursor,
      end: cursor + paintSpan,
      index,
    });
    cursor += paintSpan;
  }

  zones.push({ type: "outro", start: outroStart, end: 1 });
  return zones;
}

function corridorLook(cameraZ) {
  return { x: 0, y: CAMERA_HEIGHT - 0.02, z: cameraZ - 9 };
}

function paintingPose(frame, face) {
  const t = smoothstep(face);
  const corridor = corridorLook(frame.z);
  return {
    camera: {
      x: frame.standX * t,
      y: CAMERA_HEIGHT,
      z: frame.z,
    },
    lookAt: {
      x: lerp(corridor.x, frame.lookAt.x, t),
      y: lerp(corridor.y, frame.lookAt.y, t),
      z: lerp(corridor.z, frame.lookAt.z, t),
    },
  };
}

export function evaluateRoute(progress, frames) {
  const p = clamp(progress);
  const zones = buildRouteZones(frames.length);

  for (const zone of zones) {
    if (p < zone.start || p >= zone.end) continue;

    const local = (p - zone.start) / (zone.end - zone.start);

    if (zone.type === "intro") {
      const cameraZ = lerp(START_Z, frames[0].z, easeInOut(local));
      return {
        index: 0,
        face: 0,
        cameraZ,
        camera: { x: 0, y: CAMERA_HEIGHT, z: cameraZ },
        lookAt: corridorLook(cameraZ),
      };
    }

    if (zone.type === "outro") {
      const cameraZ = lerp(frames[frames.length - 1].z, END_Z, easeInOut(local));
      return {
        index: frames.length - 1,
        face: 0,
        cameraZ,
        camera: { x: 0, y: CAMERA_HEIGHT, z: cameraZ },
        lookAt: corridorLook(cameraZ),
      };
    }

    if (zone.type === "travel") {
      const fromZ = frames[zone.fromIndex].z;
      const toZ = frames[zone.toIndex].z;
      const cameraZ = lerp(fromZ, toZ, easeInOut(local));
      return {
        index: zone.toIndex,
        face: 0,
        cameraZ,
        camera: { x: 0, y: CAMERA_HEIGHT, z: cameraZ },
        lookAt: corridorLook(cameraZ),
      };
    }

    const frame = frames[zone.index];
    let face = 0;
    if (local < 0.18) face = easeInOut(local / 0.18);
    else if (local > 0.82) face = 1 - easeInOut((local - 0.82) / 0.18);
    else face = 1;

    const pose = paintingPose(frame, face);
    return {
      index: zone.index,
      face,
      cameraZ: pose.camera.z,
      camera: pose.camera,
      lookAt: pose.lookAt,
    };
  }

  return {
    index: frames.length - 1,
    face: 0,
    cameraZ: END_Z,
    camera: { x: 0, y: CAMERA_HEIGHT, z: END_Z },
    lookAt: corridorLook(END_Z),
  };
}

export function facingError(route, frames) {
  if (route.face < 0.9) return 0;
  const stop = frames[route.index];
  const dx = stop.lookAt.x - route.camera.x;
  const dz = stop.lookAt.z - route.camera.z;
  const targetYaw = Math.atan2(dx, dz);
  const lookDx = route.lookAt.x - route.camera.x;
  const lookDz = route.lookAt.z - route.camera.z;
  const actualYaw = Math.atan2(lookDx, lookDz);
  return Math.abs(targetYaw - actualYaw);
}

export function segmentCenter(progressStart, progressEnd) {
  return (progressStart + progressEnd) / 2;
}

export function paintingCenterProgress(index, frameCount = FRAME_COUNT) {
  const zone = buildRouteZones(frameCount).find((entry) => entry.type === "painting" && entry.index === index);
  if (!zone) return 0;
  return segmentCenter(zone.start, zone.end);
}

export function horizontalYaw(route) {
  const dx = route.lookAt.x - route.camera.x;
  const dz = route.lookAt.z - route.camera.z;
  return Math.atan2(dx, dz);
}
