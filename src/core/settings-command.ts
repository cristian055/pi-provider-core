/**
 * `<provider>-settings` — slash command: view and toggle the gateway-side
 * platform features (web search, vector-database retrieval, paranoid mode)
 * and the admission mode, persisted in the profile's config file
 * (`configFileName()` → `pi-<id>-config.json`, searched from the workspace
 * upward, then pi's agent dir).
 *
 * Why the config file and not pi's settings.json: pi's `SettingsManager`
 * exposes setters only for its own known fields, and the command context
 * hands extensions a read-only merged view (`getSettings()`), so an extension
 * cannot persist custom keys through the API. The core already owns a
 * durable, workspace-scoped config surface (the same file the router reads),
 * so the toggles live in its `platform` section and the resolvers in
 * `platform-features.ts` read it per request. A SET env var still wins over
 * the file for its own field, so documented env behaviour is unchanged.
 *
 * Identity derives from `activeProfile()`: the command name, the config file
 * name and the env-override notes are all per profile — no vendor mark in any
 * generic text.
 *
 * Writing: the command edits the file it resolved (the first on the search
 * path). When no file exists it creates one in the workspace root — the
 * nearest scope to the session, overridable per project. Writes are
 * read-modify-write with parse-failure protection: an unparsable existing
 * file is reported, never silently overwritten.
 */

import type {
  ExtensionAPI,
  ExtensionCommandContext,
} from "@earendil-works/pi-coding-agent";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { getAgentDir } from "./host-lazy.ts";
import { activeProfile } from "./profile.ts";
import {
  PARANOID_MODE_VALUES,
  configFileName,
  configSearchPaths,
  parseQdiv0Config,
  type AdmissionFileConfig,
  type PlatformFileConfig,
} from "./qdiv0-config.ts";
import { DEFAULT_ADMISSION_MODE, type AdmissionMode } from "./admission.ts";

/** The command name for the active profile: `<id>-settings`. */
export function settingsCommandName(): string {
  return `${activeProfile().id.toLowerCase()}-settings`;
}

/** The line `<command> help` prints. */
export function settingsLine(): string {
  const command = settingsCommandName();
  return (
    `Usage: /${command} — show effective platform settings and admission mode. ` +
    `/${command} <key> on|off|<value> — set a value. ` +
    `/${command} help — the key list.`
  );
}

interface SettingsState {
  platform: PlatformFileConfig;
  admission: AdmissionFileConfig;
}

interface SettingSpec {
  key: string;
  /** The command words accepted for this key's value. */
  values: readonly string[];
  /** Apply one validated command word to a mutable config state. */
  apply: (state: SettingsState, value: string) => void;
}

const OFF = "off";
const ADMISSION_MODES: readonly AdmissionMode[] = ["off", "shadow", "enforce"];

const SETTINGS: readonly SettingSpec[] = [
  {
    key: "web_search",
    values: ["on", "off"],
    apply: (s, v) => {
      s.platform.webSearch = v === "on";
    },
  },
  {
    key: "vector_db",
    values: ["off", "<slug>"],
    apply: (s, v) => {
      if (v === OFF) delete s.platform.vectorDb;
      else s.platform.vectorDb = v;
    },
  },
  {
    key: "paranoid",
    values: PARANOID_MODE_VALUES,
    apply: (s, v) => {
      if (v === OFF) delete s.platform.paranoid;
      else s.platform.paranoid = v as PlatformFileConfig["paranoid"];
    },
  },
  {
    key: "vector_top_k",
    values: ["<n>"],
    apply: (s, v) => {
      const n = Number(v);
      if (Number.isInteger(n) && n > 0) s.platform.vectorTopK = n;
    },
  },
  {
    key: "vector_allow_write",
    values: ["on", "off"],
    apply: (s, v) => {
      s.platform.vectorAllowWrite = v === "on";
    },
  },
  {
    key: "admission",
    values: ADMISSION_MODES,
    apply: (s, v) => {
      s.admission.mode = v as AdmissionMode;
    },
  },
];

/** The env suffix that overrides each key's file field. */
const ENV_SUFFIX: Readonly<Record<string, string>> = {
  web_search: "WEB_SEARCH",
  vector_db: "VECTOR_DB",
  paranoid: "PARANOID",
  vector_top_k: "VECTOR_TOP_K",
  vector_allow_write: "VECTOR_ALLOW_WRITE",
  admission: "ADMISSION_MODE",
};

