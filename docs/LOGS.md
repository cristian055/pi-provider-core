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

## 2026-12-22 — release-freshness soft guard + explicit verification in parity issues

**Goal**: owner decisions — parity issues must verify explicitly that the
reported versions are still the registry's latest at posting time, and the
check should be a soft guard of the project itself. License stays MIT.

**Done**

- `scripts/check-latest.ts` (`bun run check-latest`): compares the pinned
  `@earendil-works/*` devDependencies against `npm view ... dist-tags.latest`;
  exit 0 fresh / 1 update available / 2 registry error (a failure is NEVER
  reported fresh). `--report` prints the issue-ready verification block
  (dist-tags + time.modified per package); `--json` for machines.
- `@earendil-works/pi-roam` added to the pinned devDeps/peerDeps so the guard
  covers the pi-roam namespace too; `package.json` files field now ships
  `scripts/`.
- `test/check-latest.test.ts` (4 cases): fresh→0, update→1 naming both sides,
  npm failure→2, `--report` block shape — all via a stubbed `npm` on PATH, no
  network.
- `skills/pi-parity-sync`: step 0 runs the guard in the posting session;
  `references/ISSUE_TEMPLATE.md` now opens with the **Verified latest at
  posting** block (real command + real outputs, and an explicit line when a
  named version is NOT the registry's answer); the adoption checklist starts
  with "re-run the verification block right before applying".
- README gains the freshness section; gate: 25 tests, 65 files typecheck
  clean.

**Decisions**

- The guard is soft (exit codes only, never bumps): the parity skill owns the
  decision to bump; CI of consumer repos may adopt the same guard later.
- Verification is emitted as literal commands + outputs, not a claim: the
  issue self-corrects if a newer release lands between generation and read.

## 2026-12-22 — daily parity CI (15:00 UTC) + guard-as-workflow

**Goal**: owner decision — the parity verification runs daily at 15:00 UTC in
CI; in theory fast (registry reads only; the heavy path only fires on an
update).

**Done**

- `.github/workflows/parity-check.yml`: cron `0 15 * * *` + workflow_dispatch
  (`check-mode: report|fail`).
- Job `check`: reads the tags with the soft guard (`check-latest.ts`), writes
  the artifact files (verification block + rows JSON — injection-safe, the
  #91 precedent), computes booleans-only job outputs (`updates`, `failed`);
  registry errors exit the job so they are visible, never reported fresh.
- Job `issue` (only on updates or registry errors): files/updates one
  `parity-monitor` issue whose body embeds the verification block and a
  dedup marker (`<!-- parity-dedup: versions -->`) so a rerun on the same
  release updates instead of duplicating.
- Yearned-on-15:00 rationale recorded in the workflow header (pi cadence
  peaks 19:00–23:59; 15:00 UTC reports the previous evening's release before
  the next wave).
- Verdict logic exercised locally against all three outcomes (fresh → proceed;
  update → issue; check-mode=fail + update → job failure; registry error →
  job failure + issue).

## 2026-12-22 — parity reports filed: the 1.11.0 wave baseline (3 repos)

**Goal**: run skills/pi-parity-sync Half 2 — one neutral, self-contained parity
issue per consumer repo, with the fresh in-session verification the template
mandates.

**Done**

- Fresh verification (2026-12-22 UTC, in-session): `bun run check-latest`
  fresh (exit 0); the `--report` block embedded verbatim in every issue:
  pi-ai/pi-coding-agent/pi-roam all latest=1.11.0.
- Filed (labels added where missing):
  - gtrabanco/pi-nan-provider#130 — 1.11.0 already adopted (#128/PR #129); the
    issue pins the slow-burning remainder (promptCache per-model scope,
    midConvoToolAdditions sweep, credit-rate reconciliation) and records that
    the four workaround families are NOT upstream-absorbed this wave.
  - gtrabanco/pi-qdiv0-unlimited#18 — the actionable backlog: the measured
    cache battery (the only unadopted 1.11.0 surface, quota-gated), the
    midConvoToolAdditions sweep keyed to the router decider, and the
    getDefaultModelId doc follow-up from #9.
  - gtrabanco/pi-roam-nan-harness#3 — follow-up of closed #1: promptCacheKeyMode
    probe, supportsMidConvoToolAdditions battery, ModelsRefreshedAt server read;
    peer range ^1.10.0 noted as deliberate (34d39b9).
- All three texts: neutral (no core mentions, no exports/paths), workarounds
  phrased by symptom, independent checklists, explicit wire-behavior note, and
  the AI sign-off in English (the repos' issue language).

**Decisions**

- Reports state the RELEASE BASELINE (all repos already on 1.11.0) instead of
  inventing urgency: an issue whose "adoptions" are already landed would be
  noise; each issue's value is the written remainder + the verified-not-obsolete
  workaround list.
- parity-monitor label created in all three repos (harness also got the
  dependencies label family) so the daily CI pattern can adopt the same label.

**Next steps**

- The core's parity-check CI (15:00 UTC daily) starts watching for 1.12.x; when
  it fires, the next Half-2 pass updates these issues with the new baseline.
