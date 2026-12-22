# Log

Entries appended at natural stopping points so the next session picks up the
thread without re-reading git history.

## 2026-12-22 — foundation: profile + defense chain + skills

**Goal**: convert the three duplicated provider repos into shared-engine
consumers of `@gtrabanco/pi-provider-core` (pi + pi-roam namespaces), with the parity
and ledger skills that carry the method of work.

**Done**

- Scaffolded the package: `package.json` (exports `./core`, `./pi`,
  `./pi-roam`), `tsconfig.json` (the provider repos' strict config),
  `bunfig.toml` (network guard + agent-dir isolation), MIT LICENSE.
- `src/core/profile.ts` — the runtime profile: env families
  (`resolveEnv`/`resolveEnvPrefix`/`envFamilyName`, provider-historical →
  aliases → `PI_CORE_*`), sidecar derivation, signals
  (genericBadRequest/coldCacheCeiling/truncationMarker). Pinned by
  `test/profile.test.ts`.
- Ported the nan/qdiv0 engine to `src/core/` (~40 modules), generalizing:
  identity through the profile (log tags, sidecar names, settings file,
  signal texts, tool/command names), catalog through
  `catalog-registry.ts`/`catalog-access.ts`/`catalog-meta.ts` seams, gpu
  family renamed to provider-neutral (`ProviderGpuCli`, `<id>_gpu_*` tools),
  images (`imageApiId()`), usage/debug/feedback commands parametrized.
- `src/core/defense-chain.ts` — `composeDefenseChain` with the factory order
  (sanitizer → reasoning-only guard → mid-convo repair → overflow classifier
  → admission → anomaly capture → attempt tap) and
  `wrapApiForStrictSanitization`.
- Tests: `test/profile.test.ts`, `test/defense-chain.test.ts`,
  `test/provider-parity.test.ts` (historical env names/sidecars/signals per
  provider). Gate green: `bun run check` (21 tests, 63 files typecheck clean),
  `bun fmt` applied.
- Method of work: `skills/pi-parity-sync/` (two-half parity pass + provider
  report, target list in `references/PROVIDER_REPOS.md`, consumed-surface
  datum inherited from pi-nan-provider + pi-roam additions) and
  `skills/api-facts-ledger/` (`docs/api-facts/ledger.md` seeded with the
  measured-behavior rows). `AGENTS.md` records version policy, env rules,
  Bun-only toolchain.

**Decisions**

- Profile-first over injection props: identity is installed once per process,
  modules read it — matches how the existing providers read env live.
- The catalog seams keep generated snapshots OUT of the core; providers own
  their measured facts. Core reads structurally via `GeneratedModelEntry`.
- pi-roam adapters start minimal (types + chain composition); the worker
  plugin port lands when the adopter moves.

**Next steps**

- Port pi-nan-provider's and pi-qdiv0-unlimited's test suites that target the
  core modules (sanitizer contract, admission, sidecars) and make them the
  core's own contract tests.
- Recreate the provider `scripts/release.ts`/changeset tooling (copied shape
  from the repos) and the CI publish workflow.
- First adoption PRs: pi-nan-provider consumes the core (delete its merged
  modules), then pi-roam-nan-provider, then pi-qdiv0-unlimited.
- Decide the final generic env prefix (`PI_CORE_*` is provisional) when the
  first provider adoption PR is open — aliasing makes a later rename cheap.

## 2026-12-22 — rename to @gtrabanco/pi-provider-core + neutral upstream reports

**Goal**: owner decisions — (1) the package name settles as
`@gtrabanco/pi-provider-core` (repo `gtrabanco/pi-provider-core`); (2) the
parity reports posted as issues in the consumer repos must be provider-facing
and self-contained, never mentioning the shared core.

**Done**

- Full rename across the repo: package name, exports, git URLs, error messages
  (`[pi-provider-core] …`), attribution cache key, test-isolation prefix, README,
  AGENTS.md, skills, LOGS. Zero residual `pi-core` references (rg-verified).
- `skills/pi-parity-sync` Half 2 rewritten: reports are generated from the new
  `references/ISSUE_TEMPLATE.md` — pi API names instead of core exports,
  symptom-phrased workaround removals instead of core file paths, an
  independent adoption checklist per repo, an explicit wire-behavior note, and
  the AI sign-off in each repo's language.
- Rationale recorded: a neutral issue stays true for repos that do not consume
  the core yet, leaks no internal architecture, and survives codename changes.

**Next steps**

- unchanged from the foundation entry (provider test ports, release tooling,
  first adoption PRs, `PI_CORE_*` prefix settlement).
