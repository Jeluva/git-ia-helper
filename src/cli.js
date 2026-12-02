#!/usr/bin/env node
import { chat } from "./openai.js";
import * as git from "./git.js";
import { prompts } from "./prompts.js";
import { parseArgs } from "./args.js";

const AYUDA = `gia - ayudante de git con la API de OpenAI

Uso: gia <comando> [opciones]

Comandos:
  commit [--yes]        Genera un mensaje de commit desde el diff (staged, o working tree).
                        Con --yes hace el commit directamente.
  changelog [rango]     Changelog desde los commits del rango (por defecto: último tag..HEAD,
                        o todo el historial si no hay tags).
  review                Revisión del diff actual (bugs, riesgos, mejoras).
  pr [base]             Descripción de PR comparando <base>...HEAD (por defecto: main).

Opciones: --model <modelo>   (o GIA_MODEL; por defecto gpt-4o-mini)
Entorno:  OPENAI_API_KEY (obligatoria), OPENAI_BASE_URL (opcional)
`;

function defaultRange() {
  try {
    const tag = git.lastTag();
    return `${tag}..HEAD`;
  } catch {
    return "HEAD";
  }
}

async function main() {
  const { flags, pos } = parseArgs(process.argv.slice(2));
  const [cmd, arg] = pos;
  if (!cmd || flags.help || cmd === "help") return console.log(AYUDA);
  const model = flags.model;

  switch (cmd) {
    case "commit": {
      const msg = await chat({ system: prompts.commit, user: git.currentDiff(), model });
      console.log(msg);
      if (flags.yes) console.log(git.commit(msg));
      break;
    }
    case "changelog":
      console.log(await chat({ system: prompts.changelog, user: git.log(arg || defaultRange()), model }));
      break;
    case "review":
      console.log(await chat({ system: prompts.review, user: git.currentDiff(), model }));
      break;
    case "pr":
      console.log(await chat({ system: prompts.pr, user: git.branchDiff(arg || "main"), model }));
      break;
    default:
      console.error(`Comando desconocido: ${cmd}\n`);
      console.error(AYUDA);
      process.exitCode = 2;
  }
}

main().catch((e) => {
  console.error("Error:", e.message);
  process.exit(1);
});
