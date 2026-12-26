/**
 * Parametric menu command — the host-agnostic half of the settings surface
 * (issue #2 Carencia 2, owner-amended: a framework, not one adapter).
 *
 * A provider declares a menu by its name, a description and ONLY its own
 * options. Everything a menu needs is derived from that table: the usage
 * line, the argument completions, the status render with the env-override
 * note, the prefix dispatch (option → value) and the read-modify-write
 * persistence with parse-failure protection.
 *
 * Why the framework writes its own state file (`<command>-menu.json` in the
 * workspace, searched upward, then pi's agent dir): a menu is a provider's
 * own vocabulary and must not have to share a file schema with another
 * provider's menu. The settings command (which owns the gateway config file)
 * keeps its own persistence and is routed over the same dispatch.
 *
 * Values in the file are the flat object the options wrote; fields the
 * framework does not own survive every write (read-modify-write), and an
 * unparsable file is reported, never overwritten.
 */

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { activeProfile } from "./profile.ts";
import { getAgentDir } from "./host-lazy.ts";

/** The option word a menu command accepts, lowercased (keys and values alike). */
export function menuWord(value: string): string {
  return value.trim().toLowerCase();
}

/** A declarative option: how it renders, how it validates, how it applies. */
export interface MenuOption<State = Record<string, unknown>> {
  /** First word: the option key the handler matches. */
  value: string;
  /** Completion label. */
  label: string;
  /** Completion / help description. */
  description: string;
  /** Values accepted verbatim (`off`, `enforce`, …). Open shapes leave this empty. */
  accepts?: readonly string[];
  /** Apply one validated value to the mutable state. */
  apply: (state: State, value: string) => void;
  /** Render the effective value for the status line. */
  show: (state: State) => string;
}

/** The persisted flat object a menu owns: option key → validated command word. */
export type MenuState = Record<string, unknown>;

/** One persisted menu target: the file on disk plus what was read from it. */
export interface MenuSnapshot {
  /** The file path the store resolved (or would write to). */
  path: string;
  /** True when the resolved file already exists. */
  exists: boolean;
  /** The persisted flat object, or undefined when it could not be read/parsed. */
  values: MenuState | undefined;
  /** Why the read failed, when it did (reported as a warning). */
  message?: string;
}

/**
 * Where a menu persists: the framework's own flat `<command>-menu.json` by
 * default, or a provider-owned schema (the settings command keeps the profile
 * config file) supplied through the spec's store.
 */
export interface MenuStore {
  /** Resolve and read the persisted values for a status render. */
  read(workspaceRoot: string, agentDir: string | undefined): MenuSnapshot;
  /** Persist one validated value; never throws (failures are messages). */
  write(
    workspaceRoot: string,
    agentDir: string | undefined,
    key: string,
    value: string,
  ): StepResult;
}

/** The declaration of one menu command. */
export interface MenuSpec<State = Record<string, unknown>> {
  /** The command name without the leading slash. */
  readonly name: string;
  /** The one-line description shown in pi's command list. */
  readonly description: string;
  /** The option table: every accepted `option value` word. */
  readonly options: readonly MenuOption<State>[];
  /** The state an option applies onto (defaults + the persisted flat object). */
  readonly empty: () => State;
  /** Env suffix per option key: the suffix that wins over the file. */
  readonly env?: Readonly<Record<string, string>>;
  /** The header the status render prints before the option lines. */
  readonly title?: string;
  /** The persisted location; the flat `<command>-menu.json` when omitted. */
  readonly store?: MenuStore;
}

/** What an adapter passes at run time: where to read and write the menu file. */
export interface MenuContext {
  /** Workspace the file search starts from. */
  workspaceRoot?: string;
  /** Injectable pi agent dir; defaults to the host's agent dir. */
  agentDir?: string;
}

/** Ok/fail envelope of one dispatch step. */
export interface StepResult {
  ok: boolean;
  /** The user-facing line describing what happened. */
  message: string;
}

export interface MenuResult extends StepResult {
  /** The notification level the adapter uses (`info` or `warning`). */
  level: "info" | "warning";
}

export interface MenuCompletionItem {
  value: string;
  label: string;
  description: string;
}

