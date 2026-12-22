#!/usr/bin/env bun
/**
 * Soft guard for release-freshness: verify the pinned sdk devDependencies are
 * still the registry's `latest`, and print the verification block the parity
 * reports embed verbatim.
 *
 * Exit 0: every pinned sdk devDependency == registry latest (nothing to do).
 * Exit 1: an update exists (the parity pass should run).
 * Exit 2: a resolution error (offline, E404, registry problem).
 *
 * Usage:
 *   bun run scripts/check-latest.ts            # human table
 *   bun run scripts/check-latest.ts --report   # the issue-ready block
 *   bun run scripts/check-latest.ts --json     # machine
 *
 * This is a GUARD, not the parity pass: it only compares versions and never
 * bumps anything. npm is the version authority; network failures are loud
 * (exit 2), never "looks same".
 */

import { readFileSync } from "node:fs";

const SDK_PACKAGES = [
  "@earendil-works/pi-ai",
  "@earendil-works/pi-coding-agent",
  "@earendil-works/pi-roam",
] as const;

interface Status {
  latest: string | undefined;
  modified: string | undefined;
  error: string | undefined;
}

async function npmViewLatest(name: string): Promise<Status> {
  try {
    const proc = Bun.spawnSync([
      "npm",
      "view",
      name,
      "dist-tags.latest",
      "version",
      "time.modified",
      "--json",
    ]);
    if (proc.exitCode !== 0) {
      return {
        latest: undefined,
        modified: undefined,
        error: `npm view exited ${proc.exitCode}`,
      };
    }
    const parsed = JSON.parse(proc.stdout.toString().trim()) as
      | { "dist-tags.latest": string; "time.modified": string }
      | Array<{ "dist-tags.latest": string; "time.modified": string }>;
    const entry = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!entry || typeof entry["dist-tags.latest"] !== "string") {
      return {
        latest: undefined,
        modified: undefined,
        error: "unexpected npm view shape",
      };
    }
    return {
      latest: entry["dist-tags.latest"],
      modified: entry["time.modified"],
      error: undefined,
    };
  } catch (error) {
    return {
      latest: undefined,
      modified: undefined,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function pinnedVersion(name: string): string | undefined {
  const pkg = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  ) as {
    devDependencies?: Record<string, string>;
    dependencies?: Record<string, string>;
  };
  return pkg.devDependencies?.[name] ?? pkg.dependencies?.[name];
}

const mode = process.argv[2] ?? "";
const rows: {
  name: string;
  pinned: string | undefined;
  status: Status;
  fresh: boolean;
}[] = [];
let fatal = false;

for (const name of SDK_PACKAGES) {
  const pinned = pinnedVersion(name);
  const status = await npmViewLatest(name);
  if (status.error !== undefined) fatal = true;
  rows.push({
    name,
    pinned,
    status,
    fresh:
      pinned !== undefined &&
      status.latest !== undefined &&
      pinned === status.latest,
  });
}

if (mode === "--json") {
  console.log(JSON.stringify(rows, null, 2));
} else if (mode === "--report") {
  console.log("```text");
  for (const row of rows) {
    console.log(
      `$ npm view ${row.name} dist-tags.latest version time.modified`,
    );
    console.log(
      `-> latest=${row.status.latest ?? "ERROR"} time.modified=${row.status.modified ?? "ERROR"}`,
    );
  }
  console.log("```");
} else {
  for (const row of rows) {
    const verdict =
      row.status.error !== undefined
        ? `ERROR: ${row.status.error}`
        : row.fresh
          ? "fresh (pinned == latest)"
          : `UPDATE AVAILABLE: pinned ${row.pinned} -> latest ${row.status.latest}`;
    console.log(`${row.name.padEnd(38)} ${verdict}`);
  }
}

process.exit(fatal ? 2 : rows.some((row) => !row.fresh) ? 1 : 0);