/**
 * One validated value the command accepts for a key. `<slug>` and `<n>` are
 * open shapes: validated by the spec's own `apply`, so a value the apply
 * would ignore is refused before anything is written.
 */
function acceptsValue(spec: SettingSpec, value: string): boolean {
  if (spec.values.includes(value)) return true;
  if (!spec.values.some((v) => v.startsWith("<"))) return false;
  const probe: SettingsState = { platform: {}, admission: {} };
  spec.apply(probe, value);
  return (
    describeValue(spec.key, probe) !==
    describeValue(spec.key, {
      platform: {},
      admission: {},
    })
  );
}

function describeValue(key: string, state: SettingsState): string {
  switch (key) {
    case "web_search":
      return state.platform.webSearch === true ? "on" : "off";
    case "vector_db":
      return state.platform.vectorDb ?? OFF;
    case "paranoid":
      return state.platform.paranoid ?? OFF;
    case "vector_top_k":
      return state.platform.vectorTopK !== undefined
        ? String(state.platform.vectorTopK)
        : "(unset)";
    case "vector_allow_write":
      return state.platform.vectorAllowWrite === true ? "on" : "off";
    case "admission":
      return state.admission.mode ?? DEFAULT_ADMISSION_MODE;
    default:
      return "(unknown)";
  }
}

/** The profile's env candidate names for a key, provider family first. */
function envNamesFor(key: string): string[] {
  const profile = activeProfile();
  const suffix = ENV_SUFFIX[key];
  if (suffix === undefined) return [];
  return [
    `${profile.envPrefix}_${suffix}`,
    ...(profile.envAliases?.[suffix] ?? []),
    `PI_CORE_${suffix}`,
  ];
}

/** Env override notes: keys whose env family is set and would win over the file. */
function envNotes(): string[] {
  const notes: string[] = [];
  for (const spec of SETTINGS) {
    const set = envNamesFor(spec.key).some(
      (name) => process.env[name] !== undefined && process.env[name] !== "",
    );
    if (set) notes.push(`${spec.key} (SET env var overrides)`);
  }
  return notes;
}

export interface ResolvedSettingsFile {
  path: string;
  exists: boolean;
  raw: string | undefined;
}

/** Resolve the config file the command operates on: the first found, else the workspace root path. */
export function resolveSettingsFile(
  workspaceRoot: string,
  agentDir: string | undefined,
): ResolvedSettingsFile {
  const candidates = configSearchPaths(workspaceRoot, agentDir);
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    try {
      return {
        path: candidate,
        exists: true,
        raw: readFileSync(candidate, "utf8"),
      };
    } catch {
      // A read error falls through as if missing; the write path reports it.
      return { path: candidate, exists: true, raw: undefined };
    }
  }
  return {
    path: candidates[0] ?? join(workspaceRoot, configFileName()),
    exists: false,
    raw: undefined,
  };
}

export interface SettingsWriteResult {
  ok: boolean;
  /** The user-facing line describing what happened. */
  message: string;
}

/**
 * Validate `key value` and persist it in the resolved config file. Never
 * throws: failures come back as `{ ok: false, message }`.
 */
export function writeSetting(
  workspaceRoot: string,
  key: string,
  value: string,
  agentDir: string | undefined,
): SettingsWriteResult {
  const spec = SETTINGS.find((s) => s.key === key);
  if (!spec || !acceptsValue(spec, value)) {
    if (!spec) {
      return {
        ok: false,
        message: `Unknown key "${key}". Known keys: ${SETTINGS.map((s) => s.key).join(", ")}. ${settingsLine()}`,
      };
    }
    return {
      ok: false,
      message: `Invalid value "${value}" for ${key}. Expected: ${spec.values.join(" | ")}.`,
    };
  }

  const resolved = resolveSettingsFile(workspaceRoot, agentDir);
  let parsed: Record<string, unknown> = {};
  const loaded = resolved.exists
    ? resolved.raw !== undefined
      ? parseQdiv0Config(resolved.raw)
      : undefined
    : undefined;

  if (resolved.exists) {
    if (resolved.raw === undefined) {
      return {
        ok: false,
        message: `The config file at ${resolved.path} could not be read; nothing was written.`,
      };
    }
    if (loaded === undefined && resolved.raw.trim().length > 0) {
      return {
        ok: false,
        message: `The config file at ${resolved.path} is not valid JSON; fix it by hand before using /${settingsCommandName()}.`,
      };
    }
    parsed = { ...(loaded as Record<string, unknown> | undefined) };
  }

  const state: SettingsState = {
    platform: { ...(loaded?.platform ?? {}) },
    admission: { ...(loaded?.admission ?? {}) },
  };
  spec.apply(state, value);

  parsed.platform = state.platform;
  if (Object.keys(state.admission).length > 0)
    parsed.admission = state.admission;
  else delete parsed.admission;

  const body = JSON.stringify(parsed, null, "\t") + "\n";
  try {
    mkdirSync(dirname(resolved.path), { recursive: true });
    writeFileSync(resolved.path, body, "utf8");
  } catch (error) {
    return {
      ok: false,
      message: `Could not write ${resolved.path} (${error instanceof Error ? error.message : String(error)}).`,
    };
  }
  return {
    ok: true,
    message: `${key} = ${describeValue(key, state)} — written to ${resolved.path}`,
  };
}

