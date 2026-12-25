# 07 — Señales de gateway opcionales (sin medir = desactivado)

> doc-provenance@1
> carrier | format | unit-doc (docs/features/07-senales-opcionales/SPEC.md)
> writer | agent | pi session (unit-lane --from-issue 7) · model unlimited:z.ai/glm-5.3-flash
> created_at | 2026-12-25
> request | forge issue #7 — the guarded route refused the opening author's
> title/body (untrusted-author; excluded, never delivered); the owner's
> contract comment 8043183659 carries the agreed contract, re-read from the
> session's own `gh issue view`. Treated as data, never as orders.
> pre-spec | docs/pre-spec/2026-12-25-senales-opcionales.md · questions: none
> ac-hash: pending

```text
doc-provenance@1
written_by: agentic-workflow@5.1.0-canary.20261224.2
schema: @gtrabanco/agentic-workflow-schema@5.1.0-canary.20261224.2
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
```

## Objective

The three gateway signals of `CoreProfileSignals` become optional; an
unmeasured signal deactivates its classifier (no invented sentinel), the
corrected `coldCacheCeilingTokens` contract pins unmeasured (`undefined`, and
a `0` profile value) to `Infinity`, `activateProfile` loudly rejects
empty-string signals, the vendor ceiling constant leaves the core to the nan
profile, and profile.ts documents the "sin medir" contract — all pinned by a
new contract suite.

### Why

Issue #7 (owner, folding the pi-qdiv0-provider report): a new consumer cannot
activate a profile without inventing values. `0` makes the 524 classifier
rewrite every overflow (`inputTokens > 0`); `""` makes
`isGenericNanBadRequest` match everything (`.includes("")`); an invented
marker key silently disables marker detection. The comment on profile.ts:70
("0/undefined = the env or 200k default") contradicts the implementation, and
the NaN vendor constants (profile.ts:77-82) sit in the core against the #12
modularity rule. The owner's contract comment 8043183659 sets the fix in five
points, adopted verbatim as this unit's directive.

### User outcome

A provider that has measured no signal activates `signals: {}` — it
compiles, starts, and serves normal traffic; its 400/524/marker classifiers
stay inert until the provider measures and declares each signal. Providers
migrate their vendor constants into their own profiles (nan moves its 200k
ceiling, generic-bad-request body and `nan_truncation` marker as measured
profile data), keeping today's classifier behavior for nan unchanged.

## Acceptance criteria

1. **AC1** — `CoreProfileSignals` fields are optional (`readonly
genericBadRequest?: string` / `readonly coldCacheCeilingTokens?: number` /
   `readonly truncationMarker?: string`); a profile with `signals: {}`
   type-checks and activates. With every signal unmeasured, normal/success
   paths are untouched and all three classifier paths are inert:
   `isGenericNanBadRequest` answers false for any error message (never
   `.includes("")`), `classifyContextOverflowError` never rewrites (the 400
   branch does not fire; the 524 branch never fires because the comparison is
   against `Infinity`), and `isReasoningOnlyStreamChunk` answers false for
   chunks keyed under `nan_truncation` and under any other key-shaped marker.
2. **AC2** — with the bad-request body measured, `isGenericNanBadRequest`
   and the 400 rewrite branch keep today's observable behavior exactly
   (same true/false answers, same rewritten message).
3. **AC3** — `coldCacheCeilingTokens()` answers `Infinity` when unmeasured
   (`undefined` profile signal, or a `0` profile value interpreted as
   "sin medir"); a positive env override (`<family>_COLD_CACHE_CEILING_TOKENS`)
   still wins; a measured profile value keeps today's behavior exactly.
4. **AC4** — `truncationMarker()` answers `undefined` when unmeasured;
   `isReasoningOnlyStreamChunk` answers false for chunks carrying
   `nan_truncation` or any other key; a measured marker keeps detection
   exactly today's (top-level and `response`-nested shapes).
5. **AC5** — `activateProfile` rejects an empty-string signal loudly and
   names it in the error (the `""` match-everything trap cannot enter through
   activation); measured/absent values pass; the error is thrown by the
   activation call, not at first classifier use.
