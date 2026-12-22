/**
 * Compatibility facade for the catalog registry. Provider packages may import
 * either path; the core's index re-exports the registry only.
 */

export type {
  ChatCompletionsToolPolicy,
  CatalogAdapter,
} from "./catalog-registry.ts";
export {
  catalogAdapter,
  chatCompletionsToolPolicyFor,
  clearCatalogAdapter,
  isDedicatedModelId,
  responsesTwinBaseId,
  setCatalogAdapter,
} from "./catalog-registry.ts";