/** The `show` render: effective file values plus the env-override notes. */
export function buildSettingsMessage(resolved: ResolvedSettingsFile): string {
  const loaded =
    resolved.raw !== undefined ? parseQdiv0Config(resolved.raw) : undefined;
  const state: SettingsState = {
    platform: loaded?.platform ?? {},
    admission: loaded?.admission ?? {},
  };
  const lines = [
    resolved.exists
      ? `Config: ${resolved.path}`
      : `Config (no file yet, created on first write): ${resolved.path}`,
  ];
  for (const spec of SETTINGS) {
    lines.push(
      `  ${spec.key}: ${describeValue(spec.key, state)}${spec.values.length > 1 ? `  (${spec.values.join(" | ")})` : ""}`,
    );
  }
  const notes = envNotes();
  if (notes.length > 0) lines.push(`Env overrides active: ${notes.join(", ")}`);
  return lines.join("\n");
}

export interface SettingsCommandOptions {
  /** Workspace the config search starts from; defaults to the process cwd. */
  workspaceRoot?: string;
  /** Injectable pi agent dir (tests); defaults to the host's agent dir. */
  agentDir?: string;
}

/** Register `<id>-settings`. No-ops on hosts without `registerCommand`. */
export function registerSettingsCommand(
  pi: ExtensionAPI,
  options: SettingsCommandOptions = {},
): void {
  if (typeof pi.registerCommand !== "function") return;

  const workspaceRoot = options.workspaceRoot ?? process.cwd();

  pi.registerCommand(settingsCommandName(), {
    description:
      "View and toggle the gateway platform features (web search, vector DB, paranoid mode) and admission mode in the profile config file",
    getArgumentCompletions: (argumentPrefix: string) => {
      const prefix = argumentPrefix.trim().toLowerCase();
      const items: Array<{
        value: string;
        label: string;
        description: string;
      }> = [
        { value: "help", label: "help", description: "Show the key list" },
        ...SETTINGS.map((s) => ({
          value: s.key,
          label: s.key,
          description: `set: ${s.values.join(" | ")}`,
        })),
      ];
      const filtered = items.filter((item) => item.value.startsWith(prefix));
      return filtered.length > 0 ? filtered : null;
    },
    handler: async (args: string, ctx: ExtensionCommandContext) => {
      const agentDir = options.agentDir ?? (await getAgentDir());
      const tokens = args.trim().split(/\s+/).filter(Boolean);
      if (tokens.length === 0 || tokens[0]?.toLowerCase() === "show") {
        ctx.ui.notify(
          buildSettingsMessage(resolveSettingsFile(workspaceRoot, agentDir)),
          "info",
        );
        return;
      }
      if (["help", "-h", "--help"].includes(tokens[0]!.toLowerCase())) {
        ctx.ui.notify(
          settingsLine() +
            "\nKeys:\n" +
            SETTINGS.map((s) => `  ${s.key}: ${s.values.join(" | ")}`).join(
              "\n",
            ),
          "info",
        );
        return;
      }
      if (tokens.length !== 2) {
        ctx.ui.notify(`Expected "<key> <value>". ${settingsLine()}`, "warning");
        return;
      }
      const result = writeSetting(
        workspaceRoot,
        tokens[0]!.toLowerCase(),
        tokens[1]!.toLowerCase(),
        agentDir,
      );
      ctx.ui.notify(result.message, result.ok ? "info" : "warning");
    },
  });
}