/** Validate the menu declaration: a name, a description and unique options. */
export function defineMenu<State = Record<string, unknown>>(
  spec: MenuSpec<State>,
): MenuSpec<State> {
  if (spec.name.trim().length === 0) {
    throw new Error("menu command needs a name");
  }
  if (spec.description.trim().length === 0) {
    throw new Error(`menu command "${spec.name}" needs a description`);
  }
  const seen = new Set<string>();
  for (const option of spec.options) {
    if (option.value.trim().length === 0) {
      throw new Error(
        `menu command "${spec.name}" has an option without a value`,
      );
    }
    if (seen.has(option.value)) {
      throw new Error(
        `menu command "${spec.name}" has a duplicate option value "${option.value}"`,
      );
    }
    seen.add(option.value);
    if (typeof option.apply !== "function") {
      throw new Error(`menu option "${option.value}" needs an apply function`);
    }
    if (typeof option.show !== "function") {
      throw new Error(`menu option "${option.value}" needs a show renderer`);
    }
  }
  return spec;
}

/** The menu file name for a menu: `<name>-menu.json`. */
export function menuFileName<State>(menu: MenuSpec<State>): string {
  return `${menu.name}-menu.json`;
}

/**
 * Resolve `candidate` against the allowed roots and keep it only when the
 * real path stays inside them (a symlinked directory cannot redirect the
 * write outside the workspace or the agent dir).
 */
function containedPath(
  candidate: string,
  roots: readonly string[],
): string | undefined {
  let real: string;
  try {
    real = realpathSync(resolve(candidate));
  } catch {
    return undefined;
  }
  for (const root of roots) {
    let realRoot: string;
    try {
      realRoot = realpathSync(resolve(root));
    } catch {
      continue;
    }
    if (real === realRoot || real.startsWith(`${realRoot}/`)) return real;
  }
  return undefined;
}

/** True when `path` exists and is a symlink (the write target must be a real file). */
function isSymlink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

export interface ResolvedMenuFile {
  path: string;
  exists: boolean;
  raw: string | undefined;
  /** The resolution refused a candidate (symlink or outside the roots). */
  refused?: string;
}

/**
 * Resolve a menu file inside the allowed roots. The workspace root is the
 * write target (the first candidate); the injected agent dir is a read
 * fallback so a global setup answers while a workspace pick survives. A
 * symlinked candidate or one whose real path leaves its root is refused,
 * never read or written.
 */
function resolveCandidate<State>(
  menu: MenuSpec<State>,
  root: string,
): ResolvedMenuFile {
  const candidate = join(resolve(root), menuFileName(menu));
  if (!existsSync(candidate))
    return { path: candidate, exists: false, raw: undefined };
  if (isSymlink(candidate)) {
    return {
      path: candidate,
      exists: true,
      raw: undefined,
      refused: candidate,
    };
  }
  const real = containedPath(candidate, [root]);
  if (real === undefined) {
    return {
      path: candidate,
      exists: true,
      raw: undefined,
      refused: candidate,
    };
  }
  try {
    return { path: real, exists: true, raw: readFileSync(real, "utf8") };
  } catch {
    // A read error falls through as if missing; the write path reports it.
    return { path: real, exists: true, raw: undefined };
  }
}

/** The read resolution: the first existing candidate (workspace, then agent dir). */
export function resolveMenuFile<State>(
  menu: MenuSpec<State>,
  workspaceRoot: string,
  agentDir: string | undefined,
): ResolvedMenuFile {
  const workspace = resolveCandidate(menu, workspaceRoot);
  if (workspace.exists || workspace.refused !== undefined) return workspace;
  if (agentDir !== undefined) return resolveCandidate(menu, agentDir);
  return workspace;
}

/** The write resolution: always inside the workspace root. */
function resolveMenuWrite<State>(
  menu: MenuSpec<State>,
  workspaceRoot: string,
): ResolvedMenuFile {
  return resolveCandidate(menu, workspaceRoot);
}

/** The env candidate names of an option: provider family first, then the core knob. */
function envNames<State>(menu: MenuSpec<State>, key: string): string[] {
  const suffix = menu.env?.[key];
  if (suffix === undefined) return [];
  const profile = activeProfile();
  return [
    `${profile.envPrefix}_${suffix}`,
    ...(profile.envAliases?.[suffix] ?? []),
    `PI_CORE_${suffix}`,
  ];
}

