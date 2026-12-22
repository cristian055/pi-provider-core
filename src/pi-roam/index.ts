/**
 * The pi-roam namespace: adapters for `@earendil-works/pi-roam` plugin
 * surfaces (server facets, worker request composition). The plumbing the
 * roam provider recycles today (sanitizer + guards + classifier chain) is
 * already exported from "./core"; this namespace adds the roam-specific
 * composition as pi-roam-nan-provider migrates.
 *
 * Key core pieces a roam worker composes (all under "./core"):
 *   - composeDefenseChain / wrapApiForStrictSanitization
 *   - openai-compat-sanitizer, reasoning-only-stream-guard,
 *     context-overflow-classifier (per-request state, no agent-dir dependency
 *     on the server side)
 */

export type {
  CatalogAdapter,
  ChatCompletionsToolPolicy,
} from "../core/catalog-registry.ts";
export {
  composeDefenseChain,
  wrapApiForStrictSanitization,
} from "../core/defense-chain.ts";
export type { DefenseChainOptions } from "../core/defense-chain.ts";
