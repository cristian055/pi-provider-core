#!/usr/bin/env bun
/**
 * build — compile the published surface to `dist/` (Route B: tsc emit).
 *
 * `tsc -p tsconfig.build.json` emits per-file `.js` + `.d.ts` mirroring `src/`
 * 1:1, rewriting relative `.ts` import specifiers to `.js` so plain Node 22+
 * resolves the package from `node_modules` with no loader. Emit runs through
 * `node_modules/.bin/tsc` (the pinned TypeScript devDependency) — never a
 * global compiler.
 *
 * The build is the last gate before publication: it fails loudly when the
 * emit dir has no entry, or when the emitted `package.json`-visible surface
 * (`main` + every `exports` target) does not resolve to a file on disk.
 */

import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const dist = join(root, "dist");
const tsc = join(root, "node_modules", ".bin", "tsc");

function fail(message: string): never {
  console.error(`build: ${message}`);
  process.exit(1);
}

if (!existsSync(tsc)) fail(`missing TypeScript compiler at ${tsc}`);

rmSync(dist, { recursive: true, force: true });

const proc = Bun.spawnSync([tsc, "-p", join(root, "tsconfig.build.json")], {
  cwd: root,
  stdout: "inherit",
  stderr: "inherit",
});
if (proc.exitCode !== 0) fail(`tsc exited ${proc.exitCode}`);

const pkg = (await Bun.file(join(root, "package.json")).json()) as {
  main?: string;
  exports?: Record<string, string | Record<string, string>>;
};

const targets = new Set<string>();
if (typeof pkg.main === "string") targets.add(pkg.main);
for (const value of Object.values(pkg.exports ?? {})) {
  if (typeof value === "string") targets.add(value);
  else for (const nested of Object.values(value)) targets.add(nested);
}

const missing = [...targets].filter(
  (target) => !existsSync(join(root, target)),
);
if (missing.length > 0)
  fail(`exports point outside the emit: ${missing.join(", ")}`);

console.log(`build: dist/ emitted (${targets.size} package entry points)`);