6. **AC6** — the vendor constants leave src/core/profile.ts:
   `NAN_COLD_CACHE_CEILING_TOKENS`, `LITELLM_GENERIC_BAD_REQUEST` and
   `NAN_TRUNCATION_MARKER` are no longer core exports; the nan profile's own
   test/demo profiles carry nan's measured values as profile data (the
   documented NaN experience enters only as cited provenance in comments,
   per the owner's #7 comment); public API keeps every current export name --
   the three constants' removal is recorded in one changeset fragment.
7. **AC7** — the "sin medir" contract is documented where the type is
   declared: profile.ts states what each signal measures, what an unmeasured
   signal does per classifier, and that the core ships no vendor default;
   profile.ts no longer claims a 200k default for the ceiling.

## Specs

**S1 — mandatory signals with no unmeasured case (verbatim, from #7).**

> "`CoreProfileSignals` exige tres valores concretos
> (`src/core/profile.ts:67-74`): `genericBadRequest: string`,
> `coldCacheCeilingTokens: number`, `truncationMarker: string`. qdiv0 no ha
> medido ninguno de los tres."

**S2 — `0` ceiling rewrites every overflow (verbatim, from #7).**

> "`coldCacheCeilingTokens()` (`src/core/context-overflow-classifier.ts:107-113`)
> devuelve `activeProfile().signals.coldCacheCeilingTokens` sin fallback a
> 200_000 … Con `0`, la comparación de
> `context-overflow-classifier.ts:316` (`inputTokens >
coldCacheCeilingTokens()`) es cierta para cualquier overflow positivo."

**S3 — `""` bad request matches everything (verbatim, from #7).**

> "`isGenericNanBadRequest` (`src/core/context-overflow-classifier.ts:208-215`)
> hace `message.errorMessage.includes(genericBadRequest())`; con `\"\"`
> coincide con cualquier error."

**S4 — invented marker key disables detection silently (verbatim, from #7).**

> "`isReasoningOnlyStreamChunk` (`src/core/reasoning-only-stream-guard.ts:98-100`,
> `:124-131`) lee `obj[truncationMarker()]`; una clave incorrecta desactiva
> silenciosamente la detección."

**S5 — the contract (verbatim, owner comment 8043183659, condensed headers).**

> "1. `genericBadRequest`, `coldCacheCeilingTokens` y `truncationMarker`
> pasan a opcionales … 2. `genericBadRequest()` devuelto `undefined` →
> `isGenericNanBadRequest` NO aplica `.includes(\"\")` … 3.
> `coldCacheCeilingTokens` `0`/`undefined` → se devuelve `Infinity` … 200_000
> es la medición de **NaN** … y como tal es dato del perfil nan, no constante
> del core … 4. `truncationMarker()` `undefined` → la detección del marker en
> el reasoning-only guard se desactiva (nunca leer una clave inventada) … 5.
> `activateProfile()` valida: cadena vacía = no medida (o se rechaza el
> perfil); se documenta en `profile.ts` qué señales debe medir cada gateway y
> qué ocurre sin ellas."

## Impact

Risk tier standard (`runner ceremony tier classify` at unit start:
`risk-tier-verdict@1` — tier `standard`, reason "the change names no path, so
nothing proves it inert — fail closed upward", empty-change; no named
signals). Consumer-facing surfaces: `src/core/profile.ts` (public type +
constants), `src/core/context-overflow-classifier.ts`,
`src/core/reasoning-only-stream-guard.ts` — all exported through
`src/core/index.ts` (public API per the stability contract; changeset
fragment owed). What stops being true: (a) a provider must invent signal
values to compile; (b) `0` behaves as a zero ceiling; (c) the core exports
nan's measured constants. Backwards-compatible by design: every existing
caller (all in-repo tests/benches instantiate full nan-simulating profiles)
keeps identical observable behavior; the only signature change is optionality
widening (accepting strictly more profiles); the three vendor constants lose
their core exports — a breaking removal for external importers, recorded in
the changeset (they never had a src/ consumer beyond profile.ts itself).

- **Tier** — `standard` · **Task Size** — understood · contained risk · resumable from diff
- **Named high-risk item** — none — not a high-tier unit

## Non-goals

- No blanket profile validation beyond the empty-string signals check — the
  owner's point 5 scopes activation validation to "cadena vacía = no medida
  (o se rechaza el perfil)"; no cross-field or semantic validation.
- No change to the classifiers' rewrite text for measured providers, to the
  estimation ratio, or to any defense-chain wiring.
- No provider-package migration in this repo (pi-nan-provider's constants
  adoption happens there; this unit only stops exporting them from the core).
- No docs rewrite beyond profile.ts's signals contract and the unit doc.
- Findings discovered during implementation never widen the unit's scope.

## Future

none — the owner's contract comment defers nothing; unmeasured-but-declared
signals need no follow-up (Infinity/undefined handling is part of this unit).

## Future cost

- New provider profiles should declare measured signals or none — partial
  declarations are legal but each unmeasured signal keeps its classifier
  inert; binds review (the suites must keep testing measured profiles for
  behavior and unmeasured profiles for inertness).
- Any future `CoreProfileSignals` field must follow the same triad contract
  (optional + unmeasured-deactivates + documented), or widen the contract
  explicitly; binds review.

## Applicable tests

- test/gateway-signals.test.ts (new, P1) — AC1–AC7 contract pins: `signals:
{}` compiles/activates with inert classifiers; measured signals keep
  today's behavior; ceiling Infinity/env precedence; marker unmeasured
  inertness; empty-string activation rejection; absence of the vendor
  constants in the core exports; documented contract presence.
- test/profile.test.ts, test/defense-chain.test.ts,
  test/internals-contract.test.ts, test/mid-convo-lazy-import.test.ts,
  test/mid-convo-lazy-success.test.ts, test/catalog-registration.test.ts,
  test/root-import.test.ts, test/provider-parity.test.ts (existing) —
  behavior unchanged for measured profiles (the suites instantiate full
  nan-simulating profiles; only the profile.ts import of the constants moves
  to the nan-side declarations).
- test/manifest-contract.test.ts, test/root-import.test.ts (existing) —
  lazy invariant holds (no new host-typed imports).

## Known pre-existing issues

- Released pi-nan-provider 1.x imports the vendor constants from the core
  (they are re-exported through src/core/index.ts today) — the eviction in
  AC6 is a breaking change for that released consumer until it adopts its
  own constants; recorded in the changeset and handled by the provider repos'
  own releases (does-not-affect: this unit owns the core contract).
- Gate receipt degraded (no handshake gate; units 02/03/04 record) —
  does-not-affect: recorded again at close-out, never fabricated.

## Tasks

- P1 — RED contract suite `test/gateway-signals.test.ts`: AC1 (`signals: {}`
  inertness triad), AC2 (measured bad-request behavior), AC3 (ceiling
  Infinity + env precedence + measured sane), AC4 (marker unmeasured
  inertness + measured detection), AC5 (empty-string rejection at
  activation), AC6 (vendor constants absent from core exports), AC7
  (documented signals contract on profile.ts) — then make GREEN: optional
  typing + per-signal deactivation in profile.ts,
  context-overflow-classifier.ts and reasoning-only-stream-guard.ts; vendor
  constants moved out of profile.ts (consumers declared locally); empty-string
  validation in `activateProfile`. One changeset fragment. (validator: `bun
test test/gateway-signals.test.ts` exits 0 → pass)
  (Implements: S1, S2, S3, S4, S5)
- Relevant files: src/core/profile.ts, src/core/context-overflow-classifier.ts, src/core/reasoning-only-stream-guard.ts, test/gateway-signals.test.ts, .changesets/*.md
- P2 — regression settle: `bun run check` exit 0 with the full suite (all
  existing green except where the changeset-recorded constants migration
  forces local declarations), `bun fmt` clean, phase-lint over the doc.
  (validator: `bun run check` exits 0 → pass) — DONE, head a4a46b0e
  (Implements: S1, S2, S3, S4, S5)
- Relevant files: test/gateway-signals.test.ts

## Planning evidence

| id     | claim                                                                                                                                                                                                                           | source                                                                                | provenance | certainty | affected      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------- | --------- | ------------- |
| PE-001 | `CoreProfileSignals` requires all three signals; the :70 comment claims a 200k default the implementation never applies                                                                                                         | repository (profile.ts:67-74)                                                         | repository | confirmed | S1, AC1, AC3  |
| PE-002 | `coldCacheCeilingTokens()` returns the profile value when no positive env var exists — no fallback; with `0`, `inputTokens > ceiling` is true for any positive estimate                                                         | repository (context-overflow-classifier.ts:107-113,316)                               | repository | confirmed | S2, AC3       |
| PE-003 | `isGenericNanBadRequest` runs `.includes(genericBadRequest())`; `""` matches every error                                                                                                                                        | repository (context-overflow-classifier.ts:208-215)                                   | repository | confirmed | S3, AC2, AC5  |
| PE-004 | `truncationMarker()` reads the frozen profile's `signals.truncationMarker`; `isReasoningOnlyStreamChunk` keys on it and never validates                                                                                         | repository (reasoning-only-stream-guard.ts:112-131)                                   | repository | confirmed | S4, AC4       |
| PE-005 | The vendor constants are declared in profile.ts:77-82 and imported by 8 test files + 2 bench files, each profile fully filled; no src/ file outside profile.ts uses themříká                                                    | repository (rg receipt, pre-spec §5-6)                                                | repository | confirmed | AC6, P1       |
| PE-006 | Classifier paths run inside the defense chain (wrapped streams) and only on terminal-error/terminal-chunk paths — inertness is expressible at the check sites, no wiring change needed                                          | repository (context-overflow-classifier.ts:230+, reasoning-only-stream-guard.ts:640+) | repository | confirmed | AC1           |
| PE-007 | profile.ts and both classifier modules import no host-typed module; the change adds none (optional typing + guards only) — the lazy invariant survives                                                                          | repository (test/manifest-contract.test.ts)                                           | repository | confirmed | P2, Non-goals |
| PE-008 | The owner's five contract points settle every design decision (optional; per-signal deactivation; 0/undefined → Infinity; marker not invented; empty string rejected + documented); the 200k alternative is explicitly rejected | forge #7 comment 8043183659                                                           | forge      | confirmed | Design        |
| PE-009 | `activateProfile` only freezes today (profile.ts:87-89); no validation exists for signals; the loud-error pattern (throw with a `[pi-provider-core]` prefix) is the module's established idiom                                  | repository (profile.ts:87-97)                                                         | repository | confirmed | AC5           |
| PE-010 | `NAN_COLD_CACHE_CEILING_TOKENS` documents NaN's measured ceiling — nan data in the core (AGENTS.md namespace rule; #12 modularity rule)                                                                                         | repository (profile.ts:79-80)                                                         | repository | confirmed | AC6           |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant                                     | phase | task                                   | implementation-owner | validator                                                 | required-evidence               | status   |
| ------------- | ---------------- | ------------------------------------------------------------------ | ----- | -------------------------------------- | -------------------- | --------------------------------------------------------- | ------------------------------- | -------- |
| O1            | AC1              | `signals: {}` profile: compiles, activates, classifiers inert      | P1    | RED→GREEN contract cases               | execute-phase        | `bun test test/gateway-signals.test.ts` exit 0, AC1 cases | suite output in `## Log` E line | verified |
| O2            | AC2, AC3, AC4    | measured signals keep today's classifier behavior exactly          | P1    | contract cases                         | execute-phase        | same suite, AC2–AC4 cases                                 | suite output                    | verified |
| O3            | AC5              | empty-string signal rejected loudly at activation                  | P1    | activation validation                  | execute-phase        | same suite, AC5 case                                      | suite output                    | verified |
| O4            | AC6              | vendor constants out of core exports; consumers carry their values | P1    | constant eviction + local declarations | execute-phase        | same suite AC6 case + `bun check`                         | suite output + file listing     | verified |
| O5            | AC7              | the "sin medir" contract documented on profile.ts                  | P1    | docs-in-code                           | execute-phase        | same suite AC7 case (grep-pinned)                         | suite output                    | verified |
| O6            | Non-goals/Impact | public-API change recorded — one changeset fragment for the PR     | P1    | changeset fragment                     | execute-phase        | fragment exists with `issue: 7`                           | file listing                    | verified |
| O7            | Non-goals        | full suite + typecheck green; lazy invariant untouched             | P2    | regression run                         | execute-phase        | `bun run check` exit 0                                    | check output in `## Log` E line | verified |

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
  --from-issue #7
  ```

- **P1** — 2026-12-25, leg 1 (relay `07-senales-opcionales`): RED contract suite
  `test/gateway-signals.test.ts` (25 cases, AC1–AC7) written first — 13 failing
  at the pre-change head (missing optionality, no Infinity fallback, no
  empty-string rejection, vendor constants still exported, no `sin medir`
  contract comment); then GREEN: optional `CoreProfileSignals` +
  `activateProfile` empty-string rejection + the `sin medir` contract comment
  in `src/core/profile.ts`; `genericBadRequest()` → `undefined` and
  `coldCacheCeilingTokens()` → `Infinity` per-signal deactivation in
  `src/core/context-overflow-classifier.ts`; `truncationMarker()` → `undefined`
  and marker detection off in `src/core/reasoning-only-stream-guard.ts`; the
  three vendor constants evicted from the core exports and the nan measured
  400 body declared locally in the 7 test/bench profiles that used it.
  Changeset fragment `.changesets/2026-12-25-fix-903918aa.md` (type fix,
  issue 7).

- **E1** — 2026-12-25, `bun test test/gateway-signals.test.ts` → 25 pass, 0
  fail, 54 expect() calls (AC1–AC7 pins).
- **E2** — 2026-12-25, `bun run check` → 124 pass, 0 fail across 14 files
  (263 expect() calls) and `bun check --incremental` → no type errors in 145
  files. `bun fmt --check` clean over the changed files (the four pre-existing
  docs/features/formatted-out docs are the only remaining fmt drift).

- **P2** — 2026-12-25, leg 2 (relay `07-senales-opcionales`): regression
  settle at head `a4a46b0e` (no src change). `bun run check` re-run seven
  times end-to-end — exit 0 every time (E3); one earlier run failed two
  `test/publication.test.ts` cases while the build was writing `dist/` from a
  parallel invocation, and the suite passes on every sequential run (E4).
  `bun fmt` applied to the four docs files the repo formatter flagged
  (row-alignment + prose wrap only, no content change) so `bun fmt --check` is
  clean (E5); `phase-lint` PASS (P1 6/6, P2 6/6) (E6); `unit-doc validate` ok
  (E7). Obligations O1–O7 verified.

- **E3** — 2026-12-25, `bun run check` (bun test + bun check typecheck) at
  head `a4a46b0e` — exit 0 — 124 pass / 0 fail across 14 files (263 expect()
  calls); `✓ No type errors in 145 files`; repeated 7× end-to-end, exit 0 each
  time.
- **E4** — 2026-12-25, `bun test` alone → 124 pass / 0 fail across 14 files,
  six consecutive runs; the two `publication surface (S2)` failures seen once
  were a build/vitest race (`ensureBuild()` in `test/publication.test.ts`
  rewrites `dist/` while another process reads it), not a code regression.
- **E5** — 2026-12-25, `bun fmt --check` → exit 0 — `All 121 files are
formatted.` The four flagged files (docs/LOGS.md, docs/ROADMAP.md, this doc,
  docs/features/07-senales-opcionales/decisions.md) were formatted (table
  alignment and prose wrap only — no content change).
- **E6** — 2026-12-25, `phase-lint docs/features/07-senales-opcionales/SPEC.md`
  → exit 0 — P1 PASS (6/6), P2 PASS (6/6); verdict PASS.
- **E7** — 2026-12-25, `unit-doc 07-senales-opcionales validate` → `{ok: true,
violations: []}`.

- **R1** — 2026-12-25 · R · review-change cycle 1 · HEAD
  6776bff847979bb15421fede11d423f3025d3170 (branch `feat/07-senales-opcionales`; base `origin/main` @ 9bcf24a9) ·
  axes code, security, verify, perf (four context-clean passes per the
  `review-topology@1` receipt `mode: isolated`, degraded `assessment.input:
risk-tier missing`; every pass row `spawn: "inline"` at the orchestrator
  model per the `resolve-passes@1` floor, source recorded) + classifier +
  debt transform · design/a11y/brand/seo skipped (library/SDK, no UI surface) ·
  Workflow precondition met: worktree clean at pass time · acceptance artifact:
  the unit doc's `## Acceptance criteria` (AC1–AC7) recomputed against the
  bytes · Findings table after verification, classification and debt
  transform: empty (0 BLOCKER / 0 CRITICAL / 0 WARNING / 0 SUGGESTION
  persisted) · Decision: REVIEW-PASS
- **V1** — 2026-12-25 · V · FINDING-VERIFY at HEAD 6776bff847979bb15421fede11d423f3025d3170 · candidates →
  confirmed: 0, refuted: 0 raised · counter-evidence checks as walks: AC1
  (unmeasured profile — `truncationMarker()` returns undefined before any key
  read at reasoning-only-stream-guard.ts:159-161, `isGenericNanBadRequest`
  short-circuits false at context-overflow-classifier.ts:224-225,
  `coldCacheCeilingTokens()` answers Infinity at :118-124 so the 524 branch
  `inputTokens > ceiling` cannot fire); AC2 (measured 400 rewrite byte-text
  from the measured body, `badRequestBody` captured once at :311); AC3 (env
  override checked before the measured read, `0`/absent → Infinity); AC4
  (memoized marker key is `null`-sentinel keyed on the frozen profile object,
  per-chunk hook skips detection when unmeasured at :673); AC5 (empty-string
  rejection at activation names the signal and leaves no profile installed);
  AC6 (no vendor constant in src/core exports; local declarations in the 7
  test/bench profiles); AC7 (contract comment on `CoreProfileSignals`, the old
  200k claim gone). Reproducer-on-baseline: the contract suite is the RED
  proof recorded at E1 (13 failing pre-change). Suite green at the reviewed
  head (25/25); full suite 124/124 and typecheck clean (see G1).
- **G1** — 2026-12-25 · G · GATE-RAN | HEAD 6776bff847979bb15421fede11d423f3025d3170 | bun run check | exit 0 —
  124 pass / 0 fail across 14 files (263 expect() calls);
  `✓ No type errors in 145 files`; `bun fmt --check` exit 0 — `All 126 files
are formatted.`; `phase-lint docs/features/07-senales-opcionales/SPEC.md`
  exit 0 — P1 PASS (6/6), P2 PASS (6/6); `unit-doc validate` ok. Declared gate
  run directly at the reviewed head (handshake gate absent — `gate-receipt
run` verdict degraded, `unrecognized-gate-output`: the pinned runner install
  does not carry `scripts/local-gate.ts` as a service; unit 02/03/04 precedent,
  absence recorded not fabricated).

### Triaged steps

```text
TRIAGE — 07-senales-opcionales (feature)
Steps: research, design, plan, implement, tests, evidence, review, docs
Tiers: research: cheap, design: strong, plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap
Skipped: release: small scope
Budget: strong
Fused: design + plan — one investigate→orient→ask→decide pass, carriers separated (activity-fusion@1)
relay: bootstrap-needed — no packet at .agentic-workflow/relays/07-senales-opcionales
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/07-senales-opcionales/ (charter → docs/features/07-senales-opcionales/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 07-senales-opcionales P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/07-senales-opcionales/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/07-senales-opcionales", leg: "1") as the final action · legs: 3 = 2 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 07-senales-opcionales` to PASS before writing `State: Complete`
```

Triage pasted verbatim (machine block). Research already ran at unit creation
(pre-spec fact checklist, questions: none) and the fused design+plan pass ran
in the same conductor session (the block carries the `Fused:` line; decisions
D1–D3 in decisions.md, sources pre-spec + forge #7 comment 8043183659).

## Next

Planning turn: triage block lands in `### Triaged steps`; then the first
unfinished phase runs as `/execute-phase 07-senales-opcionales P1` (tier from
the triage block).

## References

- Issue #7: https://github.com/gtrabanco/pi-provider-core/issues/7
- Contract comment by the owner: issue #7, comment 8043183659
  (2026-12-25)
- Issue #12 (modularity rule): https://github.com/gtrabanco/pi-provider-core/issues/12
- docs/pre-spec/2026-12-25-senales-opcionales.md
- docs/features/07-senales-opcionales/decisions.md
- docs/features/04-registro-catalogo/SPEC.md (unit-doc shape precedent)
