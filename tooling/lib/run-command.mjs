import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";

function isFile(candidate) {
  try {
    return statSync(candidate).isFile();
  } catch {
    return false;
  }
}

// Résout une commande dans le PATH. Sous Windows, essaie les extensions de PATHEXT
// (pnpm.cmd, corepack.cmd, gh.exe…), ce que spawnSync ne fait pas pour les scripts .cmd.
export function resolveCommand(command, { env = process.env, platform = process.platform } = {}) {
  const pathApi = platform === "win32" ? path.win32 : path.posix;
  const extensions = platform === "win32"
    ? (env.PATHEXT ?? env.Pathext ?? ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean)
    : [""];
  const withExtension = (base) => (platform === "win32" && pathApi.extname(base) === ""
    ? extensions.flatMap((extension) => [base + extension.toLowerCase(), base + extension.toUpperCase()])
    : [base]);

  if (command.includes("/") || command.includes("\\")) {
    return withExtension(command).find(isFile) ?? null;
  }

  const pathValue = env.PATH ?? env.Path ?? env.path ?? "";
  for (const directory of pathValue.split(pathApi.delimiter).filter(Boolean)) {
    const match = withExtension(pathApi.join(directory, command)).find(isFile);
    if (match) return match;
  }
  return null;
}

function quoteForCmd(value) {
  if (/["%^&|<>\r\n]/.test(value)) throw new Error(`Argument refusé pour un script Windows : ${value}`);
  return /[\s]/.test(value) ? `"${value}"` : value;
}

// Lance une commande de manière portable. Retourne le résultat de spawnSync,
// avec `found: false` si la commande est absente du PATH.
export function runCommand(command, args = [], { cwd, env = process.env, inherit = false, platform = process.platform } = {}) {
  const resolved = resolveCommand(command, { env, platform });
  if (!resolved) {
    return { found: false, status: null, stdout: "", stderr: "", error: new Error(`Commande introuvable : ${command}`) };
  }

  const options = { cwd, env, encoding: "utf8", stdio: inherit ? "inherit" : "pipe", windowsHide: true };
  const isWindowsScript = platform === "win32" && /\.(?:cmd|bat)$/i.test(resolved);
  const result = isWindowsScript
    ? spawnSync([quoteForCmd(resolved), ...args.map(quoteForCmd)].join(" "), { ...options, shell: true })
    : spawnSync(resolved, args, options);

  return { found: true, ...result, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

export function commandVersion(command, args = ["--version"], options = {}) {
  const result = runCommand(command, args, options);
  return result.status === 0 ? result.stdout.trim().split(/\r?\n/)[0] : null;
}
