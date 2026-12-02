import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "../src/args.js";
import { truncate } from "../src/git.js";

const CLI = resolve("src/cli.js");

test("parseArgs separa flags y posicionales", () => {
  const { flags, pos } = parseArgs(["commit", "--yes", "--model", "x"]);
  assert.deepEqual(pos, ["commit"]);
  assert.equal(flags.yes, true);
  assert.equal(flags.model, "x");
});

test("truncate recorta textos largos", () => {
  assert.match(truncate("a".repeat(50), 10), /recortado: 40/);
  assert.equal(truncate("abc", 10), "abc");
});

test("commit --yes con API simulada", async () => {
  let recibido;
  const srv = http.createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => {
      recibido = JSON.parse(b);
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ choices: [{ message: { content: "feat: agrega hola" } }] }));
    });
  }).listen(0);
  await new Promise((r) => srv.on("listening", r));
  const dir = mkdtempSync(join(tmpdir(), "gia-"));
  const run = (c, a) => execFileSync(c, a, { cwd: dir, encoding: "utf8" });
  run("git", ["init", "-q"]);
  run("git", ["config", "user.email", "t@t"]);
  run("git", ["config", "user.name", "t"]);
  writeFileSync(join(dir, "a.txt"), "hola\n");
  run("git", ["add", "."]);
  const out = await new Promise((ok, ko) => {
    const p = spawn("node", [CLI, "commit", "--yes"], {
      cwd: dir,
      env: { ...process.env, OPENAI_API_KEY: "k", OPENAI_BASE_URL: `http://127.0.0.1:${srv.address().port}` },
    });
    let o = "";
    p.stdout.on("data", (d) => (o += d));
    p.on("close", (code) => (code === 0 ? ok(o) : ko(new Error("exit " + code))));
  });
  srv.close();
  assert.match(out, /feat: agrega hola/);
  assert.match(recibido.messages[1].content, /hola/);
  assert.equal(run("git", ["log", "-1", "--pretty=%s"]).trim(), "feat: agrega hola");
});
