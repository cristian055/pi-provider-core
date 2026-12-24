/**
 * Consumer-strict type shape of the stream idle guard (S3, issue #5).
 *
 * A provider maintainer consuming this package declares `strict` +
 * `noUncheckedIndexedAccess` (the strictest consumer tsc), so `read()` steps
 * answer `Uint8Array | undefined` and the guard must not hand an undefined
 * chunk to `controller.enqueue`. The regression is invisible inside this
 * repo — its tsconfig disables nothing but never exercises the consumer
 * shape — so the test runs the real `tsc` over a scratch consumer project
 * that compiles `src/core/stream-idle-guard.ts` under the consumer's flags.
 *
 * RED-first: before the definedness guard the compile reports
 * `stream-idle-guard.ts(213,28): error TS2345`; after it the compile is clean.
 */

import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");
const GUARD_SOURCE = join(REPO_ROOT, "src", "core", "stream-idle-guard.ts");
const TSC = join(REPO_ROOT, "node_modules", ".bin", "tsc");

function compileGuardUnderConsumerFlags(): {
  exitCode: number;
  output: string;
} {
  const scratch = mkdtempSync(join(tmpdir(), "pi-provider-core-tsc-"));
  try {
    writeFileSync(
      join(scratch, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          noUncheckedIndexedAccess: true,
          noEmit: true,
          skipLibCheck: true,
          target: "ESNext",
          lib: ["ESNext"],
          module: "ESNext",
          moduleResolution: "bundler",
          allowImportingTsExtensions: true,
          types: [],
        },
        include: [GUARD_SOURCE],
      }),
    );
    const proc = Bun.spawnSync(
      [TSC, "-p", join(scratch, "tsconfig.json"), "--pretty", "false"],
      { cwd: scratch },
    );
    return {
      exitCode: proc.exitCode,
      output: `${proc.stdout.toString()}\n${proc.stderr.toString()}`.trim(),
    };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

describe("stream idle guard — consumer-strict tsc shape (S3)", () => {
  test("compiles with zero errors under strict + noUncheckedIndexedAccess", () => {
    const { exitCode, output } = compileGuardUnderConsumerFlags();
    expect(output.includes("TS2345")).toBe(false);
    expect(exitCode).toBe(0);
  }, 60_000);
});
