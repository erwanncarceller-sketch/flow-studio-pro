import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("le projet reste noindex par défaut", async () => {
  const environment = await readFile(".env.example", "utf8");
  assert.match(environment, /NEXT_PUBLIC_SITE_INDEXABLE=false/);
});

test("les métadonnées utilisent la configuration du site", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");
  assert.match(layout, /SITE\.description/);
  assert.match(layout, /indexable/);
});

test("aucun jeton de génération ne subsiste", async () => {
  const files = ["package.json", "README.md", "PROJECT.md", "content/site.ts", "app/page.tsx"];
  const unresolvedToken = /__[A-Z0-9_]+__/;
  for (const file of files) {
    const content = await readFile(file, "utf8");
    assert.doesNotMatch(content, unresolvedToken);
  }
});
