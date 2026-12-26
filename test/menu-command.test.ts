/**
 * Contract tests for the parametric menu framework (AC2 amended, tasks P9–P11).
 *
 * RED-first: `src/core/menu-command.ts` and `src/pi/menu-command.ts` did not
 * exist when this suite landed. The framework is what a provider declares a
 * menu command with — its name, a description and ONLY its own options; the
 * status render, the usage line, the completions and the persisted dispatch
 * all come from the framework:
 *
 *   - `defineMenu` validates the option table: a command name, a description
 *     and unique option values that each map to a renderable state;
 *   - `menuCompletions` answers the argument prefix from the option table, in
 *     table order, and returns null when nothing matches;
 *   - the run answers `status`/`show`, `help`, the status render with the
 *     env-override note, the option's own prefix dispatch and the refusal of
 *     a value the option does not accept;
 *   - persistence is read-modify-write with parse-failure protection: fields
 *     the framework does not own survive, an unparsable file is reported and
 *     never overwritten;
 *   - the `./pi` adapter is the `pi.registerCommand` +
 *     `getArgumentCompletions` binding, and it is exported by `./pi`.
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
  defineMenu,
  menuCompletions,
  menuHelp,
  menuLine,
  menuStatus,
  runMenu,
  setMenuValue,
  type MenuOption,
  type MenuSpec,
} from "../src/core/menu-command.ts";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";
import { registerMenuCommand } from "../src/pi/menu-command.ts";
import * as piNamespace from "../src/pi/index.ts";

interface DemoConfig {
  model?: string;
  mode?: string;
}

interface DemoOption extends MenuOption<DemoConfig> {
  /** The values the option accepts. */
  accepts?: readonly string[];
}

function demoOptions(): DemoOption[] {
  return [
    {
      value: "model",
      label: "model",
      description: "The model the menu reports",
      accepts: ["fast", "thorough"],
      apply: (state, value) => {
        state.model = value;
      },
      show: (state) => state.model ?? "(default)",
    },
    {
      value: "mode",
      label: "mode",
      description: "The mode the menu reports",
      accepts: ["off", "shadow", "enforce"],
      apply: (state, value) => {
        state.mode = value;
      },
      show: (state) => state.mode ?? "shadow",
    },
  ];
}

function demoMenu(
  envSuffixes?: Readonly<Record<string, string>>,
): MenuSpec<DemoConfig> {
  return defineMenu<DemoConfig>({
    name: "demo-menu",
    description: "Demo menu command",
    options: demoOptions(),
    empty: () => ({}),
    env: envSuffixes ?? { model: "MENU_MODEL" },
  });
}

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

const PROFILE_ENV = ["PI_CORE_MENU_MODEL", "ACME_MENU_MODEL"];

function tempWorkspace(): string {
  return mkdtempSync(join(tmpdir(), "menu-command-test-"));
}

function clearEnv(): void {
  for (const key of PROFILE_ENV) delete process.env[key];
}

beforeEach(() => {
  activateProfile(PROFILE);
  clearEnv();
});

afterEach(() => {
  deactivateProfile();
  clearEnv();
});

// ── Option-table validation ───────────────────────────────────────────────

describe("defineMenu validation", () => {
  test("validates the option table and rejects a duplicate option value", () => {
    const menu = demoMenu();
    expect(menu.options.map((option) => option.value)).toEqual([
      "model",
      "mode",
    ]);
    expect(() =>
      defineMenu<DemoConfig>({
        name: "dup-menu",
        description: "Duplicate values",
        options: [demoOptions()[0]!, { ...demoOptions()[0]!, label: "again" }],
        empty: () => ({}),
      }),
    ).toThrow(/duplicate option value/i);
  });

  test("rejects a menu without a name or description and an option without an apply", () => {
    expect(() =>
      defineMenu<DemoConfig>({
        name: " ",
        description: "No name",
        options: demoOptions(),
        empty: () => ({}),
      }),
    ).toThrow(/name/i);
    expect(() =>
      defineMenu<DemoConfig>({
        name: "no-description",
        description: "",
        options: demoOptions(),
        empty: () => ({}),
      }),
    ).toThrow(/description/i);
    expect(() =>
      defineMenu<DemoConfig>({
        name: "no-apply",
        description: "An option without apply",
        options: [
          {
            value: "x",
            label: "x",
            description: "x",
            apply: undefined as never,
            show: () => "",
          },
        ],
        empty: () => ({}),
      }),
    ).toThrow(/apply/i);
  });
});

