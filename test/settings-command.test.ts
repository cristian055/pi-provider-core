/**
 * Contract tests for the settings-command port (AC2, tasks P3+P4).
 *
 * RED-first: `src/core/settings-command.ts` did not exist and `registerSettingsCommand`
 * was not exported from `./pi` when this suite landed. The command is the
 * core's generic slash adapter over the profile's persisted config file:
 *
 *   - exported from the `./pi` namespace (`src/pi/index.ts`), alongside
 *     `registerUsageCommand` / `registerDebugCommand`;
 *   - profile-parametrized: the command name (`<id>-settings`), the config
 *     file name and the env families all derive from `activeProfile()` — a
 *     second provider works with no code change;
 *   - view/toggle of the platform features and the admission mode, persisted
 *     to the resolved config with read-modify-write (a hand-written router
 *     section survives) and parse-failure protection (an unparsable file is
 *     reported, never overwritten);
 *   - the written toggle feeds the request-path resolvers (`platform-features`
 *     reads the file per request, env still wins when set);
 *   - generic texts carry no vendor mark (the vendor sweep covers the module).
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";
import * as piNamespace from "../src/pi/index.ts";
import {
  buildSettingsMessage,
  registerSettingsCommand,
  resolveSettingsFile,
  settingsLine,
  writeSetting,
} from "../src/core/settings-command.ts";

const PROFILE: CoreProfile = {
  id: "acme",
  name: "Acme",
  envPrefix: "ACME",
  sidecarPrefix: "acme",
  logTag: "[acme-provider]",
  settingsFile: "acme-provider.json",
  defaultBaseUrl: "https://api.acme.test/v1",
  packageName: "@acme/provider",
  signals: {},
};

const CONFIG_NAME = "pi-acme-config.json";

function tempWorkspace(): string {
  return mkdtempSync(join(tmpdir(), "settings-command-test-"));
}

function writeConfig(dir: string, body: unknown): string {
  const path = join(dir, CONFIG_NAME);
  writeFileSync(path, JSON.stringify(body, null, "\t") + "\n", "utf8");
  return path;
}

function clearEnv(): void {
  for (const key of [
    "ACME_PARANOID",
    "ACME_WEB_SEARCH",
    "ACME_VECTOR_DB",
    "ACME_VECTOR_TOP_K",
    "ACME_VECTOR_ALLOW_WRITE",
    "ACME_ADMISSION_MODE",
    "PI_CORE_PARANOID",
    "PI_CORE_WEB_SEARCH",
  ]) {
    delete process.env[key];
  }
}

beforeEach(() => {
  activateProfile(PROFILE);
  clearEnv();
});

afterEach(() => {
  deactivateProfile();
  clearEnv();
});

// ── The export contract ───────────────────────────────────────────────────

describe("./pi export", () => {
  test("registerSettingsCommand is exported from the ./pi namespace", () => {
    expect(typeof piNamespace.registerSettingsCommand).toBe("function");
    expect(piNamespace.registerSettingsCommand).toBe(registerSettingsCommand);
  });

  test("importing ./pi without a profile is still safe (no module-scope read)", () => {
    // The namespace was imported at module scope with no profile active; a
    // module-scope activeProfile() read would have thrown before any test ran.
    expect(typeof piNamespace.registerSettingsCommand).toBe("function");
  });
});

// ── Profile parametrization ───────────────────────────────────────────────

describe("profile parametrization", () => {
  test("the command name, usage line and config file derive from the active profile", () => {
    expect(settingsLine()).toContain("/acme-settings");
    expect(settingsLine()).not.toContain("qdiv0");
    expect(settingsLine()).not.toContain("QDivZero");
    const resolved = resolveSettingsFile(
      tempWorkspace(),
      "/nonexistent-agent-dir",
    );
    expect(resolved.path.endsWith(CONFIG_NAME)).toBe(true);
  });

  test("a second profile registers its own command name and file", () => {
    const dir = tempWorkspace();
    try {
      activateProfile({
        ...PROFILE,
        id: "globex",
        envPrefix: "GLOBEX",
        sidecarPrefix: "globex",
      });
      const commands: string[] = [];
      const pi = {
        registerCommand: (name: string) => {
          commands.push(name);
        },
      } as never;
      registerSettingsCommand(pi, { workspaceRoot: dir });
      expect(commands).toEqual(["globex-settings"]);
      expect(
        resolveSettingsFile(dir, undefined).path.endsWith(
          "pi-globex-config.json",
        ),
      ).toBe(true);
      const result = writeSetting(dir, "web_search", "on", undefined);
      expect(result.ok).toBe(true);
      expect(existsSync(join(dir, "pi-globex-config.json"))).toBe(true);
      expect(existsSync(join(dir, CONFIG_NAME))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// ── Read-modify-write persistence ─────────────────────────────────────────

describe("persistence", () => {
  test("writeSetting creates a workspace-root file when none exists and keeps the value", () => {
    const dir = tempWorkspace();
    try {
      const result = writeSetting(
        dir,
        "web_search",
        "on",
        "/nonexistent-agent-dir",
      );
      expect(result.ok).toBe(true);
      const path = join(dir, CONFIG_NAME);
      expect(existsSync(path)).toBe(true);
      const parsed = JSON.parse(readFileSync(path, "utf8"));
      expect(parsed.platform.webSearch).toBe(true);
      expect(result.message).toContain(`web_search = on`);
      expect(result.message).toContain(path);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("read-modify-write: a hand-written router section survives the toggle", () => {
    const dir = tempWorkspace();
    try {
      const path = writeConfig(dir, {
        router: { policy: "always", routing: { complex: "gpt-6-luna" } },
        platform: { paranoid: "mask" },
      });
      const result = writeSetting(
        dir,
        "paranoid",
        "off",
        "/nonexistent-agent-dir",
      );
      expect(result.ok).toBe(true);
      const parsed = JSON.parse(readFileSync(path, "utf8"));
      expect(parsed.router.policy).toBe("always");
      expect(parsed.router.routing.complex).toBe("gpt-6-luna");
      expect(parsed.platform.paranoid).toBeUndefined();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("parse-failure protection: an unparsable config is reported, never overwritten", () => {
    const dir = tempWorkspace();
    try {
      const path = join(dir, CONFIG_NAME);
      writeFileSync(path, "{ not json", "utf8");
      const result = writeSetting(
        dir,
        "web_search",
        "on",
        "/nonexistent-agent-dir",
      );
      expect(result.ok).toBe(false);
      expect(result.message).toContain("not valid JSON");
      expect(readFileSync(path, "utf8")).toBe("{ not json");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("unknown keys and invalid values are refused without touching the file", () => {
    const dir = tempWorkspace();
    try {
      expect(writeSetting(dir, "nope", "on", "/nonexistent-agent-dir").ok).toBe(
        false,
      );
      const bad = writeSetting(
        dir,
        "paranoid",
        "strict",
        "/nonexistent-agent-dir",
      );
      expect(bad.ok).toBe(false);
      expect(bad.message).toContain("off | mask | redacted");
      expect(
        writeSetting(dir, "web_search", "maybe", "/nonexistent-agent-dir").ok,
      ).toBe(false);
      expect(existsSync(join(dir, CONFIG_NAME))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("admission mode round-trips into the admission section", () => {
    const dir = tempWorkspace();
    try {
      const result = writeSetting(
        dir,
        "admission",
        "enforce",
        "/nonexistent-agent-dir",
      );
      expect(result.ok).toBe(true);
      const parsed = JSON.parse(readFileSync(join(dir, CONFIG_NAME), "utf8"));
      expect(parsed.admission.mode).toBe("enforce");
      expect(
        writeSetting(dir, "admission", "bogus", "/nonexistent-agent-dir").ok,
      ).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("vector_top_k accepts a positive integer and refuses anything else", () => {
    const dir = tempWorkspace();
    try {
      const ok = writeSetting(
        dir,
        "vector_top_k",
        "5",
        "/nonexistent-agent-dir",
      );
      expect(ok.ok).toBe(true);
      expect(
        JSON.parse(readFileSync(join(dir, CONFIG_NAME), "utf8")).platform
          .vectorTopK,
      ).toBe(5);
      expect(
        writeSetting(dir, "vector_top_k", "-2", "/nonexistent-agent-dir").ok,
      ).toBe(false);
      expect(
        writeSetting(dir, "vector_top_k", "abc", "/nonexistent-agent-dir").ok,
      ).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// ── The rendered view ─────────────────────────────────────────────────────

describe("buildSettingsMessage", () => {
  test("shows the resolved path, default (off) values and marks env overrides", () => {
    const dir = tempWorkspace();
    try {
      const resolved = resolveSettingsFile(dir, "/nonexistent-agent-dir");
      const message = buildSettingsMessage(resolved);
      expect(message).toContain("Config (no file yet");
      expect(message).toContain("web_search: off");
      expect(message).toContain("paranoid: off");
      expect(message).toContain("admission: shadow");

      process.env.ACME_WEB_SEARCH = "0";
      const withEnv = buildSettingsMessage(resolved);
      expect(withEnv).toContain("Env overrides active");
      expect(withEnv).toContain("web_search");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// ── The registration and the handler ──────────────────────────────────────

function fakeCtx() {
  const notifications: Array<{ message: string; level: string }> = [];
  return {
    ctx: {
      ui: {
        notify: (message: string, level: string) =>
          notifications.push({ message, level }),
      },
    } as never,
    notifications,
  };
}

describe("registerSettingsCommand", () => {
  test("registers <id>-settings and renders the effective settings on show", async () => {
    const dir = tempWorkspace();
    try {
      const commands: Array<{
        name: string;
        def: { handler: (args: string, ctx: never) => Promise<void> };
      }> = [];
      const pi = {
        registerCommand: (name: string, def: never) =>
          commands.push({ name, def }),
      } as never;
      registerSettingsCommand(pi, { workspaceRoot: dir });
      expect(commands.map((c) => c.name)).toEqual(["acme-settings"]);

      const { ctx, notifications } = fakeCtx();
      await commands[0]!.def.handler("", ctx);
      expect(notifications[0]!.level).toBe("info");
      expect(notifications[0]!.message).toContain("Config (no file yet");
      expect(notifications[0]!.message).toContain("web_search: off");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("toggle via the handler writes the file and the next show reflects it", async () => {
    const dir = tempWorkspace();
    try {
      const commands: Array<{
        def: { handler: (args: string, ctx: never) => Promise<void> };
      }> = [];
      const pi = {
        registerCommand: (_name: string, def: never) => commands.push({ def }),
      } as never;
      registerSettingsCommand(pi, { workspaceRoot: dir });

      const first = fakeCtx();
      await commands[0]!.def.handler("web_search on", first.ctx);
      expect(first.notifications[0]!.level).toBe("info");

      const second = fakeCtx();
      await commands[0]!.def.handler("show", second.ctx);
      expect(second.notifications[0]!.message).toContain("web_search: on");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("help prints the usage line and key list; a malformed argument warns", async () => {
    const dir = tempWorkspace();
    try {
      const commands: Array<{
        def: { handler: (args: string, ctx: never) => Promise<void> };
      }> = [];
      const pi = {
        registerCommand: (_name: string, def: never) => commands.push({ def }),
      } as never;
      registerSettingsCommand(pi, { workspaceRoot: dir });

      const help = fakeCtx();
      await commands[0]!.def.handler("help", help.ctx);
      expect(help.notifications[0]!.message).toContain("acme-settings");
      expect(help.notifications[0]!.message).toContain("web_search");

      const bad = fakeCtx();
      await commands[0]!.def.handler("web_search", bad.ctx);
      expect(bad.notifications[0]!.level).toBe("warning");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
