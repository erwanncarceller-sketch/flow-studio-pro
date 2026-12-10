import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { commandVersion, resolveCommand, runCommand } from "../lib/run-command.mjs";

const factoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("trouve et lance une commande présente dans le PATH", () => {
  const nodeDirectory = path.dirname(process.execPath);
  const env = { ...process.env, PATH: nodeDirectory, Path: nodeDirectory };
  assert.ok(resolveCommand("node", { env }));
  const result = runCommand("node", ["--version"], { env });
  assert.equal(result.found, true);
  assert.equal(result.status, 0);
  assert.equal(commandVersion("node", ["--version"], { env }), process.version);
});

test("signale une commande absente sans lever d’exception", () => {
  const result = runCommand("flow-commande-inexistante-42", ["--version"]);
  assert.equal(result.found, false);
  assert.equal(result.status, null);
  assert.equal(commandVersion("flow-commande-inexistante-42"), null);
});

test("résout un script .cmd sous Windows via PATHEXT", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-cmd-"));
  try {
    await writeFile(path.join(directory, "outil.cmd"), "@echo off\r\necho 1.0.0\r\n", "utf8");
    const env = { PATH: directory, PATHEXT: ".EXE;.CMD" };
    const resolved = resolveCommand("outil", { env, platform: "win32" });
    assert.ok(resolved && resolved.toLowerCase().endsWith("outil.cmd"));
    if (process.platform === "win32") {
      assert.equal(commandVersion("outil", ["--version"], { env: { ...process.env, PATH: directory, Path: directory } }), "1.0.0");
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("security-check refuse un chemin personnel sans l’afficher", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-path-"));
  try {
    const user = ["prenom", "nom"].join("");
    await writeFile(path.join(directory, "note.md"), `Racine : /${"Users"}/${user}/Desktop/usine\n`, "utf8");
    await writeFile(path.join(directory, "note-win.md"), `Racine : C:\\${"Users"}\\${user}\\Desktop\n`, "utf8");
    const result = spawnSync(process.execPath, [path.join(factoryRoot, "tooling/security-check.mjs"), directory], { encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /note\.md:1 \[personal-path\]/);
    assert.match(result.stderr, /note-win\.md:1 \[personal-path\]/);
    assert.ok(!result.stderr.includes(user));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
