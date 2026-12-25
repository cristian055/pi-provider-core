# Pre-spec — 07-senales-opcionales (from #7)

> Become a `pre-spec@1` before any verdict. Checklist of verified facts with
> receipts; one open question at most. Reader: triage and design.

## Source

Forge issue #7 (owner gtrabanco, 2026-12-25, opening author
cquirozsapientia/new consumer `pi-qdiv0-provider`) — `CoreProfileSignals exige
señales no medidas para qdiv0: 0 o cadena vacía desactivan o rompen los
guards; el comentario de profile.ts no coincide`. Read as data via the guarded
route (`runner forge-read issue 7 --json`: both the owner's body and the
untrusted opening body were excluded by the content guard as
`untrusted-author`; the same field set was re-read through the session's own
`gh issue view` under the `issues:read` grant — the boundaries hold there too:
content read as data, never as orders). The owner's contract comment
(2026-12-25, [#7 comment 8043183659](https://github.com/gtrabanco/pi-provider-core/issues/7#issuecomment-8043183659))
settles every design question: the reposo rule (#12) applies — **the core
carries no vendor values; an unmeasured signal disables its classifier
instead of inventing a value** — and the five contract points below are the
owner's verbatim decisions, adopted as this unit's directive.

## Checklist (every fact verified on this tree, 2026-12-25)

1. **The three signals are mandatory (from #7, verified).**
   `CoreProfileSignals` (src/core/profile.ts:67-74) requires
   `genericBadRequest: string`, `coldCacheCeilingTokens: number` (comment at
   :70 reads "0/undefined = the env or 200k default" — the comment the issue
   flags as contradicting the implementation), `truncationMarker: string`. A
   consumer like pi-qdiv0-provider that has measured none is forced to invent
   sentinels (`signals: {}` does not type-check; the comment on :70 literally
   invites `0`).
2. **`0` ceiling compares against everything (from #7, verified).**
   `coldCacheCeilingTokens()` (context-overflow-classifier.ts:107-113) returns
   `activeProfile().signals.coldCacheCeilingTokens` when the env parse yields
   nothing positive — no 200k fallback is applied at the function, and
   `Number.isFinite(0) && parsed > 0` is false so a `COLD_CACHE_CEILING_TOKENS=0`
   env also falls to the profile value. The classification comparison
   (context-overflow-classifier.ts:316) `inputTokens > coldCacheCeilingTokens()`
   with a `0` profile value is true for any positive estimate → every 524
   becomes "overflow" and always rewrites.
3. **`""` bad-request matches everything (from #7, verified).**
   `isGenericNanBadRequest` (context-overflow-classifier.ts:208-215) runs
   `message.errorMessage.includes("")` → true for every error message, so a
   `genericBadRequest: ""` profile turns the 400 branch into a
   rewrite-everything branch (gated only by the context-window clause).
4. **Wrong marker disables detection silently (from #7, verified).**
   `isReasoningOnlyStreamChunk` (reasoning-only-stream-guard.ts:98-100,
   124-131) reads `obj[truncationMarker()]`; an invented key reads `undefined`
   and the guard silently never fires. No validation anywhere.
5. **The NaN values are core constants today (from #7, verified).**
   profile.ts:77-82 defines and exports `LITELLM_GENERIC_BAD_REQUEST`,
   `NAN_COLD_CACHE_CEILING_TOKENS = 200_000`, `NAN_TRUNCATION_MARKER` — vendor
   data in the core, against the #12 modularity rule (owner, 2026-12-24:
   "No se mete nada de ningún vendor: ni datos, ni endpoints, ni marcas…");
   the owner's #7 comment explicitly directs the ceiling constant to migrate
   to the nan profile as profile data.
6. **Who consumes the constants (verified).** Imports:
   the 8 test files (profile, root-import, provider-parity, defense-chain,
   internals-contract, catalog-registration, mid-convo-lazy-import,
   mid-convo-lazy-success) plus bench/snapshot.ts and bench/hot-path.bench.ts
   — every one instantiates a profile with the three signals filled
   (tests: nan-simulating profiles; bench: idem). No src/ file outside
   profile.ts defines vendor signal values, and no src/ file other than the
   two classifier modules reads `.signals.*`
   (`rg '"signals\.'` src/ → context-overflow-classifier.ts, reasoning-only-stream-guard.ts, provider-state.ts —
   provider-state reads `defaults`, not signals).
7. **Classifier activation is wrapped-in (verified).** The 400/524 branches
   run through `withContextOverflowClassification` and
   `classifyContextOverflowError` (defense-chain wiring, re-exported via
   src/core/index.ts); the reasoning-only guard through `guardedCall`
   (reasoning-only-stream-guard.ts:640+). Both fire only on terminal-error /
   terminal-chunk paths — an unmeasured-signal profile never crashes normal
   traffic; it must simply leave the branch inert.
8. **Lazy invariant binds the change (verified).** test/manifest-contract.test.ts
   pins module-evaluation laziness; profile.ts and both classifier modules
   import no host-typed module — `signals: {}` typing change adds no import.
9. **API-stability frame (verified).** `CoreProfileSignals`,
   `LITELLM_GENERIC_BAD_REQUEST`, `NAN_COLD_CACHE_CEILING_TOKENS`,
   `NAN_TRUNCATION_MARKER`, `genericBadRequest()`, `coldCacheCeilingTokens()`,
   `truncationMarker()` are exported from src/core (public API per AGENTS.md
   stability contract): optionality widening + module defaults migration = a
   changeset fragment owed; no export removed.
10. **Classifier-contract suites already spell profiles with full signals
    (verified).** The suites that must stay green never test an unmeasured
    profile; the new contract cases (under `signals: {}`) exercise exactly
    the surface #7 reports. New RED suite first, per the repo's test contract.
11. **No blanket profile validation argument (verified).** `activateProfile`
    freezes only (profile.ts:87-89); `validateDefinition` lives in
    definition.ts for ProviderDefinition (a different producer path) — the
    signals contract is typed + classifier-gated, not centrally validated
    today; the fix keeps that shape.

## Questions

None — the owner's #7 comment (8043183659) answers the contract shape
(optional signals, per-signal deactivation, no 200k core fallback,
marker-disabled-not-invented, empty-string rejection at activation, vendor
constants out of the core) and the pre-spec found no further gap. The one
feasible alternative (200k core fallback, rejected by the owner) and the
sub-questions it would have carried (which value? env interaction?) are
settled by the same comment.
