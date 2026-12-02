import { execFileSync } from "node:child_process";

const MAX_CHARS = 24000; // tope para no mandar diffs gigantes

function git(args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    throw new Error(`git ${args.join(" ")} falló: ${(e.stderr || e.message).toString().trim()}`);
  }
}

export function truncate(text, max = MAX_CHARS) {
  if (text.length <= max) return text;
  return text.slice(0, max) + `\n... [recortado: ${text.length - max} caracteres más]`;
}

// Diff de lo staged; si no hay nada staged, usa el diff del working tree.
export function currentDiff() {
  let d = git(["diff", "--staged"]);
  if (!d.trim()) d = git(["diff"]);
  if (!d.trim()) throw new Error("No hay cambios (ni staged ni en el working tree).");
  return truncate(d);
}

export function log(range) {
  const out = git(["log", range, "--pretty=format:%h %s"]);
  if (!out.trim()) throw new Error(`No hay commits en el rango ${range}.`);
  return truncate(out);
}

export function branchDiff(base) {
  const d = git(["diff", `${base}...HEAD`]);
  if (!d.trim()) throw new Error(`No hay diferencias entre ${base} y HEAD.`);
  return truncate(d);
}

export function commit(message) {
  return git(["commit", "-m", message]);
}

export function lastTag() {
  return git(["describe", "--tags", "--abbrev=0"]).trim();
}
