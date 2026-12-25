/**
 * GPU-tools gate: the provider's settings command persists `gpuTools` in
 * the profile settings file; the resolved `GPU_TOOLS` name (primary) or the
 * legacy alias `GPU_MCP` overrides it for one session; default enabled. Hiding
 * applies on the next extension load or /reload, the same contract as media
 * tools.
 *
 * Credential note (corrected 2026-12-21): the GPU plane uses the SAME
 * personal key the provider package already resolves — measured: the API
 * key works for GPU resources, so there is no separate GPU credential and
 * the gate is the #120 toggle alone. A separate GPU-key requirement is
 * superseded.
 */

import { envFamilyName } from "./base-url.ts";
import {
  bridgeSource,
  readBridgeState,
  resolveBridgeEnabled,
  type BridgeSource,
} from "./provider-state.ts";

/** Env suffixes for the GPU-tools gate (profile-resolved names). */
export const GPU_TOOLS_SUFFIX = "GPU_TOOLS";
export const GPU_MCP_SUFFIX = "GPU_MCP";

export function gpuToolsEnvNames(): string[] {
  return [envFamilyName(GPU_TOOLS_SUFFIX), envFamilyName(GPU_MCP_SUFFIX)];
}

function envOverride(): { explicit: boolean; truthy: boolean } {
  for (const key of gpuToolsEnvNames()) {
    const raw = process.env[key];
    if (raw !== undefined && raw.trim() !== "") {
      const value = raw.trim().toLowerCase();
      return {
        explicit: true,
        truthy: value === "1" || value === "true" || value === "on",
      };
    }
  }
  return { explicit: false, truthy: false };
}

export async function gpuToolsEnabled(): Promise<boolean> {
  const env = envOverride();
  return resolveBridgeEnabled("gpuTools", env.explicit, env.truthy, true);
}

/**
 * Why the gate answered as it did: for the provider's status/gpu commands — the
 * message names the layer that blocked loading (the #120 toggle; there is no
 * credential layer since the 2026-12-21 correction).
 */
export async function gpuGateBlockReason(): Promise<string | undefined> {
  if (!(await gpuToolsEnabled())) {
    const source = await gpuToolsSource();
    return source === "env"
      ? `disabled by ${gpuToolsEnvNames().join("/")}`
      : `disabled by the provider's settings command (persisted gpuTools: ${await readBridgeState("gpuTools")})`;
  }
  return undefined;
}

export async function gpuToolsSource(): Promise<BridgeSource> {
  return bridgeSource("gpuTools", envOverride().explicit);
}