/** The option keys whose env family is set: env wins over the file. */
function activeEnvOverrides<State>(
  menu: MenuSpec<State>,
): Array<{ key: string; name: string }> {
  const active: Array<{ key: string; name: string }> = [];
  for (const option of menu.options) {
    const name = envNames(menu, option.value).find(
      (candidate) =>
        process.env[candidate] !== undefined && process.env[candidate] !== "",
    );
    if (name !== undefined) active.push({ key: option.value, name });
  }
  return active;
}

/** The usage line: the command, the two control words and the option list. */
export function menuLine<State>(menu: MenuSpec<State>): string {
  const command = `/${menu.name}`;
  return (
    `Usage: ${command} — show the effective settings. ` +
    `${command} <option> <value> — set one. ` +
    `${command} help — the option list.`
  );
}

/** The `help` render: the usage line plus the option list with accepted values. */
export function menuHelp<State>(menu: MenuSpec<State>): string {
  const lines = [menuLine(menu), "Options:"];
  for (const option of menu.options) {
    const accepts = option.accepts ?? [];
    lines.push(
      `  ${option.value}: ${accepts.length > 0 ? accepts.join(" | ") : "(value)"} — ${option.description}`,
    );
  }
  return lines.join("\n");
}

/** The `show` render: the header, every option's effective value and the env notes. */
export function menuStatus<State>(
  menu: MenuSpec<State>,
  persisted: MenuState,
  path?: string,
  exists?: boolean,
): string {
  const state = menu.empty();
  // Replay the persisted flat values through each option's own apply so the
  // render reads the same state the dispatch writes.
  for (const option of menu.options) {
    const value = persisted[option.value];
    if (typeof value !== "string") continue;
    try {
      option.apply(state, value);
    } catch {
      // A value the option no longer accepts keeps the default render.
    }
  }
  const lines = [menu.title ?? `${menu.name}: ${menu.description}`];
  if (path !== undefined) {
    lines.push(
      exists === false
        ? `Config (no file yet, created on first write): ${path}`
        : `Config: ${path}`,
    );
  }
  for (const option of menu.options) {
    const accepts = option.accepts ?? [];
    lines.push(
      `  ${option.value}: ${option.show(state)}${accepts.length > 0 ? `  (${accepts.join(" | ")})` : ""}`,
    );
  }
  const overrides = activeEnvOverrides(menu);
  if (overrides.length > 0) {
    lines.push(
      `Env overrides active: ${overrides.map((o) => `${o.key} (${o.name} overrides)`).join(", ")}`,
    );
  }
  return lines.join("\n");
}

/** Completion items: the control words plus one per option, filtered by prefix. */
export function menuCompletions<State>(
  menu: MenuSpec<State>,
  argumentPrefix: string,
): MenuCompletionItem[] | null {
  const prefix = argumentPrefix.trim().toLowerCase();
  const items: MenuCompletionItem[] = [
    {
      value: "status",
      label: "status",
      description: "Show the effective settings",
    },
    { value: "help", label: "help", description: "Show the option list" },
    ...menu.options.map((option) => ({
      value: option.value,
      label: option.label,
      description: `set: ${(option.accepts ?? []).join(" | ") || "(value)"}`,
    })),
  ];
  const filtered = items.filter((item) => item.value.startsWith(prefix));
  return filtered.length > 0 ? filtered : null;
}

/**
 * The persisted flat object of a menu file, or undefined when it is not valid JSON.
 */
function readMenuState(resolved: ResolvedMenuFile): MenuState | undefined {
  if (!resolved.exists) return {};
  if (resolved.raw === undefined) return undefined;
  if (resolved.raw.trim().length === 0) return {};
  try {
    const parsed = JSON.parse(resolved.raw) as unknown;
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return undefined;
    }
    return parsed as MenuState;
  } catch {
    return undefined;
  }
}