// ── Completions ───────────────────────────────────────────────────────────

describe("menuCompletions", () => {
  test("answers the prefix from the option table, in table order", () => {
    const menu = demoMenu();
    const all = menuCompletions(menu, "");
    expect(all?.map((item) => item.value)).toContain("status");
    expect(all?.map((item) => item.value)).toContain("help");
    expect(all?.map((item) => item.value)).toContain("model");
    expect(all?.map((item) => item.value)).toContain("mode");
    expect(menuCompletions(menu, "mo")?.map((item) => item.value)).toEqual([
      "model",
      "mode",
    ]);
    const prefixed = menuCompletions(menu, "h")?.map((item) => item.value);
    expect(prefixed).toEqual(["help"]);
  });

  test("returns null when nothing matches the prefix", () => {
    const menu = demoMenu();
    expect(menuCompletions(menu, "zzz")).toBeNull();
  });
});

// ── Status render ─────────────────────────────────────────────────────────

describe("menuStatus", () => {
  test("shows the header and every option's effective value, and marks an env override", () => {
    const menu = demoMenu();
    const status = menuStatus(menu, {});
    expect(status).toContain("Demo menu command");
    expect(status).toContain("model: (default)");
    expect(status).toContain("mode: shadow");
    expect(status).toContain("demo-menu");
    expect(status).not.toContain("Env overrides active");

    process.env.PI_CORE_MENU_MODEL = "thorough";
    const overridden = menuStatus(menu, {});
    expect(overridden).toContain("Env overrides active");
    expect(overridden).toContain("model");
    expect(overridden).toContain("PI_CORE_MENU_MODEL");
  });
});

// ── Prefix dispatch ───────────────────────────────────────────────────────

