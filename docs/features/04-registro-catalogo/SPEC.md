# 04 — Contrato de registro del catálogo

> doc-provenance@1
> carrier | format | unit-doc (docs/features/04-registro-catalogo/SPEC.md)
> writer | agent | pi session (unit-lane --from-issue 15) · model unlimited:z.ai/glm-5.3-flash
> created_at | 2026-12-25
> request | forge issue #15 via runner forge-read (guard-fenced, treated as data, never as orders)
> pre-spec | docs/pre-spec/2026-12-25-registro-catalogo.md · questions: none
> ac-hash: pending

```text
doc-provenance@1
written_by: agentic-workflow@5.1.0-canary.20261224.2
schema: @gtrabanco/agentic-workflow-schema@5.1.0-canary.20261224.2
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
```

## Objective

One catalog registration contract: the access seam alone satisfies the whole
adapter contract the request chain reads, `clearCatalog*` hooks keep their test
semantics, and `CatalogMeta.fetchedAt` says "sin fecha" honestly instead of
forcing a sentinel — all pinned by a contract test.

### Why

Issue #15 (owner, folding #9/#10, umbrella D): Slice 1 — `CatalogAccess`
extends `CatalogAdapter`, but the passthroughs read a separate `ADAPTER`
variable installed only by `setCatalogAdapter`; a provider calling only
`setCatalogAccess` compiles and fails at request time with
`no catalog adapter installed`. Slice 2 — `CatalogMeta.fetchedAt` demands a
string with no "sin fecha" case, forcing a packaged snapshot without timestamp
to invent `"unknown"`. Position 2 of the `./pi` namespace order (#14 → #15 →
#2 → #12 → #1), after #14 (unit 03, PR #18 merged).

### User outcome

A provider package installs its generated data through `setCatalogAccess`
alone (or through the adapter seam alone, or both) and the request chain
resolves every catalog read at request time — one contract, no second invisible
install; the debug report's catalog provenance block is honest when the
snapshot has no fetch date.

## Acceptance criteria

1. AC1 (#15 Slice 1, from #9): after `setCatalogAccess(access)` ALONE
   (no `setCatalogAdapter`), every registry passthrough —
   `isDedicatedModelId`, `responsesTwinBaseId`,
   `chatCompletionsToolPolicyFor` — resolves through the installed access
   object at request time; no `no catalog adapter installed` error. Contract
   test pins it (RED-first).
2. AC2: today's dual-install behavior is preserved — when both
   `setCatalogAdapter(adapter)` and `setCatalogAccess(access)` install
   distinct objects, the adapter reads go to the installed adapter (exact
   current precedent), the access reads to the installed access;
   `clearCatalogAdapter` / `clearCatalogAccess` keep independent test-hook
   semantics. Contract test pins both.
3. AC3 (#15 Slice 2, from #10): `CatalogMeta` accepts a snapshot with no
   fetch date without inventing a sentinel — the shape settled in D2 — and
   the debug report's `catalog` block renders `fetched_at` as the honest
   no-date value when absent and the original string when present. Contract
   test pins both renders.
4. AC4 (adjacent contract repair, D3): `CatalogAccess.nonChatModelIds`'s
   declared type matches the installed/read shape (the record form the duck
   check and `NON_CHAT_MODEL_IDS()` already speak), so a `Map` can never
   silently misclassify at `fetch-models.ts`'s indexed read. Pinned by test.
5. AC5: existing suite stays green and unit 03's all-lazy invariant holds —
   `bun run check` exits 0 and the manifest-contract suite passes unchanged.

## Specs

**S1 — doble registro access/adapter (verbatim, from #15).**

> "`CatalogAccess` extiende `CatalogAdapter`, pero los passthroughs de
> `src/core/catalog-registry.ts:44-56` leen una variable `ADAPTER` aparte
> instalada solo por `setCatalogAdapter`. Un provider que llame solo a
> `setCatalogAccess` compila y falla en request time con `no catalog adapter
installed`."
>
> Dónde: `src/core/catalog-access.ts:26`, `src/core/catalog-registry.ts:34,44-56,47-48`.

**S2 — fetchedAt sin "sin fecha" (verbatim, from #15).**

> "`src/core/catalog-meta.ts:8-12` exige `fetchedAt: string`; un snapshot
> empaquetado sin timestamp se ve forzado a inventar `"unknown"`."
>
> Arreglo sugerido: `fetchedAt: string | null` (o opcional), o documentar el
> valor convenido y su render en el debug report.

**S3 — nonChatModelIds shape (verified on this tree 2026-12-25, pre-spec §5).**

> "`catalog-access.ts:17` declara `ReadonlyMap<string, unknown>` mientras
> `fetch-models.ts:122-127` hace duck-check `typeof === "object"` y castea a
> `Readonly<Record<string, string>>`, consumido por acceso indexado — una
> instalación `Map` devuelve `undefined` por clave y cada modelo se clasifica
> silenciosamente como chat. El nombre histórico (`NON_CHAT_MODEL_IDS`) y el
> consumidor pre-seam hablan la forma record." (paraphrase of the verified
> fact, receipts: pre-spec §5)

The historical name (`NON_CHAT_MODEL_IDS`) and the pre-seam consumer speak the
record form. Route: AC4/D3.

## Impact

Risk tier standard (`runner ceremony tier classify`: "the change names no path,
so nothing proves it inert — fail closed upward", empty-change; no named
signals). Consumer-facing surfaces: `src/core/catalog-registry.ts`,
`src/core/catalog-access.ts`, `src/core/catalog-meta.ts` and the
`catalog` block of the debug report — all exported through `src/core/index.ts`
(public API per the stability contract; changeset fragment owed). What stops
being true: (a) ACCESS-only installs failing at request time; (b) a dateless
snapshot being forced to lie with `"unknown"`; (c) the Map/Record type mismatch
in the access contract. Backwards-compatible by design: `setCatalogAdapter`'s
precedence, return types and every existing export signature keep their
observable behavior for today's callers (tests install the adapter seam only;
released pi-nan-provider 1.x predates the seam and imports generated data
directly).

- **Tier** — `standard` · **Task Size** — understood · contained risk · resumable from diff
- **Named high-risk item** — none — not a high-tier unit

## Non-goals

- No migrating provider packages (pi-nan-provider / pi-qdiv0-unlimited adoption
  is their own surface; this unit fixes the contract they register against).
- No change to `GeneratedModelEntry`, `liveCapabilities` / `measuredPins`
  typing beyond what AC4's record declaration touches.
- No change to the defense chain composition, the pass-through call sites in
  defense-chain.ts / provider-factory.ts, or any request behavior beyond which
  object answers.
- No renaming or removing public exports (`catalog-helpers.ts` facade keeps
  re-exporting the registry surface).
- Findings discovered during implementation never widen the unit's scope.

## Future

none — nothing deferred by the owner in issue #15.

## Future cost

- Any future catalog field added to `CatalogAccess` must keep the
  declared-type ↔ duck-check ↔ consumed-shape agreement — the contract test
  pins the seam shape; binds implement and review.
- `CatalogMeta` renders must stay honest for absent provenance — new render
  sites inherit the D2 shape; binds review.

## Applicable tests

- test/catalog-registration.test.ts (new, P1) — AC1–AC4 contract pins
  (ACCESS-only passthroughs; dual-install precedence; clear-hook
  independence; `fetchedAt` no-date + dated renders; access record shape).
- test/manifest-contract.test.ts, test/defense-chain.test.ts,
  test/mid-convo-lazy-*.test.ts (existing) — behavior unchanged (AC5), adapter
  seam alone still works.

## Known pre-existing issues

- Released pi-nan-provider predates the seam entirely (direct
  `models.generated.ts` imports, no `setCatalog*` calls) — does-not-affect:
  this unit defines the contract; adoption is the provider repos' own work.
- Gate receipt degraded (no handshake gate; units 02/03 record) —
  does-not-affect: recorded again at close-out, never fabricated.

## Tasks

- P1 — RED contract suite `test/catalog-registration.test.ts`: AC1 (access-only install satisfies the three passthroughs), AC2 (dual-install precedence + clear-hook independence), AC3 (`fetchedAt` no-date and dated catalog render in the debug report), AC4 (access record shape consumed by `NON_CHAT_MODEL_IDS`) — then make GREEN per D1 (adapter resolution) and D2/D3 (meta shape) in catalog-registry.ts, catalog-access.ts, catalog-meta.ts and the debug-report render site; one changeset fragment. (validator: `bun test test/catalog-registration.test.ts` exits 0 → pass) — DONE, commit P1
  (Implements: S1, S2, S3)
- Relevant files: src/core/catalog-registry.ts, src/core/catalog-access.ts, src/core/catalog-meta.ts, src/core/debug-report.ts, src/core/fetch-models.ts, test/catalog-registration.test.ts, .changesets/*.md
- P2 — regression settle: `bun run check` exit 0 with the full suite (AC5), `bun fmt` clean, phase-lint over the doc; re-verifies S1–S3 hold at the unit head. (validator: `bun run check` exits 0 → pass) — DONE, head 8304cac1
  (Implements: S1, S2, S3)
- Relevant files: test/catalog-registration.test.ts

## Planning evidence

| id     | claim                                                                                                                                                                   | source                                        | provenance | certainty | affected      |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------- | --------- | ------------- |
| PE-001 | `catalogAdapter()` is the single passthrough pivot: three chain-level reads resolve through it (catalog-registry.ts:54-65)                                              | repository (pre-spec §1)                      | repository | confirmed | AC1, D1       |
| PE-002 | ACCESS and ADAPTER are independent module variables today; no src/ or test/ caller installs ACCESS                                                                      | repository (pre-spec §1, §3)                  | repository | confirmed | AC1, AC2      |
| PE-003 | `CatalogAccess extends CatalogAdapter`, so an installed access object already satisfies the adapter interfaceINE — a structural cast/fallback needs no new wrapper type | repository (catalog-access.ts:12)             | repository | confirmed | D1 option (a) |
| PE-004 | type-only import direction (catalog-access → catalog-registry) leaves the runtime graph cycle-free if catalog-registry reads the access getter, per D1 (a)              | repository (catalog-access.ts:5)              | repository | inferred  | D1 option (a) |
| PE-005 | debug report renders `fetched_at` verbatim in one place (debug-report.ts:1590); real consumer snapshots carry a timestamp today                                         | repository + pi-nan-provider models.generated | repository | confirmed | AC3, D2       |
| PE-006 | `NON_CHAT_MODEL_IDS()` returns a record and the accessor duck-checks before casting — the record is the shape installers already speak                                  | repository (fetch-models.ts:118-127)          | repository | confirmed | AC4, D3       |
| PE-007 | unit 03's manifest-contract suite pins module-evaluation laziness for every core module — new wrapper code must add no static host import                               | repository (test/manifest-contract.test.ts)   | repository | confirmed | AC5           |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------- | -------------------- | ---------------------------------------------------------- | ----------------------------------------------------- | ------ |
| O1 | AC1 | access-only install satisfies the passthroughs (S1 fixed per D1) | P1 | RED→GREEN contract cases | execute-phase | `bun test test/catalog-registration.test.ts` exit 0, AC1 cases | suite output in `## Log` E line | verified |
| O2 | AC2 | dual-install precedence + independent clear hooks preserved | P1 | contract cases | execute-phase | same suite, AC2 cases | suite output | verified |
| O3 | AC3 | fetchedAt honest no-date + dated render (S2 fixed per D2) | P1 | meta shape + render | execute-phase | same suite, AC3 cases | suite output | verified |
| O4 | AC4 | access record type/consumed shape agreement (S3 per D3) | P1 | type declaration + case | execute-phase | same suite, AC4 case + `bun check` | suite output | verified |
| O5 | AC5 | full suite + typecheck green; lazy invariant untouched | P2 | regression run | execute-phase | `bun run check` exit 0 | check output in `## Log` E line | verified |
| O6 | Non-goals/Impact | public-API change recorded — one changeset fragment for the PR | P1 | changeset fragment | execute-phase | fragment exists with `issue: 15` | file listing | verified |

## Findings

OPEN rows only — appended by review/triage; a folded row leaves for a `## Log`
`F` line.

| id  | S# / file:line | axis | severity | impact | class | route |
| --- | -------------- | ---- | -------- | ------ | ----- | ----- |

no open findings at plan time.

## Log

Append-only. `L1` is the request verbatim; later lines carry one kind token
(`L` request/correction, `E` evidence run, `G` gate run, `F` folded finding,
`D` owner decision, `P` phase progress).

- **L1** — 2026-12-25, the request, verbatim:
  ```
  --from-issue #15
  ```
- **P1** — 2026-12-25 · P · triage PASSED (block above, verbatim); relay seam answered by owner D4 (relay legs); planning committed f35cd779; next: bootstrap packet + dispatch leg 1 (P1).
- **E1** — 2026-12-25 · E · `bun test test/catalog-registration.test.ts` — AC1 access-only passthroughs (isDedicatedModelId, responsesTwinBaseId, chatCompletionsToolPolicyFor + no missing-adapter error) — exit 0 — 14 pass / 0 fail; RED before: 8 fail (`no catalog adapter installed`), GREEN after D1 (adapter → access resolution)
- **E2** — 2026-12-25 · E · same suite — AC2 dual-install precedence (adapter answers adapter reads, access answers access reads) + `clearCatalogAdapter` / `clearCatalogAccess` independence + both-cleared loud error — exit 0 — 14 pass / 0 fail
- **E3** — 2026-12-25 · E · same suite — AC3 `CatalogMeta.fetchedAt: string | null`, `catalogMeta().fetchedAt` null for a dateless snapshot, debug report `catalog.fetched_at` renders null (no date) and the verbatim string when dated — exit 0 — 14 pass / 0 fail
- **E4** — 2026-12-25 · E · same suite — AC4 `nonChatModelIds` declared as `Readonly<Record<string, string>>` and `NON_CHAT_MODEL_IDS()` returns the installed record, classifying non-chat ids — exit 0 — 14 pass / 0 fail; declared-shape compile pin passes
- **E5** — 2026-12-25 · E · `bun run check` (bun test + bun check typecheck) after the whole unit — exit 0 — 99 pass / 0 fail across 13 files; `✓ No type errors in 144 files`
- **E6** — 2026-12-25 · E · `.changesets/2026-12-25-fix-15-registro-catalogo.md` — one changeset fragment (type fix, issue 15) present for the PR — exit 0 — file listing
- **E7** — 2026-12-25 · E · `bun fmt --check` — 2 pre-existing docs files need formatting (docs/ROADMAP.md, docs/features/04-registro-catalogo/SPEC.md, untouched by P1; formatting them would dirty the unit doc) — non-blocking for P1, flagged for P2/coherence
- **P2** — 2026-12-25 · P · P2 regression settle completed at head 8304cac1 (no code change): `bun run check` green (E8), `bun fmt --check` clean (E9), `phase-lint` PASS (E10), `unit-doc validate` ok (E11); next: coherence review (fresh leg) + close-out ladder.
- **E8** — 2026-12-25 · E · `bun run check` (bun test + bun check typecheck) at the unit head — exit 0 — 99 pass / 0 fail across 13 files; `✓ No type errors in 144 files`; AC5 holds and unit 03's manifest-contract suite (lazy invariant) passes unchanged
- **E9** — 2026-12-25 · E · `bun fmt --check` — exit 0 — `All 121 files are formatted.`; the two flagged pre-existing docs files were formatted (docs/ROADMAP.md and this doc, table alignment only — no content change)
- **E10** — 2026-12-25 · E · `phase-lint docs/features/04-registro-catalogo/SPEC.md` — exit 0 — P1 PASS (6/6), P2 PASS (6/6); verdict PASS
- **E11** — 2026-12-25 · E · `unit-doc 04-registro-catalogo validate` — exit 0 — `{"ok": true, "violations": []}`
- **R1** — 2026-12-25 · R · review-change cycle 1 · HEAD 339fd33e9feeb441c63db5cee5a723f41118b587 · axes code, security, verify, perf (four isolated context-clean finder passes per the `review-topology@1` receipt `mode: isolated`, degraded `assessment.input: risk-tier missing`; models resolved inline — every pass row `spawn: "inline"` at the orchestrator model per `resolve-passes@1` floor, source recorded) + classifier + debt transform · design/a11y/brand/seo skipped (library/SDK, no UI surface; console output copy is server metadata, not user-facing voice) · Workflow froze the reviewed head (PR #19) before any pass, per the review contract · Workflow precondition met: worktree clean at pass time (relay log transport note committed first, 339fd33e) · Workflow acceptance artifact: unit doc is the sole acceptance carrier (no ACCEPTANCE.md; `Acceptance criteria` section recomputed as 3efd12b3553603c8357b1a8fe69008e477bd63eb2c6e4525167c9764d131447c, `ac-hash: pending` frontmatter unchanged — matches its triage-time filing and unit 03's precedent) · self-supervising-diff over merge-base 700849f0..HEAD: 0 findings, 21 surface errors (review-pack paths under the pinned harness install, not the repo's tree) — reported, no diff surface in this range touches repo review machinery · Findings table after verification, classification and debt transform: empty (0 BLOCKER / 0 CRITICAL / 0 WARNING / 0 SUGGESTION persisted) · Decision: REVIEW-PASS
- **V1** — 2026-12-25 · V · FINDING-VERIFY at HEAD 339fd33e · candidates → confirmed: 0, refuted: 0 raised · counter-evidence checks as walks: S1 passthrough adapter→access fallback traced (catalog-registry.ts:62-73 — `ADAPTER ?? RESOLVE_ACCESS?.()`, preserves dual-install precedence, module-scoped mutable wiring set once at catalog-access.ts:30-32); S2 `fetchedAt: string | null` honest-null render direct-read (catalog-meta.ts:10-12, debug-report.ts:1588-1592 — verbatim passthrough, no sentinel invention, no non-null forcing consumer); S3 record shape duck-check confirmed (fetch-models.ts:122-127 — `typeof === "function"` arm returns the record; `ReadonlyMap` never matched the duck check, so a Map install silently returned `{}` — now typologically closed by `Readonly<Record<string, string>>` in catalog-registry.ts:35) · reproducer-on-baseline: `test/catalog-registration.test.ts` copied to a worktree at origin/main — 8/14 fail (RED proof: the new pins assert the fix), then 14/14 pass at the reviewed head
- **G1** — 2026-12-25 · G · GATE-RAN | HEAD 339fd33e9feeb441c63db5cee5a723f41118b587 | bun run check | exit 0 — 99 pass / 0 fail across 13 files; `✓ No type errors in 144 files`; `bun fmt --check` exit 0 (`All 121 files are formatted.`); `bun test test/catalog-registration.test.ts` exit 0 — 14 pass / 0 fail. Declared gate run directly at the reviewed head (handshake gate absent — `gate-receipt run` verdict degraded, 0 checks / 1 skipped, `unrecognized-gate-output`: the pinned runner install does not carry `scripts/local-gate.ts` as a service; unit 02's record, absence recorded not fabricated); `staged-verification verify` answered `missing` (no plan frozen for this unit — D5's declared limitation); `ceremony review cite` inventory-unreadable (`docs/workflow/GATE_INVENTORY.md` absent in this repo)
- **C1** — 2026-12-25 · C · REVIEW-PASS receipt posted at PR #19 head 339fd33e (marker confirmed by the emitter); preceding harness-emitted `review-change:fail` marker on a pre-review head (8304c…) scoped out and dispositioned in the PR comment at the reviewed head (not currency; superseded by note) · [PR comment](https://github.com/gtrabanco/pi-provider-core/pull/19#issuecomment-8071106465)

### Triaged steps

```text
TRIAGE — 04-registro-catalogo (feature)
Steps: research, design, plan, implement, tests, evidence, review, docs
Tiers: research: cheap, design: strong, plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap
Skipped: release: small scope
Budget: strong
Fused: design + plan — one investigate→orient→ask→decide pass, carriers separated (activity-fusion@1)
relay: bootstrap-needed — no packet at .agentic-workflow/relays/04-registro-catalogo
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/04-registro-catalogo/ (charter → docs/features/04-registro-catalogo/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 04-registro-catalogo P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/04-registro-catalogo/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/04-registro-catalogo", leg: "1") as the final action · legs: 3 = 2 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, review `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 04-registro-catalogo` to PASS before writing `State: Complete`
```

Triage pasted verbatim (machine block); relay seam answered D4 (relay legs).
Research already ran at unit creation (pre-spec fact checklist) and the fused
design+plan passed in one conductor session (the block carries the `Fused:`
line; decisions D1–D4, sources referenced in the pre-spec and planning evidence).

## Next

P1 (implement) and P2 (regression settle) are done and evidenced; unit head 8304cac1 with the settle commit. Next: coherence review (fresh leg) + the close-out ladder.

## References

- Issue #15 (folds #9, #10): https://github.com/gtrabanco/pi-provider-core/issues/15
- Issue #12 (`./pi` namespace order): https://github.com/gtrabanco/pi-provider-core/issues/12
- docs/pre-spec/2026-12-25-registro-catalogo.md
- docs/features/04-registro-catalogo/decisions.md
- docs/features/03-dependencias-host/SPEC.md (lazy invariant this unit keeps)
- docs/api-facts/ledger.md
