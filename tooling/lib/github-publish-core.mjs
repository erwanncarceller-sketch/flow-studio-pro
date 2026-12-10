import { realpath, stat } from "node:fs/promises";
import path from "node:path";
import { runCommand } from "./run-command.mjs";

function run(command, args, cwd, { allowFailure = false, inherit = false } = {}) {
  const result = runCommand(command, args, { cwd, inherit });

  if (!allowFailure && result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} a échoué.`);
  }

  return result;
}

export function validateRepositoryName(repository) {
  if (!repository || repository.length > 140) throw new Error("Le nom du dépôt GitHub est requis et doit rester court.");
  if (!/^(?:[A-Za-z0-9-]+\/)?[A-Za-z0-9][A-Za-z0-9._-]*$/.test(repository)) {
    throw new Error("Nom de dépôt GitHub invalide.");
  }
  if (repository.includes("..") || repository.endsWith(".git")) throw new Error("Nom de dépôt GitHub non sûr.");
  return repository;
}

export function buildCreateArgs({ repository, projectPath }) {
  validateRepositoryName(repository);
  return ["repo", "create", repository, "--private", "--source", path.resolve(projectPath), "--remote", "origin", "--push"];
}

export function findForbiddenTrackedFiles(files) {
  const findings = [];

  for (const file of files) {
    const normalized = file.replaceAll("\\", "/");
    const basename = path.posix.basename(normalized);
    let reason;

    if (basename !== ".env.example" && (basename === ".env" || basename.startsWith(".env."))) reason = "environment-file";
    else if (normalized === "private" || normalized.startsWith("private/") || normalized.includes("/private/")) reason = "private-path";
    else if (normalized === "docs/private" || normalized.startsWith("docs/private/") || normalized.includes("/docs/private/")) reason = "private-docs";
    else if (/\.private(?:\.|$)/i.test(basename)) reason = "private-file";
    else if (/^(?:id_rsa|id_ed25519|id_ecdsa)$/i.test(basename) || /\.(?:pem|key|p12|pfx)$/i.test(basename)) reason = "key-file";
    else if (normalized === ".claude/settings.local.json" || normalized.startsWith(".codex/")) reason = "local-tool-state";

    if (reason) findings.push({ file: normalized, reason });
  }

  return findings;
}

export async function inspectRepository(projectPath) {
  const requestedProject = path.resolve(projectPath);
  const metadata = await stat(requestedProject).catch(() => null);
  if (!metadata?.isDirectory()) throw new Error(`Projet introuvable : ${requestedProject}`);
  const resolvedProject = await realpath(requestedProject);

  const rootResult = run("git", ["rev-parse", "--show-toplevel"], resolvedProject, { allowFailure: true });
  if (rootResult.status !== 0) throw new Error("Le projet n’est pas un dépôt Git.");

  const gitRoot = await realpath(rootResult.stdout.trim());
  if (gitRoot !== resolvedProject) throw new Error("Utiliser la racine exacte du dépôt Git comme projet.");

  const trackedOutput = run("git", ["ls-files", "-z"], gitRoot).stdout;
  const trackedFiles = trackedOutput.split("\0").filter(Boolean);
  const statusOutput = run("git", ["status", "--porcelain=v1", "-z"], gitRoot).stdout;
  const dirtyCount = statusOutput.split("\0").filter(Boolean).length;
  const head = run("git", ["rev-parse", "--verify", "HEAD"], gitRoot, { allowFailure: true });
  const origin = run("git", ["remote", "get-url", "origin"], gitRoot, { allowFailure: true });
  const branch = run("git", ["branch", "--show-current"], gitRoot, { allowFailure: true });

  return {
    branch: branch.status === 0 ? branch.stdout.trim() : "",
    dirtyCount,
    forbidden: findForbiddenTrackedFiles(trackedFiles),
    gitRoot,
    hasCommit: head.status === 0,
    origin: origin.status === 0 ? origin.stdout.trim() : null,
    trackedCount: trackedFiles.length
  };
}

export function publishBlockers(report) {
  const blockers = [];
  if (report.forbidden.length > 0) blockers.push(`${report.forbidden.length} fichier(s) interdit(s) suivi(s)`);
  if (!report.hasCommit) blockers.push("aucun commit présent");
  if (report.dirtyCount > 0) blockers.push(`${report.dirtyCount} changement(s) non commités`);
  if (report.origin) blockers.push("un remote origin existe déjà");
  return blockers;
}

export function runGitHubPublish({ projectPath, repository }) {
  const auth = run("gh", ["auth", "status", "--hostname", "github.com"], projectPath, { allowFailure: true });
  if (!auth.found) throw new Error("GitHub CLI (gh) est introuvable. L’installer depuis https://cli.github.com puis exécuter gh auth login.");
  if (auth.status !== 0) throw new Error("GitHub CLI n’est pas connecté. Exécuter gh auth login puis réessayer.");

  const result = run("gh", buildCreateArgs({ repository, projectPath }), projectPath, { allowFailure: true, inherit: true });
  if (result.status !== 0) throw new Error("La création du dépôt GitHub a échoué. Aucun contournement automatique n’est tenté.");
}
