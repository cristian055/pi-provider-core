# Log — 04-registro-catalogo

## Bootstrap

- 2026-12-25 — Packet created after the fused design+plan pass: pre-spec
  (2026-12-25-registro-catalogo.md), unit doc (SPEC.md with triage block),
  decisions D1–D4 (owner chat form, 4/4), ROADMAP § Fixes row 04 registered.
  Branch `fix/15-registro-catalogo` @ f35cd779. Owner answered the relay seam
  (D4): relay legs. Baton: `Draft — awaiting approval`, `Legs: none → 1`,
  `Phase: P1`. Legs planned: 3 = P1, P2, coherence review.

## Leg 1

- 2026-12-25 — Dispatched by the conductor after the owner's D4 (relay legs);
  packet PASS, leg 1 reference resolved (tier cheap →
  qdiv0/subscription:deepseek/deepseek-v4.1-flash-1214, thinking off,
  transport pi-web bridge). The leg appends its own entry here — phase P1
  (RED contract suite `test/catalog-registration.test.ts` + GREEN
  implementation per D1–D3, changeset fragment), commit, checks, handoff to
  leg 2 (P2).
- 2026-12-25 — Leg 1 (P1) done, commit 8304cac1. Contract suite written
  RED-first (AC1 4 cases fail with `no catalog adapter installed`; AC2 clear
  hook case fails; AC3/AC4 type-level pins fail), then GREEN: registry
  resolves adapter → access through a resolver wired by `catalog-access.ts`
  at module evaluation (type-only import keeps the runtime graph acyclic),
  `CatalogMeta.fetchedAt: string | null` with the debug report rendering it
  verbatim (null = honest no-date), `nonChatModelIds` declared as
  `Readonly<Record<string, string>>` and `NON_CHAT_MODEL_IDS()` invokes the
  installed accessor (the old accessor read the function object as an object
  and returned `{}`). Bench fixtures updated to the record shape (typecheck).
  One changeset fragment `.changesets/2026-12-25-fix-15-registro-catalogo.md`.
  Checks: `bun test test/catalog-registration.test.ts` exit 0 (14/0);
  `bun run check` exit 0 (99 pass / 0 fail, 13 files; `✓ No type errors in 144
  files`); `unit-doc validate` ok; `phase-lint` PASS (P1 6/6, P2 6/6);
  `bun fmt --check` reports 2 pre-existing docs files needing formatting
  (docs/ROADMAP.md, docs/features/04-registro-catalogo/SPEC.md; untouched by
  P1 — formatting them would dirty the unit doc, flagged for P2/coherence).
  Unit doc: obligations O1–O4, O6 verified, E1–E7 appended, P1 DONE.
  Handoff to leg 2 (P2: regression settle + fmt + phase-lint).

## Leg 2

- 2026-12-25 — Leg 2 (P2, regression settle) done, commit ddf6db87 (code head unchanged at 8304cac1). Ran the settle gate at the unit head: `bun run check` exit 0 (99 pass / 0 fail across 13 files; `✓ No type errors in 144 files` — AC5 holds, unit 03's manifest-contract suite passes unchanged), `bun fmt --check` exit 0 (`All 121 files are formatted`) after formatting the two files P1 had flagged (docs/ROADMAP.md and the unit doc — table alignment only, no content change), `phase-lint` PASS (P1 6/6, P2 6/6), `unit-doc validate` ok. No source change was needed: P1's implementation already satisfies the settle gate. Unit doc: obligation O5 verified, P2 DONE, E8–E11 appended, next pointer refreshed. Baton: `Legs: 2 → 3`, `Phase: done`, `Review: pending`.
- Transport for the leg-3 dispatch: pi-web bridge present (`auto: bridge present`), packet PASS. `relay check` prints `dispatch: unresolved — $.commands.review-change: the strong tier's route is not configured`, so the dispatch tool would hold no model reference for the leg; that is a routing-configuration fact, not a packet fault, and the leg-3 dispatch must carry its own resolved reference if the tool cannot resolve one itself.
- Handoff to leg 3: coherence review (fresh context) + close-out ladder. The finish line is the unit doc's AC1–AC5 with the review gate satisfied; the ladder is the leg-3 final duty (push, PR `Closes #15`, receipt at head, `relay check` PASS, `State: Complete`).
- 2026-12-25 — Leg 3 dispatched on transport: pi-web (auto: bridge present)