/** The default store: the framework's own flat `<command>-menu.json`. */
function menuFileStore<State>(menu: MenuSpec<State>): MenuStore {
  return {
    read(workspaceRoot, agentDir) {
      const resolved = resolveMenuFile(menu, workspaceRoot, agentDir);
      if (resolved.refused !== undefined) {
        return {
          path: resolved.path,
          exists: true,
          values: undefined,
          message: `The menu file at ${resolved.path} is not a writable file inside the workspace; nothing was written.`,
        };
      }
      return {
        path: resolved.path,
        exists: resolved.exists,
        values: readMenuState(resolved),
      };
    },
    write(workspaceRoot, _agentDir, key, value) {
      const resolved = resolveMenuWrite(menu, workspaceRoot);
      if (resolved.refused !== undefined) {
        return {
          ok: false,
          message: `The menu file at ${resolved.path} is not a writable file inside the workspace; nothing was written.`,
        };
      }
      if (resolved.exists && resolved.raw === undefined) {
        return {
          ok: false,
          message: `The menu file at ${resolved.path} could not be read; nothing was written.`,
        };
      }
      const persisted = readMenuState(resolved);
      if (persisted === undefined) {
        return {
          ok: false,
          message: `The menu file at ${resolved.path} is not valid JSON; fix it by hand before using /${menu.name}.`,
        };
      }
      const next = { ...persisted, [key]: value };
      const body = JSON.stringify(next, null, "\t") + "\n";
      try {
        mkdirSync(dirname(resolved.path), { recursive: true });
        writeFileSync(resolved.path, body, "utf8");
      } catch (error) {
        return {
          ok: false,
          message: `Could not write ${resolved.path} (${error instanceof Error ? error.message : String(error)}).`,
        };
      }
      return { ok: true, message: resolved.path };
    },
  };
}

/**
 * Validate `key value` against the option table and persist it in the menu's
 * store (the framework's own file when the spec declares no store). Never
 * throws: failures come back as `{ ok: false, message }`.
 */
export function setMenuValue<State>(
  menu: MenuSpec<State>,
  workspaceRoot: string,
  agentDir: string | undefined,
  key: string,
  value: string,
): StepResult {
  const option = menu.options.find((candidate) => candidate.value === key);
  if (option === undefined) {
    return {
      ok: false,
      message: `Unknown key "${key}". Known keys: ${menu.options.map((o) => o.value).join(", ")}. ${menuLine(menu)}`,
    };
  }
  const accepts = option.accepts ?? [];
  if (accepts.length > 0 && !accepts.includes(value)) {
    return {
      ok: false,
      message: `Invalid value "${value}" for ${key}. Expected: ${accepts.join(" | ")}.`,
    };
  }

  const store = menu.store ?? menuFileStore(menu);
  const written = store.write(workspaceRoot, agentDir, key, value);
  if (!written.ok) return written;
  const state = menu.empty();
  option.apply(state, value);
  return {
    ok: true,
    message: `${key} = ${option.show(state)} — written to ${written.message}`,
  };
}

/**
 * Dispatch one argument string: `status`/`show` (or empty) renders the
 * status, `help` prints the usage and option list, `<option> <value>`
 * persists the value through the option's own validation.
 */
export async function runMenu<State>(
  menu: MenuSpec<State>,
  args: string,
  options: { workspaceRoot?: string; agentDir?: string } = {},
): Promise<MenuResult> {
  const workspaceRoot = options.workspaceRoot ?? process.cwd();
  const agentDir = options.agentDir ?? (await getAgentDir());
  const tokens = args.trim().split(/\s+/).filter(Boolean);
  if (
    tokens.length === 0 ||
    ["status", "show"].includes(tokens[0]!.toLowerCase())
  ) {
    const store = menu.store ?? menuFileStore(menu);
    const read = store.read(workspaceRoot, agentDir);
    if (read.values === undefined) {
      return {
        ok: false,
        message:
          read.message ??
          `The settings at ${read.path} could not be read; nothing was written.`,
        level: "warning",
      };
    }
    return {
      ok: true,
      message: menuStatus(menu, read.values, read.path, read.exists),
      level: "info",
    };
  }
  if (["help", "-h", "--help"].includes(tokens[0]!.toLowerCase())) {
    return { ok: true, message: menuHelp(menu), level: "info" };
  }
  if (tokens.length !== 2) {
    return {
      ok: false,
      message: `Expected "<option> <value>". ${menuLine(menu)}`,
      level: "warning",
    };
  }
  const result = setMenuValue(
    menu,
    workspaceRoot,
    agentDir,
    tokens[0]!.toLowerCase(),
    tokens[1]!.toLowerCase(),
  );
  return {
    ok: result.ok,
    message: result.message,
    level: result.ok ? "info" : "warning",
  };
}
