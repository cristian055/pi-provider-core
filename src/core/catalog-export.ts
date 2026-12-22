/**
 * Curated re-export facade for fetch-models: keeps the core's index free of
 * the catalog-registry name collisions while providers still get everything.
 */

export {
  applyOverlay,
  baselineModels,
  buildGeneratedCatalogMap,
  buildOverlayMap,
  DEFAULT_MODELS_TIMEOUT_MS,
  generatedCatalogMap,
  nanGeneratedModels,
  generatedCatalogMeta,
  mergeLiveWithGenerated,
  overlayGeneratedCapabilities,
  resetLiveCapabilities,
  resolveCatalog,
  setLiveCapabilities,
  toModel,
} from "./fetch-models.ts";
export type {
  CatalogSource,
  FetchModelsOptions,
  LiveModelCapabilities,
  OverlayEntry,
} from "./fetch-models.ts";
export type { GeneratedModelEntry } from "./catalog-entry.ts";
