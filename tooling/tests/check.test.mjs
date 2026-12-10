import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runSteps } from "../lib/check-runner.mjs";

test("le contrôle global continue après un échec et résume toutes les erreurs", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "flow-check-"));
  try {
    await writeFile(path.join(directory, "ok.mjs"), "process.exitCode = 0;\n", "utf8");
    await writeFile(path.join(directory, "echec-a.mjs"), "process.exitCode = 1;\n", "utf8");
    await writeFile(path.join(directory, "echec-b.mjs"), "process.exitCode = 2;\n", "utf8");
    const lines = [];
    const failures = runSteps([
      ["premier", [path.join(directory, "echec-a.mjs")]],
      ["deuxième", [path.join(directory, "ok.mjs")]],
      ["troisième", [path.join(directory, "echec-b.mjs")]]
    ], { cwd: directory, log: (line) => lines.push(line), error: (line) => lines.push(line) });

    assert.deepEqual(failures, ["premier", "troisième"]);
    assert.ok(lines.includes("ÉCHEC premier"));
    assert.ok(lines.includes("OK    deuxième"));
    assert.ok(lines.includes("ÉCHEC troisième"));
    assert.ok(lines.some((line) => line.includes("2 étape(s) en échec : premier, troisième")));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
