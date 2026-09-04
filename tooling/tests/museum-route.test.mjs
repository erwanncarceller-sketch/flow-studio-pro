import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FRAME_COUNT,
  buildRouteZones,
  computeFrameLayout,
  evaluateRoute,
  facingError,
  horizontalYaw,
  paintingCenterProgress,
} from "../../patterns/museum-route.js";

const frames = computeFrameLayout();

describe("museum route zigzag", () => {
  it("place 5 tableaux décalés en alternance", () => {
    assert.equal(frames.length, FRAME_COUNT);
    assert.equal(frames[0].side, 1);
    assert.equal(frames[1].side, -1);
    assert.ok(frames[0].z > frames[1].z);
    assert.ok(frames[1].z > frames[2].z);
    assert.notEqual(frames[0].z, frames[1].z);
  });

  it("verrouille chaque tableau au centre de sa plage scroll", () => {
    const zones = buildRouteZones().filter((zone) => zone.type === "painting");
    assert.equal(zones.length, FRAME_COUNT);

    for (const zone of zones) {
      const center = (zone.start + zone.end) / 2;
      const route = evaluateRoute(center, frames);
      assert.equal(route.index, zone.index);
      assert.ok(route.face > 0.95);
      assert.equal(route.cameraZ, frames[zone.index].z);
      assert.ok(facingError(route, frames) < 0.02);
    }
  });

  it("passe par le couloir entre deux orientations opposées", () => {
    const first = evaluateRoute(paintingCenterProgress(0), frames);
    const travel = buildRouteZones().find((zone) => zone.type === "travel" && zone.fromIndex === 0);
    const corridor = evaluateRoute((travel.start + travel.end) / 2, frames);
    const second = evaluateRoute(paintingCenterProgress(1), frames);
    const forwardYaw = Math.PI;

    assert.ok(Math.abs(horizontalYaw(first)) > 1);
    assert.ok(Math.abs(horizontalYaw(second)) > 1);
    assert.notEqual(Math.sign(horizontalYaw(first)), Math.sign(horizontalYaw(second)));
    assert.ok(Math.abs(horizontalYaw(corridor) - forwardYaw) < 0.2);
    assert.ok(Math.abs(horizontalYaw(first) - horizontalYaw(corridor)) > 1);
    assert.ok(Math.abs(horizontalYaw(second) - horizontalYaw(corridor)) > 1);
  });

  it("regarde le couloir entre deux œuvres", () => {
    const travel = buildRouteZones().find((zone) => zone.type === "travel");
    const route = evaluateRoute((travel.start + travel.end) / 2, frames);
    assert.equal(route.face, 0);
    assert.ok(Math.abs(route.camera.x) < 0.8);
    assert.ok(Math.abs(route.lookAt.x) < 0.05);
  });
});
