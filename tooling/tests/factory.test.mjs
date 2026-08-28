import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createProject, factoryRoot, validateSlug } from "../lib/factory-core.mjs";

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
    assert.equal(packageJson.scripts.preview, "next start");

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

test("génère le preset minimal", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "flow-factory-"));
  const destination = path.join(temporaryRoot, "site-minimal");

  try {
    await createProject({ slug: "site-minimal", name: "Site Minimal", preset: "minimal", target: destination });
    const page = await readFile(path.join(destination, "app/page.tsx"), "utf8");
    const siteContent = await readFile(path.join(destination, "content/site.ts"), "utf8");
    assert.match(page, /SITE\.name/);
    assert.match(siteContent, /Site Minimal/);
    assert.doesNotMatch(page, /__PROJECT_/);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("protège les briefs privés et expose le workflow aux agents", async () => {
  const skill = await readFile(path.join(factoryRoot, "skills/create-site-from-brief/SKILL.md"), "utf8");
  const githubSkill = await readFile(path.join(factoryRoot, "skills/publish-project-to-github/SKILL.md"), "utf8");
  const cursorCommand = await readFile(path.join(factoryRoot, ".cursor/commands/create-site-from-brief.md"), "utf8");
  const githubCursorCommand = await readFile(path.join(factoryRoot, ".cursor/commands/publish-to-github.md"), "utf8");
  const projectIgnore = await readFile(path.join(factoryRoot, "templates/base-next/.gitignore"), "utf8");

  assert.match(skill, /Transforme un brief client/);
  assert.doesNotMatch(skill, /\[TODO/);
  assert.doesNotMatch(githubSkill, /\[TODO/);
  assert.match(githubSkill, /dépôt GitHub \*\*privé\*\*/);
  assert.match(githubSkill, /gh api user --jq \.login/);
  assert.match(cursorCommand, /Ne déploie rien/);
  assert.match(githubCursorCommand, /Ne crée jamais de dépôt public/);
  assert.match(projectIgnore, /\*\.private\.md/);
  assert.match(projectIgnore, /docs\/private\//);
});
