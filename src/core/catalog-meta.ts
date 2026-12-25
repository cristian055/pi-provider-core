/**
 * Catalog metadata registry — the provider package installs the generated
 * snapshot's provenance block (source, fetchedAt, modelCount) at extension
 * load; the debug report renders it from here. The core never imports a
 * generated snapshot.
 */

export interface CatalogMeta {
  source: string;
  /** ISO timestamp of the snapshot fetch, or null when the snapshot carries no date. */
  fetchedAt: string | null;
  modelCount: number;
}

let META: CatalogMeta | undefined;

/** Install the catalog meta (provider package, at extension load). */
export function setCatalogMeta(meta: CatalogMeta): void {
  META = meta;
}

/** The installed meta or a loud error — the report is honest about provenance. */
export function catalogMeta(): CatalogMeta {
  if (!META) {
    throw new Error(
      "[pi-provider-core] no catalog meta installed: call setCatalogMeta() from the provider package",
    );
  }
  return META;
}
