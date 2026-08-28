import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createProject, validateSlug } from "../lib/factory-core.mjs";

test("valide les slugs sûrs", () => {
  assert.doesNotThrow(() => validateSlug("cabinet-martin"));
  assert.throws(() => validateSlug("Cabinet Martin"));
  assert.throws(() => validateSlug("../ailleurs"));
});

test("génère un projet marketing autonome", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "atelier-test");

  try {
    const result = await createProject({
      slug: "atelier-test",
      name: "Atelier Test",
      preset: "marketing",
      target: destination
    });

    assert.equal(result.destination, destination);
    const packageJson = JSON.parse(await readFile(path.join(destination, "package.json"), "utf8"));
    assert.equal(packageJson.name, "atelier-test");

    const gitHead = await readFile(path.join(destination, ".git/HEAD"), "utf8");
    assert.match(gitHead, /refs\/heads\/main/);

    const page = await readFile(path.join(destination, "app/page.tsx"), "utf8");
    assert.match(page, /Atelier Test/);
    assert.doesNotMatch(page, /__PROJECT_/);

    await assert.rejects(
      createProject({ slug: "atelier-test", preset: "minimal", target: destination }),
      /existe déjà/
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("génère le preset portfolio", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "studio-nord");

  try {
    await createProject({ slug: "studio-nord", name: "Studio Nord", preset: "portfolio", target: destination });
    const page = await readFile(path.join(destination, "app/page.tsx"), "utf8");
    assert.match(page, /Projets sélectionnés/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});
