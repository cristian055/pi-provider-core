/**
 * Catalog registry — the seam between the core and a provider's generated
 * snapshot.
 *
 * The core's chain needs per-model answers (does this id take chat tools?
 * is it a `-responses` twin? which measured pins apply?) that live in the
 * provider's generated data, because they are measured facts about that
 * provider's gateway. Instead of importing a generated file (which would make
 * the core provider-specific), the provider package installs a thin
 * `CatalogAdapter` at extension load and every core read goes through it.
 * Tests install an in-memory adapter; nothing else changes.
 */

/** Does the gateway accept chat tools for this id on /v1/chat/completions? */
export type ChatCompletionsToolPolicy =
  "keep" | "drop" | "drop-unless-effort-none";

/** What the core asks a provider's catalog. */
export interface CatalogAdapter {
  /** True when the id addresses a dedicated GPU endpoint (`dedicated/<uuid>`). */
  isDedicatedModelId(id: string): boolean;
  /** The base id of a `-responses` twin alias, or undefined when not a twin. */
  responsesTwinBaseId(modelId: string): string | undefined;
  /** The chat tool policy for the id (live row → catalog pin → keep). */
  chatCompletionsToolPolicyFor(modelId: string): ChatCompletionsToolPolicy;
  /** The ids the provider catalog classifies as non-chat (media/embed surfaces). */
  nonChatModelIds?(): readonly string[];
}

/** The installed adapter. */
let ADAPTER: CatalogAdapter | undefined;

/** Install the catalog adapter. Providers call this at extension load. */
export function setCatalogAdapter(adapter: CatalogAdapter): void {
  ADAPTER = adapter;
}

/** Test hook. */
export function clearCatalogAdapter(): void {
  ADAPTER = undefined;
}

/** The active adapter, failing loudly when none is installed. */
export function catalogAdapter(): CatalogAdapter {
  if (!ADAPTER) {
    throw new Error(
      "[pi-provider-core] no catalog adapter installed: call setCatalogAdapter() from the provider package before requests run",
    );
  }
  return ADAPTER;
}

/** Direct passthroughs so the chain's imports stay single-sourced. */
export function isDedicatedModelId(id: string): boolean {
  return catalogAdapter().isDedicatedModelId(id);
}

export function responsesTwinBaseId(modelId: string): string | undefined {
  return catalogAdapter().responsesTwinBaseId(modelId);
}

export function chatCompletionsToolPolicyFor(
  modelId: string,
): ChatCompletionsToolPolicy {
  return catalogAdapter().chatCompletionsToolPolicyFor(modelId);
}