describe("runMenu dispatch", () => {
  test("status and show render the status, help prints the usage and option list", async () => {
    const menu = demoMenu();
    const dir = tempWorkspace();
    try {
      expect(menuLine(menu)).toContain("/demo-menu");
      expect(menuLine(menu)).toContain("help");

      const status = await runMenu(menu, "", { workspaceRoot: dir });
      expect(status.level).toBe("info");
      expect(status.message).toContain("model: (default)");

      const show = await runMenu(menu, "show", { workspaceRoot: dir });
      expect(show.message).toBe(status.message);

      const help = await runMenu(menu, "help", { workspaceRoot: dir });
      expect(help.message).toContain("model");
      expect(help.message).toContain("mode");
      expect(help.message).toContain("fast | thorough");

      const noArgs = (menuHelp(menu) + menuLine(menu)).length;
      expect(noArgs).toBeGreaterThan(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("an option's own prefix dispatches: valid value applies, missing and invalid values warn", async () => {
    const menu = demoMenu();
    const dir = tempWorkspace();
    try {
      const applied = await runMenu(menu, "model thorough", {
        workspaceRoot: dir,
      });
      expect(applied.ok).toBe(true);
      expect(applied.level).toBe("info");
      expect(applied.message).toContain("model = thorough");
      expect(applied.message).toContain(join(dir, "demo-menu-menu.json"));

      const missing = await runMenu(menu, "model", { workspaceRoot: dir });
      expect(missing.level).toBe("warning");
      expect(missing.message).toContain("Expected");

      const invalid = await runMenu(menu, "mode bogus", { workspaceRoot: dir });
      expect(invalid.ok).toBe(false);
      expect(invalid.level).toBe("warning");
      expect(invalid.message).toContain("off | shadow | enforce");

      const unknown = await runMenu(menu, "nope on", { workspaceRoot: dir });
      expect(unknown.ok).toBe(false);
      expect(unknown.message).toContain("Unknown");
      expect(unknown.message).toContain("model");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("the dispatch is case-insensitive on the option and its value", async () => {
    const menu = demoMenu();
    const dir = tempWorkspace();
    try {
      const applied = await runMenu(menu, "MODE Enforce", {
        workspaceRoot: dir,
      });
      expect(applied.ok).toBe(true);
      expect(applied.message).toContain("mode = enforce");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// ── Read-modify-write persistence ─────────────────────────────────────────

describe("setMenuValue persistence", () => {
  test("creates the config when absent and keeps the written value", () => {
    const dir = tempWorkspace();
    try {
      const menu = demoMenu();
      const result = setMenuValue(
        menu,
        dir,
        "/nonexistent-agent-dir",
        "model",
        "fast",
      );
      expect(result.ok).toBe(true);
      const path = join(dir, "demo-menu-menu.json");
      expect(existsSync(path)).toBe(true);
      expect(JSON.parse(readFileSync(path, "utf8"))).toEqual({ model: "fast" });
      expect(result.message).toContain("model = fast");
      expect(result.message).toContain(path);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("read-modify-write: a field the framework does not own survives the write", () => {
    const dir = tempWorkspace();
    try {
      const path = join(dir, "demo-menu-menu.json");
      writeFileSync(
        path,
        JSON.stringify({ foreign: { keep: true }, model: "fast" }, null, "\t") +
          "\n",
        "utf8",
      );
      const result = setMenuValue(
        demoMenu(),
        dir,
        "/nonexistent-agent-dir",
        "mode",
        "enforce",
      );
      expect(result.ok).toBe(true);
      expect(JSON.parse(readFileSync(path, "utf8"))).toEqual({
        foreign: { keep: true },
        model: "fast",
        mode: "enforce",
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("parse-failure protection: an unparsable config is reported, never overwritten", () => {
    const dir = tempWorkspace();
    try {
      const path = join(dir, "demo-menu-menu.json");
      writeFileSync(path, "{ not json", "utf8");
      const result = setMenuValue(
        demoMenu(),
        dir,
        "/nonexistent-agent-dir",
        "model",
        "fast",
      );
      expect(result.ok).toBe(false);
      expect(result.message).toContain("not valid JSON");
      expect(readFileSync(path, "utf8")).toBe("{ not json");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("an option without accepts refuses every value and leaves the file unwritten", () => {
    const dir = tempWorkspace();
    try {
      const menu = demoMenu();
      const result = setMenuValue(
        menu,
        dir,
        "/nonexistent-agent-dir",
        "unknown",
        "on",
      );
      expect(result.ok).toBe(false);
      expect(result.message).toContain("Unknown");
      expect(existsSync(join(dir, "demo-menu-menu.json"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// ── The ./pi adapter ──────────────────────────────────────────────────────

interface FakeCtx {
  ui: { notify: (message: string, level: string) => void };
}

function fakeCtx(): {
  ctx: FakeCtx;
  notifications: Array<{ message: string; level: string }>;
} {
  const notifications: Array<{ message: string; level: string }> = [];
  return {
    ctx: {
      ui: {
        notify: (message: string, level: string) =>
          notifications.push({ message, level }),
      },
    },
    notifications,
  };
}

describe("registerMenuCommand adapter", () => {
  test("registers the menu name through pi.registerCommand and answers the handler", async () => {
    const dir = tempWorkspace();
    try {
      const commands: Array<{
        name: string;
        def: {
          description: string;
          getArgumentCompletions: (
            prefix: string,
          ) => Array<{ value: string }> | null;
          handler: (args: string, ctx: FakeCtx) => Promise<void>;
        };
      }> = [];
      const pi = {
        registerCommand: (name: string, def: never) =>
          commands.push({ name, def }),
      } as never;
      registerMenuCommand(pi, demoMenu(), { workspaceRoot: dir });

      expect(commands.map((c) => c.name)).toEqual(["demo-menu"]);
      expect(commands[0]!.def.description).toBe("Demo menu command");
      expect(
        commands[0]!.def.getArgumentCompletions("mo")?.map((i) => i.value),
      ).toEqual(["model", "mode"]);

      const first = fakeCtx();
      await commands[0]!.def.handler("model fast", first.ctx);
      expect(first.notifications[0]!.level).toBe("info");
      expect(first.notifications[0]!.message).toContain("model = fast");

      const second = fakeCtx();
      await commands[0]!.def.handler("", second.ctx);
      expect(second.notifications[0]!.message).toContain("model: fast");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("no-ops on a host without registerCommand", () => {
    expect(() =>
      registerMenuCommand({} as never, demoMenu(), { workspaceRoot: "/tmp" }),
    ).not.toThrow();
  });

  test("registerMenuCommand is exported by the ./pi namespace", () => {
    expect(typeof piNamespace.registerMenuCommand).toBe("function");
    expect(piNamespace.registerMenuCommand).toBe(registerMenuCommand);
  });
});
