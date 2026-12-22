/**
 * Local agent-dir persistence for GPU quotes and human approvals (issue #120).
 *
 * Quotes are cached by the quote tool/command so `the provider gpu approve command` can bind
 * an approval to the actual quote terms (id, max_cost_micros, expiry and
 * consent line) without the model supplying them. Only the human slash
 * command writes approval records; launch tools only read/validate them.
 * Writes are crash-consistent (temp file + rename) and files are mode 0600.
 */

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAgentDir } from "@earendil-works/pi-coding-agent";
import {
  validateGpuQuote,
  type GpuApprovalRecord,
  type GpuQuote,
  type GpuQuoteKind,
} from "./policy.ts";

import { activeProfile } from "./profile.ts";

/** Sidecar of cached quotes (profile-derived). */
export function gpuQuotesFile(): string {
  return `${activeProfile().sidecarPrefix}-gpu-quotes.json`;
}
/** Sidecar of human approvals (profile-derived). */
export function gpuApprovalsFile(): string {
  return `${activeProfile().sidecarPrefix}-gpu-approvals.json`;
}
const MAX_CACHED_RECORDS = 200;

export interface CachedGpuQuote extends GpuQuote {
  kind: GpuQuoteKind;
  cached_at: string;
}

function statePath(file: string, agentDir?: string): string {
  return join(agentDir ?? getAgentDir(), file);
}

function readJsonArray<T>(file: string, agentDir?: string): T[] {
  try {
    const parsed = JSON.parse(
      readFileSync(statePath(file, agentDir), "utf8"),
    ) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonAtomic(
  file: string,
  value: unknown,
  agentDir?: string,
): void {
  const path = statePath(file, agentDir);
  mkdirSync(join(path, ".."), { recursive: true });
  const temp = `${path}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, "\t")}\n`, {
    mode: 0o600,
  });
  renameSync(temp, path);
}

export function cacheGpuQuotes(
  quotes: readonly GpuQuote[],
  options: { kind: GpuQuoteKind; now?: Date; agentDir?: string },
): CachedGpuQuote[] {
  const now = options.now ?? new Date();
  const existing = readCachedGpuQuotes(options.agentDir);
  const byId = new Map<string, CachedGpuQuote>();
  for (const record of existing) byId.set(record.id, record);
  for (const raw of quotes) {
    const quote = validateGpuQuote(raw);
    byId.set(quote.id, {
      ...quote,
      kind: options.kind,
      cached_at: now.toISOString(),
    });
  }
  const records = [...byId.values()].slice(-MAX_CACHED_RECORDS);
  writeJsonAtomic(gpuQuotesFile(), records, options.agentDir);
  return records;
}

export function readCachedGpuQuotes(agentDir?: string): CachedGpuQuote[] {
  return readJsonArray<CachedGpuQuote>(gpuQuotesFile(), agentDir).filter(
    (record) =>
      record && typeof record === "object" && typeof record.id === "string",
  );
}

export function findCachedGpuQuote(
  quoteId: string,
  options: { agentDir?: string } = {},
): CachedGpuQuote | undefined {
  return readCachedGpuQuotes(options.agentDir).find(
    (quote) => quote.id === quoteId,
  );
}

export function readGpuApprovals(agentDir?: string): GpuApprovalRecord[] {
  return readJsonArray<GpuApprovalRecord>(gpuApprovalsFile(), agentDir).filter(
    (record) =>
      record &&
      typeof record === "object" &&
      typeof record.quote_id === "string",
  );
}

export function readGpuApproval(
  quoteId: string,
  agentDir?: string,
): GpuApprovalRecord | undefined {
  return readGpuApprovals(agentDir).find(
    (record) => record.quote_id === quoteId,
  );
}

export function writeGpuApproval(
  record: GpuApprovalRecord,
  agentDir?: string,
): GpuApprovalRecord {
  const existing = readGpuApprovals(agentDir).filter(
    (entry) => entry.quote_id !== record.quote_id,
  );
  const records = [...existing, record].slice(-MAX_CACHED_RECORDS);
  writeJsonAtomic(gpuApprovalsFile(), records, agentDir);
  return record;
}
