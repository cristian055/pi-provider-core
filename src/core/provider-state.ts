/**
 * Persisted toggles for this package's runtime surfaces, stored in pi's agent
 * dir (`~/.pi/agent/<provider>-provider.json` from the profile) so toggle and threshold changes
 * survive across sessions.
 *
 * Media resolution order:
 *   1. Explicit media-gate env var (any value, including 0 — one-session override).
 *   2. Persisted toggle written by the provider's settings command.
 *   3. Default: enabled.
 *
 * Reasoning-only breaker threshold resolves with the same
 * precedence: explicit `<PREFIX>_REASONING_BREAKER_THRESHOLD` env var → persisted
 * `reasoningBreakerThreshold` → default passed by the caller (2).
 *
 * Feedback drafting model is persisted as `feedbackModel`:
 * `inherit` (session model) or a catalog id; unset means the profile's
 * default feedback model.
 */

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAgentDir } from "@earendil-works/pi-coding-agent";

import { envFamilyName } from "./base-url.ts";
import { activeProfile } from "./profile.ts";

/** Persisted-toggle state file inside pi's agent dir (from the active profile). */
export function stateFile(): string {
  return activeProfile().settingsFile;
}

/** Default feedback-drafting model: unlimited on NaN (issue #119). */
/** Default feedback-drafting model: the provider sets it via its profile. */
export const DEFAULT_FEEDBACK_MODEL = () =>
  activeProfile().defaults?.feedbackModel ?? "qwen4-35b-a3b";
/** Setting value meaning "use the session's current model". */
export const FEEDBACK_MODEL_INHERIT = "inherit";

export interface ProviderState {
  /** Persisted enablement of the native media tools. */
  mediaMcp?: boolean;
  /** Persisted reasoning-only breaker threshold (issue #73); 0 disables it. */
  reasoningBreakerThreshold?: number;
  /** Persisted feedback drafting model: a catalog id or "inherit" (issue #119). */
  feedbackModel?: string;
  /** Persisted admission mode (issue #123): off, shadow or enforce. */
  admissionMode?: string;
  /** Persisted enablement of the native GPU tools (issue #120). */
  gpuTools?: boolean;
  /** Persisted block of direct `nan gpu` shell invocations (issue #120). */
  gpuShellBlocked?: boolean;
}

export type BridgeKey = keyof ProviderState;

export type BridgeSource = "env" | "persisted" | "default";

function stateFilePath(): string {
  return join(getAgentDir(), stateFile());
}

/**
 * Read the persisted state. Never throws: a missing or corrupted file yields
 * an empty state (defaults apply).
 */
export function readState(): ProviderState {
  try {
    const parsed = JSON.parse(
      readFileSync(stateFilePath(), "utf8"),
    ) as ProviderState;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/** Persist a patch over the current state. Creates the agent dir if needed.
 *
 * The write is crash-consistent (issue #91): the merged document lands in a
 * temp file in the same directory and is then renamed over the live path —
 * `renameSync` is atomic on the same filesystem, so a crash mid-write tears
 * the temp file, never `the profile settings file` (whose fail-open `readState`
 * would otherwise re-enable tools the user disabled). The read-merge and
 * the fail-open read are untouched.
 */
export function writeState(patch: Partial<ProviderState>): void {
  const path = stateFilePath();
  mkdirSync(join(path, ".."), { recursive: true });
  const merged = `${JSON.stringify({ ...readState(), ...patch }, null, "\t")}\n`;
  const temp = `${path}.${process.pid}.tmp`;
  writeFileSync(temp, merged);
  renameSync(temp, path);
}

/** Persisted value for the media surface; `undefined` = not persisted (default applies). */
export function readBridgeState(bridge: BridgeKey): boolean | undefined {
  const value = readState()[bridge];
  return typeof value === "boolean" ? value : undefined;
}

export function writeBridgeState(bridge: BridgeKey, enabled: boolean): void {
  writeState({ [bridge]: enabled });
}

/** Where the effective value comes from (for /nan-mcp status). */
export function bridgeSource(
  bridge: BridgeKey,
  envExplicit: boolean,
): BridgeSource {
  if (envExplicit) return "env";
  return readBridgeState(bridge) !== undefined ? "persisted" : "default";
}

/** Effective value: explicit env → persisted → default. */
export function resolveBridgeEnabled(
  bridge: BridgeKey,
  envExplicit: boolean,
  envTruthy: boolean,
  defaultValue: boolean,
): boolean {
  if (envExplicit) return envTruthy;
  return readBridgeState(bridge) ?? defaultValue;
}

/** Env var making the reasoning-only circuit-breaker threshold tunable (issue #73). */
export const REASONING_BREAKER_THRESHOLD_SUFFIX = "REASONING_BREAKER_THRESHOLD";

/** The env name: profile-historical name first. */
export function reasoningBreakerThresholdEnv(): string {
  return envFamilyName(REASONING_BREAKER_THRESHOLD_SUFFIX);
}

/**
 * Parse one threshold token: `0`/`off` disables the breaker, a positive integer
 * sets the consecutive-cut trip point. Anything else is invalid (`undefined`).
 */
function parseReasoningBreakerThresholdToken(raw: unknown): number | undefined {
  if (typeof raw === "number") {
    return Number.isSafeInteger(raw) && raw >= 0 ? raw : undefined;
  }
  if (typeof raw !== "string") return undefined;
  const value = raw.trim();
  if (value === "") return undefined;
  if (/^off$/i.test(value)) return 0;
  if (!/^\d+$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

/**
 * Resolve the reasoning-only breaker threshold for one provider build.
 * Precedence: explicit env → persisted `reasoningBreakerThreshold` → default.
 * An explicitly set but invalid env value falls back to `defaultThreshold`
 * (never to persisted state); a blank/absent env falls through to persisted.
 */
export function resolveReasoningBreakerThreshold(
  defaultThreshold: number,
  env: Record<string, string | undefined> = process.env,
): number {
  const envRaw = env[reasoningBreakerThresholdEnv()];
  if (typeof envRaw === "string" && envRaw.trim() !== "") {
    return parseReasoningBreakerThresholdToken(envRaw) ?? defaultThreshold;
  }
  const persisted = parseReasoningBreakerThresholdToken(
    readState().reasoningBreakerThreshold,
  );
  return persisted ?? defaultThreshold;
}

/** Persisted feedback model setting; absent/blank means the default. */
export function readFeedbackModelSetting(): string {
  const value = readState().feedbackModel;
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : DEFAULT_FEEDBACK_MODEL();
}

/** Persist the feedback model setting (catalog id or `inherit`). */
export function writeFeedbackModelSetting(value: string): void {
  writeState({ feedbackModel: value });
}

/** Persisted admission mode setting; absent/blank means the default applies. */
export function readAdmissionModeSetting(): string | undefined {
  const value = readState().admissionMode;
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : undefined;
}

/** Persist the admission mode setting (off, shadow or enforce). */
export function writeAdmissionModeSetting(value: string): void {
  writeState({ admissionMode: value });
}

/** Persisted GPU shell-block setting; `undefined` means not persisted (default allow). */
export function readGpuShellBlocked(): boolean | undefined {
  const value = readState().gpuShellBlocked;
  return typeof value === "boolean" ? value : undefined;
}

/** Persist the GPU shell-block setting (issue #120). */
export function writeGpuShellBlocked(blocked: boolean): void {
  writeState({ gpuShellBlocked: blocked });
}
