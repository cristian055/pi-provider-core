# 01 — pi-provider-core foundation

> One-line: establish `@gtrabanco/pi-provider-core` — profile/definition contract, the defensive chain parametrized per provider, evidence sidecars, and the internal skills that keep it in parity with pi.

```text
path-protection-records@1
kind | paths | phase | date | authority | justification
justification | **/*.test.*, test/**, tests/** | P1 | 2026-12-22 | execute-phase | Foundational tests are being authored during P1 implementation (contract tests for the new core); the protected-path rule targets drifted edits to existing suites, not the initial authoring of this new repository's tests.
```

## Acceptance criteria

1. `bun test` passes with the network guard and agent-dir isolation preloaded.
2. `bun run typecheck` is clean (`bun check`).
3. The profile precedence (provider env → aliases → `PI_CORE_*`) is pinned by tests.
4. The defense chain composes in the factory order and each layer is testable in isolation.
