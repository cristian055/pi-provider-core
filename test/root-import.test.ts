/**
 * Entrypoint import contract (#13 slice 1): importing the package root or the
 * `./pi` subpath must not require an active profile. A provider imports the
 * package and then calls `activateProfile()` at extension load; a module-scope
 * profile read makes that order impossible.
 *
 * Before the fix `src/core/usage.ts:217` called `activeProfile()` at module
 * scope, so `import "pi-provider-core"` threw `no provider profile active`
 * before any caller could reach `activateProfile()` — there was no valid
 * order. Each entrypoint is imported in a fresh child process with the profile
 * env families cleared, so a module-level read cannot pass by inheriting a
 * warm process. Both core-reexporting entrypoints (`src/index.ts` and `./pi`)
 * are covered because both ship the same `usage.ts` re-export.
 */

import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");
const ROOT_ENTRY = resolve(REPO_ROOT, "src", "index.ts");
const PI_ENTRY = resolve(REPO_ROOT, "src", "pi", "index.ts");

function clearProfileEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value === undefined) continue;
    if (
      key.startsWith("PI_CORE_") ||
      key.startsWith("NAN_") ||
      key.startsWith("QDIV0_")
    )
      continue;
    env[key] = value;
  }
  return env;
}

describe("root import without activateProfile() (S1)", () => {
  function spawnFreshImport(
    entry: string,
    probe: string,
  ): {
    exitCode: number;
    stdout: string;
    stderr: string;
  } {
    const proc = Bun.spawnSync(
      [
        process.execPath,
        "-e",
        `const m = await import(${JSON.stringify(entry)}); ${probe}`,
      ],
      { cwd: REPO_ROOT, env: clearProfileEnv() },
    );
    return {
      exitCode: proc.exitCode,
      stdout: proc.stdout.toString(),
      stderr: proc.stderr.toString(),
    };
  }

  test("importing the package root does not throw in a fresh env", () => {
    const proc = spawnFreshImport(
      ROOT_ENTRY,
      `process.stdout.write(String(Object.keys(m).length));`,
    );
    const stderr = proc.stderr.trim();
    expect(stderr).not.toContain("no provider profile active");
    expect(proc.exitCode).toBe(0);
    expect(Number(proc.stdout)).toBeGreaterThan(0);
  });

  test("the ./pi subpath imports before activateProfile() too", () => {
    const proc = spawnFreshImport(
      PI_ENTRY,
      `if (typeof m.registerUsageCommand !== "function") throw new Error("missing export: registerUsageCommand"); process.stdout.write("pi-subpath-ok");`,
    );
    expect(proc.stderr).not.toContain("no provider profile active");
    expect(proc.exitCode).toBe(0);
    expect(proc.stdout).toContain("pi-subpath-ok");
  });

  test("the usage line still renders identically once a profile is active", async () => {
    const { activateProfile, deactivateProfile } =
      await import("../src/core/profile.ts");
    const { usageLine } = await import("../src/core/usage.ts");
    const profile = {
      id: "nan",
      name: "NaN",
      envPrefix: "NAN",
      sidecarPrefix: "nan",
      logTag: "[pi-nan-provider]",
      settingsFile: "nan-provider.json",
      packageName: "@gtrabanco/pi-nan-provider",
      defaultBaseUrl: "https://api.nan.builders/v1",
      signals: {
        genericBadRequest: "Invalid request. Check your request parameters.",
        coldCacheCeilingTokens: 200_000,
        truncationMarker: "nan_truncation",
      },
    };
    try {
      activateProfile(profile);
      expect(usageLine()).toBe(
        "Usage: /nan-usage [days] — days 1-90 (default: the current UTC month, matching the monthly caps). /nan-usage help",
      );
    } finally {
      deactivateProfile();
    }
  });
});
