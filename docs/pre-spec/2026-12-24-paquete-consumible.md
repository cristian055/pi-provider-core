# Pre-spec — 2026-12-24-paquete-consumible

```text
pre-spec@1
id | 2026-12-24-paquete-consumible
request | "--from-issue #13 — 'fix(core): paquete no consumible fuera de Pi (import raíz, publicación TS-only, tsc estricto) — folds #3 #4 #5'"
shape | fix
elicitor | glm
implementer | glm
same-family | pi-web single-model session (GLM 5.3 Flash): resolve-passes@1 resolves every review pass inline at the orchestrator's model, so one family must run both — declared, not silent
questions | none — the issue names the reproducers, the expected behaviour (dist JS + .d.ts publication, per the owner's own suggested fix and landing order), and the tree answers the blast radius with exact receipts; no design decision is pending
```

## Checklist — FIX rows

```text
pre-spec-row@1
cell | shape | what it orders
field | reproducer
value | three failing commands: root import throws before activateProfile() (jiti.import pi-provider-core → "[pi-provider-core] no provider profile active"); Node 22/24/26 rejects ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING on src/index.ts under node_modules; consumer tsc strict+noUncheckedIndexedAccess errors TS2345 at src/core/stream-idle-guard.ts(213,28)
provenance | request
receipt | —
```

```text
pre-spec-row@1
cell | shape | what it orders
field | expected-behaviour
value | (1) importing the package root never evaluates activeProfile(); (2) Node 22/24/26 can import the published package from node_modules (plain JS + .d.ts, no loader); (3) `tsc --noEmit` with strict + noUncheckedIndexedAccess passes over the shipped code. Nothing else changes: the defense chain, profile precedence and sidecar behaviour stay byte-identical
provenance | request
receipt | —
```

```text
pre-spec-row@1
cell | shape | what it orders
field | blast-radius
value | enumerated: one module-level profile read (src/core/usage.ts:217 — only module-level activeProfile() call; DEBUG_USAGE_LINE is a plain literal, debug-report.ts:76); one enqueue site (src/core/stream-idle-guard.ts:213); publication metadata (package.json main/exports/files) + publish step (.github/workflows/publish.yml installs, stamps, then `bunx npm publish` with no build)
provenance | repository
receipt | rg "activeProfile\(" src/ → single module-level hit; rg "controller.enqueue" src/ → single site
```

```text
pre-spec-row@1
cell | shape | what it orders
field | lane-collision
value | none — docs/features/ holds only 01-core-foundation (closed); no open unit touches src/core/usage.ts, stream-idle-guard.ts or package.json
provenance | repository
receipt | find docs/features → 01 only; unit-route 13 → "unknown unit"
```

```text
pre-spec-row@1
cell | shape | what it orders
field | reversibility
value | reversible — every change lands as a plain commit; reverting the unit's diff restores the current behaviour (a published build outputs a new dist/ that npm ignores on revert)
provenance | repository
receipt | no irreversible surface: no env family change, no sidecar rename, no data migration
```

## Claim receipts from the issue body (verified against the tree)

| #   | Issue claim                                                          | Tree receipt                                                                                                                                                                                                      |
| --- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | `src/core/usage.ts:217` evaluates `activeProfile()` at module scope  | confirmed verbatim: `const USAGE_LINE = \`Usage: /${activeProfile().id.toLowerCase()}-usage ...\``                                                                                                                |
| S1  | re-exported via `src/core/index.ts:78` and `src/pi/index.ts:12`      | confirmed: `export * from "./usage.ts"` (core, Usage command section); `export { registerUsageCommand } from "../core/usage.ts"` (pi)                                                                             |
| S2  | `main: "./src/index.ts"`, `exports` to `.ts`, no dist                | confirmed package.json:18 `main` + `:19-24` `exports` all `.ts` paths; `files: ["src/", "scripts/", "README.md"]`                                                                                                 |
| S3  | `src/core/stream-idle-guard.ts:213` `controller.enqueue(step.value)` | confirmed; `step` is `ReadableStreamReadResult` so `step.value` is `Uint8Array \| undefined` under `noUncheckedIndexedAccess`-era lib typings (ReadIterable narrowing of `done` checks predates current lib.d.ts) |
| —   | consumer repo branch `cquirozsapientia/core-integration` @ 861d16d   | not in this tree — reproduced error text accepted as reported; the core-side fixes are verifiable here                                                                                                            |
