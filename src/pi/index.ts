/**
 * The pi coding-agent namespace: adapters that wire the core onto the
 * `@earendil-works/pi-coding-agent` ExtensionAPI (commands, tools, provider
 * registration). Populated as the first provider package migrates; consumed
 * via `pi-provider-core/pi`.
 */

export {
  registerDebugCommand,
  type DebugCommandDeps,
} from "../core/debug-command.ts";
export { registerUsageCommand } from "../core/usage.ts";
export {
  registerSettingsCommand,
  type SettingsCommandOptions,
} from "../core/settings-command.ts";
export { registerGpuCommand } from "../core/command.ts";
export { registerGpuShellGuard } from "../core/shell-guard.ts";
export {
  gpuToolsEnabled,
  gpuToolsEnvNames,
  GPU_TOOLS_SUFFIX,
  GPU_MCP_SUFFIX,
} from "../core/gate.ts";
export { mediaToolsEnabled } from "../core/media-gate.ts";
