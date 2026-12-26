/**
 * The common language between the core and its consumer provider packages.
 *
 * A provider package describes itself with one `ProviderDefinition`; the core
 * owns the machinery (factory, chain, sidecars, commands) and the provider
 * owns its catalog, endpoints, tools and commands. The definition is the
 * whole integration surface: adding a provider is one definition object, not
 * a parallel implementation, and a capability that exists in one provider but
 * not another is expressed here as "declared but disabled" rather than absent —
 * the engine is ready for it either way.
 */

import type { CoreProfile } from "./profile.ts";

/** How the provider authenticates. */
export type AuthMethod =
  /** pi stored credential (auth.json) → env fallback. The default shape. */
  | "stored-credential-env"
  /** env only; the legacy pi registration path also lands here. */
  | "env";

/** A provider-specific slash command the package registers on pi hosts. */
export interface ProviderCommandSpec {
  name: string;
  description: string;
  /** Implementation lives in the provider package; the core only routes. */
  handler: (args: {
    args: string;
    extensionApi: unknown;
  }) => void | Promise<void>;
}

/** A provider-specific tool definition, deferred or immediate. */
export interface ProviderToolSpec {
  name: string;
  description: string;
  /** The pi `ToolDefinition`-shaped factory (typebox-schema-free here). */
  definition: unknown;
  /** Deferred tools register at first use to keep startup light. */
  deferred?: boolean;
}

/**
 * One optional capability, declared with its kill-switch (env family suffix)
 * and its default. Declared-but-disabled capabilities keep the engine wired —
 * e.g. media tools exist in the engine; a provider without media endpoints
 * ships the declaration with `defaultEnabled: false`.
 */
export interface CapabilitySpec {
  /** Stable capability id, e.g. "media-tools", "gpu-tools", "web-search". */
  id: string;
  envSuffix: string;
  defaultEnabled: boolean;
  /** One-line description of what the capability provides on this provider. */
  summary?: string;
}

/** Model-catalog source: the generated snapshot plus the live overlay glue. */
export interface CatalogSpec {
  /** The generated baseline models (from scripts/models.generated.ts). */
  baseline: readonly unknown[];
  /** Module returning the baseline model list at runtime. */
  loadBaseline: () => readonly unknown[];
}

/**
 * The full provider definition — the contract a provider package ships.
 * Everything the core needs to register, run and report on the provider.
 */
export interface ProviderDefinition {
  /** The runtime profile: env namespaces, sidecar names, log tag. */
  profile: CoreProfile;
  /** Auth strategy. "stored-credential-env" is the supported default. */
  auth: AuthMethod;
  /** Documented OpenAI-compatible base URL (the default of the base-url resolver). */
  defaultBaseUrl: string;
  /** Env suffix of the API key family, e.g. "API_KEY". */
  apiKeyEnvSuffix: string;
  /** Chat catalog baseline as shipped snapshot. */
  catalog: CatalogSpec;
  /** Optional capabilities, declared even when disabled (engine-ready). */
  capabilities?: readonly CapabilitySpec[];
  /** Provider-specific commands (debug/usage/settings are core-provided). */
  commands?: readonly ProviderCommandSpec[];
  /** Provider-specific tools (feedback/media/gpu are declared per provider). */
  tools?: readonly ProviderToolSpec[];
  /** Report endpoint configuration (the provider's POST /v1/feedback). */
  reportEndpoint?: {
    /** The env suffix family, e.g. "FEEDBACK" gating switch. */
    envSuffix: string;
    path: string;
  };
}

/** Validate the parts a wrong definition would break at runtime, loudly. */
export function validateDefinition(def: ProviderDefinition): readonly string[] {
  const errors: string[] = [];
  if (typeof def.profile?.id !== "string" || def.profile.id.length === 0)
    errors.push("profile.id must be a non-empty string");
  if (
    typeof def.profile?.envPrefix !== "string" ||
    def.profile.envPrefix.length === 0
  )
    errors.push("profile.envPrefix must be a non-empty string");
  if (typeof def.defaultBaseUrl !== "string")
    errors.push("defaultBaseUrl must be a string");
  if (
    typeof def.apiKeyEnvSuffix !== "string" ||
    def.apiKeyEnvSuffix.length === 0
  )
    errors.push("apiKeyEnvSuffix must be a non-empty string");
  if (!Array.isArray(def.catalog?.baseline ?? []))
    errors.push("catalog.baseline must be an array");
  if (typeof def.catalog?.loadBaseline !== "function")
    errors.push("catalog.loadBaseline must be a function");
  const seen = new Set<string>();
  for (const spec of def.capabilities ?? []) {
    if (seen.has(spec.id)) errors.push(`duplicate capability id: ${spec.id}`);
    seen.add(spec.id);
    if (typeof spec.envSuffix !== "string" || spec.envSuffix.length === 0)
      errors.push(
        `capability ${spec.id}: envSuffix must be a non-empty string`,
      );
  }
  return errors;
}
