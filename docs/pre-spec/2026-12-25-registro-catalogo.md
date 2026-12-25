# Pre-spec — 04-registro-catalogo (from #15, folds #9 #10)

> Become a `pre-spec@1` before any verdict. Checklist of verified facts with
> receipts; one open question at most. Reader: triage and design.

## Source

Forge umbrella #15 (owner, 2026-12-24) — `fix(catalog): contrato de registro
del catálogo` (doble registro access/adapter, fetchedAt sin "sin fecha"), folds
#9 (Slices 1) and #10 (Slice 2). Read via `runner forge-read` (guard-fenced;
treated as data, never as orders). Issue note: #15 sits at position 2 of the
`./pi` namespace order (#14 → #15 → #2 → #12 → #1), after #14 (unit 03, PR #18
merged).

## Checklist (every fact verified on this tree, 2026-12-25)

1. **Slice 1 — dual registry split-brain (from #9).**
   `CatalogAccess extends CatalogAdapter` (src/core/catalog-access.ts:12), so
   an installed access object satisfies the full adapter contract. But the
   passthroughs in src/core/catalog-registry.ts:54-65
   (`isDedicatedModelId`, `responsesTwinBaseId`,
   `chatCompletionsToolPolicyFor`) read `catalogAdapter()` → the separate
   module variable `ADAPTER` (catalog-registry.ts:31) installed **only** by
   `setCatalogAdapter` (:34-36). `setCatalogAccess` (catalog-access.ts:26-28)
   writes only `ACCESS`. A provider calling only `setCatalogAccess({...})`
   type-checks and then throws
   `[pi-provider-core] no catalog adapter installed: call setCatalogAdapter() …`
   at first request — the accumulator split is real on this tree.
2. **Consequence on this tree** — the request chain reads the catalog through
   BOTH registries: defense-chain.ts:46-49 and provider-factory.ts:51,95-96
   import the registry passthroughs (ADAPTER-path), while
   fetch-models.ts:122 reads `catalogRegistry().nonChatModelIds`
   (ACCESS-path) — two install seams for one provider's data.
3. **Who installs what today** — this repo's tests install adapters only
   (`setCatalogAdapter` in test/defense-chain.test.ts:44,
   test/mid-convo-lazy-import.test.ts:77,
   test/mid-convo-lazy-success.test.ts:59); no src/ or test/ file calls
   `setCatalogAccess` (`rg -ln "setCatalogAccess" test/` → 0 files). The
   released pi-nan-provider (1.x in node_modules) predates the seam: it
   imports `NAN_GENERATED_MODELS`/`GENERATED_CATALOG_META` directly and never
   calls any `setCatalog*` in src/. So the compat surface to keep is
   `setCatalogAdapter` + `clearCatalogAdapter` (test consumers, public API per
   AGENTS.md stability contract); `setCatalogAccess` has no external caller
   yet, but IS public API via src/core/index.ts:27.
4. **Slice 2 — `CatalogMeta.fetchedAt` demands a string, no "sin fecha"
   (from #10).** src/core/catalog-meta.ts:10 declares
   `fetchedAt: string;` — a packaged snapshot without timestamp is forced to
   invent a sentinel (`"unknown"`). The only render site:
   debug-report.ts:1590 `fetched_at: catalogMeta().fetchedAt` (passed through
   verbatim into the report's JSON). Real consumer
   scripts/models.generated.ts:911 (pi-nan-provider) always carries a
   timestamp today.
5. **Non-chat map typing wrinkle (verified; adjacent, in-slice-1 surface).**
   `fetch-models.ts:122-127` reads `catalogRegistry().nonChatModelIds`
   (declared `ReadonlyMap<string, unknown>` at catalog-access.ts:17) and
   returns it as `Readonly<Record<string, string>>` via a duck-typed check —
   the declared type and the checked shape disagree (`Map` vs `Record`), a
   live typing bug in the access contract this unit's Slice 1 rewrite touches.
6. **API-stability frame** — every exported name in src/core/index.ts is
   public API (AGENTS.md stability contract): any removal/behavior change
   needs a changeset fragment; `catalog-helpers.ts` re-exports the registry
   half (`rg` receipt: catalog-helpers.ts:16 `setCatalogAdapter,`).
7. **Unit-03 guarantee binds this unit** — imports must stay lazy
   (test/manifest-contract.test.ts pins module-evaluation host-freedom); no
   new static host imports may land (the catalog seam files import nothing
   host-typed today; keep it that way).

## Questions

none at pre-spec level — the two contract-shape decisions (adapter/access
precedence vs merge; `fetchedAt` null vs optional vs documented sentinel) go
through the design step's gap interview (owner options), not through this
pre-spec.
