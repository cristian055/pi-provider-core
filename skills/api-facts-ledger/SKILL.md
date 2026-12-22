---
name: api-facts-ledger
description: Maintain the ledger of the pi/pi-ai APIs this core consumes — modified behavior, bugs needing workarounds, and workarounds that a newer pi release made unnecessary (to delete). Use when changing defensive wrappers, when a pi release changes consumed files, or when asked which workarounds are still needed.
---

# API facts ledger (what pi does, what we patch, what we can drop)

Every defensive module in `src/core/` exists because some upstream behavior
cannot be expressed through configuration. The ledger keeps three facts per
module, so each pi release can shrink it instead of growing it.

## The ledger

`docs/api-facts/` — one file per topic (mirror the family names of
pi-nan-provider's `docs/api-facts/`):

- `sanitizer-history-repair.md` — strict-schema payload repairs
- `streaming-guards.md` — reasoning-only cut guard, cold-cache 524
- `context-overflow.md` — the 400/524 two-threshold classifier
- `mid-convo-system.md` — mid-conversation system repair
- `admission.md` — the 429 burst layer (shadow/enforce)
- `pi-ai-loading.md` — the host-instance anchor rule (issue #8)
- `diagnostics-sidecars.md` — the bounded JSONL evidence writers
- `model-catalog-authority.md` — live rows vs generated snapshot precedence

A row carries: **the measured upstream behavior** (URL + date), **our
workaround** (file + mechanism), and **the drop condition** (what upstream
change makes the workaround deletable).

## Maintain it at every parity pass

1. In the parity-sync skill's tarball diff, for every consumed file, re-read
   the ledger rows that cite it.
2. If the upstream problem is fixed upstream: **delete the workaround in the
   same release** and move the ledger row to a dated note ("removed — pi-ai
   X.Y.Z redirects/normalizes X; verified by <test>"). The chain keeps its
   shape only where another problem still holds; the order pin
   (`test/defense-chain.test.ts`) is updated with the diff, never silently.
3. If the problem persists: touch nothing; confirm the row's signature is
   still current (the gateway signal texts live in the profile's `signals`).
4. If a new upstream behavior needs a wrapper: extend
   `docs/api-facts/` BEFORE writing the workaround —
   a workaround without a measured-behavior row is smell, not defense.

## Red flags (do not ship)

- A wrapper added without a ledger row naming the measured behavior.
- A ledger row that no longer matches any `src/` file (stale = delete the row,
  never keep dead documentation).
- Two modules keeping the same workaround (the core has one owner per fact —
  the providers' files were merged here so bugs land once).
