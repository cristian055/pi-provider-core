/**
 * The release-freshness soft guard: `bun run check-latest` is the command the
 * parity reports cite, and any contributor (or consumer repo's CI) can run it
 * to verify that the version we published against is still the registry's
 * `latest`.
 *
 * These tests pin the guard's own contract WITHOUT the network: a stub `npm`
 * on PATH answers from a fixture, so the suite exercises the real CLI flow
 * (spawn, parse, verdict, exit code) in isolation.
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { rm, writeFile } from "node:fs/promises";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const SCRIPT = new URL("../scripts/check-latest.ts", import.meta.url).pathname;

let scratch: string;
let npmStubDir: string;
let stubsFile: string;

beforeEach(async () => {
  scratch = await Bun.$`mktemp -d`.text().then((path) => path.trim());
  npmStubDir = join(scratch, "bin");
  stubsFile = join(scratch, "stubs.json");
  await mkdir(npmStubDir, { recursive: true });
  await writeFile(
    join(npmStubDir, "npm"),
    [
      "#!/bin/sh",
      '# Stub: "npm view <name> ..." answers from $NPM_STUB_DATA.',
      'name=""',
      'prev=""',
      'for arg in "$@"; do',
      '  if [ "$prev" = "view" ]; then name="$arg"; fi',
      '  prev="$arg"',
      "done",
      'NAME="$name" bun -e \'',
      'const stubs = JSON.parse(require("fs").readFileSync(process.env.NPM_STUB_DATA, "utf8"));',
      "const stub = stubs[process.env.NAME];",
      'if (!stub || stub.fail) { console.error("stub failure for " + process.env.NAME); process.exit(1); }',
      'console.log(JSON.stringify([{ "dist-tags.latest": stub.latest, "time.modified": stub.modified }]));',
      "'",
    ].join("\n"),
    { mode: 0o755 },
  );
});

afterEach(async () => {
  await rm(scratch, { recursive: true, force: true });
});

/** A copy of the guard reading the scratch package.json instead of the repo's. */
async function writePackageJson(deps: Record<string, string>): Promise<string> {
  const body = await Bun.file(SCRIPT).text();
  const rewritten = body.replace(
    'new URL("../package.json", import.meta.url)',
    'new URL("./package.json", "file://" + process.env.GUARD_CWD + "/")',
  );
  const dest = join(scratch, "check-latest.ts");
  await writeFile(dest, rewritten);
  await writeFile(
    join(scratch, "package.json"),
    JSON.stringify({ name: "guard-test", devDependencies: deps }),
  );
  return dest;
}

async function run(
  script: string,
): Promise<{ exitCode: number; stdout: string }> {
  const proc = Bun.spawnSync(["bun", "run", script], {
    cwd: scratch,
    stdin: "ignore",
    env: {
      ...process.env,
      PATH: `${npmStubDir}:${process.env.PATH}`,
      NPM_STUB_DATA: stubsFile,
      GUARD_CWD: scratch,
    },
  });
  return { exitCode: proc.exitCode, stdout: proc.stdout.toString() };
}

async function stub(
  latest: Record<
    string,
    { latest?: string; modified?: string; fail?: boolean }
  >,
) {
  await writeFile(stubsFile, JSON.stringify(latest));
}

describe("check-latest soft guard", () => {
  test("all fresh exits 0", async () => {
    const script = await writePackageJson({
      "@earendil-works/pi-ai": "1.11.0",
      "@earendil-works/pi-coding-agent": "1.11.0",
      "@earendil-works/pi-roam": "1.11.0",
    });
    await stub({
      "@earendil-works/pi-ai": {
        latest: "1.11.0",
        modified: "2026-12-21T22:17:05Z",
      },
      "@earendil-works/pi-coding-agent": {
        latest: "1.11.0",
        modified: "2026-12-21T22:22:18Z",
      },
      "@earendil-works/pi-roam": {
        latest: "1.11.0",
        modified: "2026-12-21T22:27:21Z",
      },
    });
    const { exitCode, stdout } = await run(script);
    expect(exitCode).toBe(0);
    expect(stdout).toContain("fresh (pinned == latest)");
  });

  test("an update available exits 1 and names both sides", async () => {
    const script = await writePackageJson({
      "@earendil-works/pi-ai": "1.11.0",
      "@earendil-works/pi-coding-agent": "1.11.0",
      "@earendil-works/pi-roam": "1.11.0",
    });
    await stub({
      "@earendil-works/pi-ai": {
        latest: "1.12.0",
        modified: "2026-12-22T10:00:00Z",
      },
      "@earendil-works/pi-coding-agent": {
        latest: "1.11.0",
        modified: "2026-12-21T22:22:18Z",
      },
      "@earendil-works/pi-roam": {
        latest: "1.11.0",
        modified: "2026-12-21T22:27:21Z",
      },
    });
    const { exitCode, stdout } = await run(script);
    expect(exitCode).toBe(1);
    expect(stdout).toContain("pinned 1.11.0 -> latest 1.12.0");
  });

  test("an npm failure exits 2 — never 'looks same'", async () => {
    const script = await writePackageJson({
      "@earendil-works/pi-ai": "1.11.0",
    });
    await stub({ "@earendil-works/pi-ai": { fail: true } }); // any SDK failure is fatal (exit 2)
    const { exitCode, stdout } = await run(script);
    expect(exitCode).toBe(2);
    expect(stdout).toContain("ERROR:");
  });

  test("--report prints the issue-ready verification block", async () => {
    const script = await writePackageJson({
      "@earendil-works/pi-ai": "1.11.0",
      "@earendil-works/pi-coding-agent": "1.11.0",
      "@earendil-works/pi-roam": "1.11.0",
    });
    await stub({
      "@earendil-works/pi-ai": {
        latest: "1.12.0",
        modified: "2026-12-22T10:00:00Z",
      },
      "@earendil-works/pi-coding-agent": {
        latest: "1.11.0",
        modified: "2026-12-21T22:22:18Z",
      },
      "@earendil-works/pi-roam": {
        latest: "1.11.0",
        modified: "2026-12-21T22:27:21Z",
      },
    });
    const proc = Bun.spawnSync(["bun", "run", script, "--report"], {
      cwd: scratch,
      stdin: "ignore",
      env: {
        ...process.env,
        PATH: `${npmStubDir}:${process.env.PATH}`,
        NPM_STUB_DATA: stubsFile,
        GUARD_CWD: scratch,
      },
    });
    const stdout = proc.stdout.toString();
    expect(stdout).toContain("```text");
    expect(stdout).toContain("$ npm view @earendil-works/pi-ai");
    expect(stdout).toContain("latest=1.12.0");
    expect(stdout).toContain("time.modified=2026-12-22T10:00:00Z");
  });
});
