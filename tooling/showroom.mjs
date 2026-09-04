#!/usr/bin/env node

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { factoryRoot } from "./lib/factory-core.mjs";

const args = process.argv.slice(2);
const portIndex = args.indexOf("--port");
const port = portIndex === -1 ? 4111 : Number(args[portIndex + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Port invalide.");

const allowedRoots = ["showroom", "patterns", "catalog"];
const vendorFiles = new Map([
  ["/vendor/three.module.js", "node_modules/three/build/three.module.js"],
  ["/vendor/three.core.js", "node_modules/three/build/three.core.js"],
]);
const mime = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
]);

function resolveRequest(url) {
  const pathname = decodeURIComponent(new URL(url, "http://localhost").pathname);
  const vendorTarget = vendorFiles.get(pathname);
  if (vendorTarget) {
    const normalized = path.normalize(vendorTarget);
    if (normalized.includes("..")) return null;
    return path.join(factoryRoot, normalized);
  }
  const rootAsset = pathname === "/app.js" || pathname === "/showroom.css";
  const relative = pathname === "/"
    ? "showroom/index.html"
    : rootAsset
      ? `showroom/${pathname.slice(1)}`
      : pathname.replace(/^\/+/, "");
  const normalized = path.normalize(relative);
  const root = normalized.split(path.sep)[0];
  if (!allowedRoots.includes(root) || normalized.includes("..")) return null;
  return path.join(factoryRoot, normalized);
}

const server = createServer(async (request, response) => {
  const target = resolveRequest(request.url ?? "/");
  if (!target) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  try {
    const info = await stat(target);
    if (!info.isFile()) throw new Error("Not a file");
    const body = await readFile(target);
    response.writeHead(200, {
      "Content-Type": mime.get(path.extname(target)) ?? "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    }).end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`FlowStudioPro Showroom : http://127.0.0.1:${port}`);
  console.log("Arrêter avec Ctrl+C.");
});
