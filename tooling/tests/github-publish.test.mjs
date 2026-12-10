import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildCreateArgs, guardBlockers, inspectRepository, publishBlockers, validateRepositoryName } from "../lib/github-publish-core.mjs";
import { scanText } from "../lib/secret-rules.mjs";

const toolingRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

async function makeRepository() {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-github-"));
  git(["init", "-b", "main"], directory);
  git(["config", "user.name", "FlowStudioPro Test"], directory);
  git(["config", "user.email", "test@example.com"], directory);
  await writeFile(path.join(directory, "README.md"), "# Test\n", "utf8");
  git(["add", "README.md"], directory);
  git(["commit", "-m", "test: initial"], directory);
  return directory;
}

test("construit uniquement une création GitHub privée", () => {
  const args = buildCreateArgs({ repository: "atelier-test", projectPath: "/tmp/atelier-test" });
  assert.ok(args.includes("--private"));
  assert.ok(!args.includes("--public"));
  assert.throws(() => validateRepositoryName("../mauvais"));
  assert.throws(() => validateRepositoryName("client.git"));
});

test("valide un dépôt propre et commité", async () => {
  const directory = await makeRepository();
  try {
    const report = await inspectRepository(directory);
    assert.equal(report.branch, "main");
    assert.equal(report.dirtyCount, 0);
    assert.equal(report.hasCommit, true);
    assert.equal(report.origin, null);
    assert.deepEqual(report.forbidden, []);
    assert.deepEqual(publishBlockers(report), []);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("refuse un fichier d’environnement suivi", async () => {
  const directory = await makeRepository();
  try {
    await writeFile(path.join(directory, ".env.production"), "SECRET_KEY=replace_me\n", "utf8");
    git(["add", "-f", ".env.production"], directory);
    const report = await inspectRepository(directory);
    assert.equal(report.forbidden.length, 1);
    assert.equal(report.forbidden[0].reason, "environment-file");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("bloque les changements non commités", async () => {
  const directory = await makeRepository();
  try {
    await writeFile(path.join(directory, "README.md"), "# Modifié\n", "utf8");
    const report = await inspectRepository(directory);
    assert.ok(report.dirtyCount > 0);
    assert.ok(publishBlockers(report).some((blocker) => blocker.includes("non commités")));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

// Valeurs factices assemblées à l’exécution pour ne pas déclencher le scan du dépôt lui-même.
const fake = {
  aws: ["AKIA", "ABCDEFGHIJKLMNOP"].join(""),
  github: ["ghp", "_", "a".repeat(36)].join(""),
  slack: ["xoxb", "-", "1234567890", "-abcdefghij"].join(""),
  google: ["AIza", "B".repeat(35)].join(""),
  jwt: ["eyJ", "hbGciOiJIUzI1NiJ9", ".", "eyJ", "zdWIiOiIxMjM0NTY3ODkwIn0", ".", "c2lnbmF0dXJlLXZhbHVl"].join(""),
  property: [`"api`, `Key": "`, "q8Zr4LmN2vXy7Tk1", `"`].join(""),
  url: ["https://", "deploy", ":", "S3cr3tPassw0rd", "@db.example.test/app"].join("")
};

test("les règles partagées détectent chaque famille de secret", () => {
  const expectations = [
    [fake.aws, "aws-access-key"],
    [fake.github, "github-token"],
    [fake.slack, "slack-token"],
    [fake.google, "google-api-key"],
    [fake.jwt, "jwt"],
    [`const config = { ${fake.property} };`, "generic-secret-property"],
    [`DATABASE_URL=${fake.url}`, "url-credentials"]
  ];
  for (const [line, rule] of expectations) {
    assert.ok(scanText(line).some((finding) => finding.rule === rule), `${rule} non détecté`);
  }
  assert.deepEqual(scanText('const apiKey = "replace_me";\nAPI_KEY=replace_me\npostgres://user:password@localhost/db'), []);
});

test("guard bloque un secret suivi dans un fichier .ts sans afficher la valeur", async () => {
  const directory = await makeRepository();
  try {
    await writeFile(path.join(directory, "config.ts"), `export const token = "${fake.github}";\n`, "utf8");
    git(["add", "config.ts"], directory);
    git(["commit", "-m", "test: secret"], directory);
    const report = await inspectRepository(directory);
    assert.equal(report.secrets.length, 1);
    assert.equal(report.secrets[0].file, "config.ts");
    assert.ok(!JSON.stringify(report.secrets).includes(fake.github));
    assert.ok(guardBlockers(report).some((blocker) => blocker.includes("secret")));

    const cli = spawnSync(process.execPath, [path.join(toolingRoot, "github-publish.mjs"), "guard", "--project", directory], { encoding: "utf8" });
    assert.notEqual(cli.status, 0);
    assert.ok(!`${cli.stdout}${cli.stderr}`.includes(fake.github));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("un marqueur « À compléter » bloque seulement le mode public", async () => {
  const directory = await makeRepository();
  try {
    await mkdir(path.join(directory, "content"));
    await writeFile(path.join(directory, "content/site.ts"), 'export const SITE = { name: "À compléter" };\n', "utf8");
    git(["add", "content/site.ts"], directory);
    git(["commit", "-m", "test: placeholder"], directory);
    const privateReport = await inspectRepository(directory);
    assert.deepEqual(guardBlockers(privateReport), []);
    const publicReport = await inspectRepository(directory, { mode: "public" });
    assert.equal(publicReport.placeholders.length, 1);
    assert.ok(guardBlockers(publicReport).some((blocker) => blocker.includes("provisoire")));
    await assert.rejects(() => inspectRepository(directory, { mode: "ouvert" }));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
