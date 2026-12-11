import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("chaque article du registre a son fichier MDX, et la config charge MDX", async () => {
  const registry = await readFile("content/posts.ts", "utf8");
  const slugs = [...registry.matchAll(/slug: "([a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.ok(slugs.length >= 1);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) await access(`content/posts/${slug}.mdx`);
  assert.match(await readFile("next.config.ts", "utf8"), /createMDX/);
  await access("mdx-components.tsx");
});

test("le sitemap et le flux RSS lisent le registre des articles", async () => {
  assert.match(await readFile("app/sitemap.ts", "utf8"), /POSTS/);
  assert.match(await readFile("app/feed.xml/route.ts", "utf8"), /POSTS/);
});