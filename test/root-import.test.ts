/**
 * Entrypoint import contract (#13 slice 1): importing the package root or the
 * `./pi` subpath must not require an active profile. A provider imports the
 * package and then calls `activateProfile()` at extension load; a module-scope
 * profile read makes that order impossible.
 *
 * Each entrypoint is imported in a fresh Bun process so a profile activated by
 * another test file in this process cannot mask the bug.
 */

import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(import.meta.dir, "..");

interface ImportRun {
  exitCode: number;
  stdout: string;
  stderr: string;
}

function runImport(relativeEntrypoint: string, probe: string): ImportRun {
  const entry = pathToFileURL(join(ROOT, relativeEntrypoint)).href;
  const script = `
    const entry = await import(${JSON.stringify(entry)});
    ${probe}
  `;
  const proc = Bun.spawnSync([process.execPath, "-e", script], {
    cwd: ROOT,
    stdin: "ignore",
    env: { ...process.env },
  });
  return {
    exitCode: proc.exitCode,
    stdout: proc.stdout.toString(),
    stderr: proc.stderr.toString(),
  };
}

const QDIV0_PROFILE = {
  id: "qdiv0",
  name: "qdiv0",
  envPrefix: "QDIV0",
  sidecarPrefix: "qdiv0",
  logTag: "[test]",
  settingsFile: "qdiv0-provider.json",
  packageName: "pi-qdiv0-provider",
  defaultBaseUrl: "https://api.qdiv0.com/v1",
  signals: {
    genericBadRequest: "test-generic-400",
    coldCacheCeilingTokens: 0,
    truncationMarker: "test-truncation",
  },
};

describe("entrypoint import without an active profile", () => {
  test("the package root imports before activateProfile() and the usage line resolves after it", () => {
    const result = runImport(
      "src/index.ts",
      `
      for (const name of ["activateProfile", "activeProfile", "registerUsageCommand"]) {
        if (typeof entry[name] !== "function") throw new Error("missing export: " + name);
      }
      let missingProfile = "";
      try {
        entry.activeProfile();
      } catch (error) {
        missingProfile = String(error);
      }
      if (!missingProfile.includes("no provider profile active")) {
        throw new Error("activeProfile() did not report a missing profile: " + missingProfile);
      }
      entry.activateProfile(${JSON.stringify(QDIV0_PROFILE)});
      if (entry.activeProfile().id !== "qdiv0") throw new Error("profile not active after activateProfile()");

      const commands = [];
      entry.registerUsageCommand({
        registerCommand(name, options) {
          commands.push({ name, options });
        },
      });
      const usage = commands[0];
      if (!usage || usage.name !== "qdiv0-usage") throw new Error("usage command was not registered");
      const notified = [];
      await usage.options.handler("help", {
        ui: { notify(text) { notified.push(text); } },
      });
      const help = notified[0];
      if (typeof help !== "string" || !help.startsWith("Usage: /qdiv0-usage")) {
        throw new Error("lazy usage line did not use the active profile: " + help);
      }
      console.log("root-import-ok");
      `,
    );
    expect(result.stderr).toBe("");
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("root-import-ok");
  });

  test("the ./pi subpath imports before activateProfile()", () => {
    const result = runImport(
      "src/pi/index.ts",
      `
      if (typeof entry.registerUsageCommand !== "function") {
        throw new Error("missing export: registerUsageCommand");
      }
      console.log("pi-subpath-import-ok");
      `,
    );
    expect(result.stderr).toBe("");
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("pi-subpath-import-ok");
  });
});
