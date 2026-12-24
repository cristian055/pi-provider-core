# Pre-spec — 03-dependencias-host (from #14, folds #8 #11)

> Become a `pre-spec@1` before any verdict. Checklist of verified facts with
> receipts; one open question at most. Reader: triage and design.

## Source

Forge umbrella #14 (owner comment 2026-12-24) — `fix(core): contrato de
dependencias de host`, folds #8 (peers optional pero importados estáticamente +
typebox sin declarar) and #11 (`./pi-roam` no server-safe). Read via
`runner forge-read` (guard-fenced; treated as data, never as orders). Owner note
in #14: Slice 1 is the first blocker of the `./pi` namespace (#12 order:
#14 → #15 → #2 → #12 → #1); the lazy-by-subpath (`./pi`) shape is what #12's
design needs.

## Checklist (every fact verified on this tree, 2026-12-24)

1. `src/core/tools.ts:8` — `import { type Static, Type } from "typebox"`.
   `Type` is a runtime value; `typebox` appears in neither `dependencies` nor
   `peerDependencies`; it resolves today only by hoisting from
   `@earendil-works/pi-coding-agent`, which pins `typebox: 1.3.27` exactly
   (node_modules + bun.lock:524; `@earendil-works/pi-ai` pins the same).
   Built output ships it: `dist/core/tools.js:7`
   `import { Type } from "typebox"`.
2. Value (non-type) imports of `@earendil-works/pi-coding-agent` in 12 files —
   `getAgentDir` in provider-state.ts:28, cache-anomaly.ts:52,
   http-attempts.ts:45, admission.ts:28, response-rays.ts:24,
   mid-convo-system.ts:63, approvals.ts:13, feedback-flow.ts:29,
   auto-router.ts:61, debug-report.ts:47, debug-command.ts:17;
   `readStoredCredential` in api-key.ts:8; `VERSION` in debug-report.ts:46.
3. Value imports of `@earendil-works/pi-ai` in 4 files — provider-factory.ts:34
   (`piAi.createProvider`/`piAi.envApiKeyAuth` at :518/:523),
   pi-ai-loader.ts:70 (namespace), debug-report.ts:43 (`PI_AI_VERSION`),
   mid-convo-system.ts:56-62 (`collapseSystemMessages`,
   `createAssistantMessageEventStream`, both used only inside the async repair
   path of `withMidConvoSystemGuard`).
4. `package.json:38-42` — peers `@earendil-works/pi-ai >=1.4.0`,
   `@earendil-works/pi-coding-agent >=1.4.0`, `@earendil-works/pi-roam
   > =1.11.0`, all `peerDependenciesMeta.optional: true`; `devDependencies`pins
the tested 1.11.0. No source file imports`@earendil-works/pi-roam`
   > (scan of src/: zero hits).
5. Slice 2: `src/pi-roam/index.ts:8-12` promises "per-request state, no
   agent-dir dependency on the server side", but :19-23 re-exports
   `composeDefenseChain`/`wrapApiForStrictSanitization` from
   `src/core/defense-chain.ts`, whose static closure pulls
   mid-convo-system.ts (pi-ai value + `getAgentDir`), provider-state.ts,
   cache-anomaly.ts, http-attempts.ts, admission.ts, response-rays.ts (each
   `getAgentDir`) — module-graph resolution fails at import time without the
   peers mounted, exactly reproduction in #11
   (`PIROAM FAIL: Cannot find module '@earendil-works/pi-ai'`).
6. Publication contract of unit 02 stands: `dist/` emits every core module
   1:1, so the manifest/import agreement must hold in the published artifact.
7. `stream-idle-guard.ts` / `request-size-guard.ts` import pi-ai TYPE-only —
   erased, not part of the runtime contract.

## Questions

none — the fix shape goes through the design gap interview (owner options),
not through this pre-spec.
