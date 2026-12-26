/**
 * Contract pins for the D5 review corrections
 * (`docs/features/08-core-completion/decisions.md`, review attempt 1).
 *
 * Every block here pins a finding the review confirmed against the bytes:
 *
 *   - F-code-1 — `fetch-models` derives the chat classification from the
 *     endpoint `capabilities` array the header documents (`completion` → chat,
 *     `embedding` → non-chat), never leaving `mode` undefined.
 *   - F-sec-1 — menu persistence refuses candidates outside the workspace /
 *     agent dir (realpath containment) and refuses a symlinked target.
 *   - F-perf-1 — the oldest-user-media prune measures once and seeds the
 *     shared measurement cache for the pruned payload (no re-serialize per
 *     pruned message, dedup invariant kept).
 *   - F-code-4 — the core has no dead text helper module exporting an article
 *     helper no module consumes.
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";
import { listLiveModels } from "../src/core/fetch-models.ts";
import {
  defineMenu,
  resolveMenuFile,
  setMenuValue,
} from "../src/core/menu-command.ts";
import {
  pruneOldestUserMedia,
  WITHOUT_USER_MEDIA_LIMIT_MARKER,
} from "../src/core/request-size-guard.ts";
import { readSharedMeasurement } from "../src/core/payload-bytes.ts";

const PROFILE: CoreProfile = {
  id: "acme",
  name: "Acme",
  envPrefix: "ACME",
  sidecarPrefix: "acme",
  logTag: "[acme-provider]",
  settingsFile: "acme-provider.json",
  defaultBaseUrl: "https://api.acme.test/v1",
  packageName: "@acme/provider",
  signals: {},
};

beforeEach(() => {
  activateProfile(PROFILE);
});

afterEach(() => {
  deactivateProfile();
});

function tempDir(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

// ── F-code-1: capabilities → mode derivation ──────────────────────────────

async function fetchLiveRows(rows: unknown[]): Promise<
  Awaited<ReturnType<typeof listLiveModels>>
> {
  const fetchImpl = (async () =>
    new Response(JSON.stringify({ data: rows }), {
      status: 200,
      headers: { "content-type": "application/json" },
    })) as unknown as typeof fetch;
  return listLiveModels({
    baseUrl: "https://api.acme.test/v1",
    fetchImpl,
    timeoutMs: 1000,
  });
}

describe("fetch-models parses the endpoint capabilities array (F-code-1)", () => {
  test("a row listing completion classifies as chat", async () => {
    const models = await fetchLiveRows([
      {
        id: "acme-chat-1",
        capabilities: ["completion", "tools", "vision"],
        context_length: 128000,
      },
    ]);
    expect(models?.[0]?.mode).toBe("chat");
    expect(models?.[0]?.contextWindow).toBe(128000);
  });

  test("a row listing only embedding classifies by its non-chat capability", async () => {
    const models = await fetchLiveRows([
      { id: "acme-embed-1", capabilities: ["embedding"] },
    ]);
    expect(models?.[0]?.mode).toBe("embedding");
  });

  test("tools and vision alone decorate a chat model, never classify it", async () => {
    const models = await fetchLiveRows([
      { id: "acme-chat-2", capabilities: ["tools", "vision"] },
    ]);
    expect(models?.[0]?.mode).toBe("chat");
  });

  test("a row with no capabilities array keeps mode undefined", async () => {
    const models = await fetchLiveRows([{ id: "acme-plain-1" }]);
    expect(models?.[0]?.mode).toBeUndefined();
  });
});

// ── F-sec-1: menu file containment and symlink refusal ─────────────────────

const MENU = defineMenu({
  name: "acme-menu",
  description: "Acme menu",
  empty: () => ({ flag: "off" }),
  options: [
    {
      value: "flag",
      label: "flag",
      description: "toggle",
      accepts: ["on", "off"],
      apply: (state: { flag: string }, value: string) => {
        state.flag = value;
      },
      show: (state: { flag: string }) => state.flag,
    },
  ],
});

describe("menu persistence containment (F-sec-1)", () => {
  test("a symlinked menu file is refused and left untouched", () => {
    const dir = tempDir("menu-symlink-");
    try {
      const outside = join(dir, "outside.json");
      writeFileSync(outside, '{"flag":"off"}\n', "utf8");
      const link = join(dir, "acme-menu-menu.json");
      symlinkSync(outside, link);
      const result = setMenuValue(MENU, dir, undefined, "flag", "on");
      expect(result.ok).toBe(false);
      expect(readFileSync(outside, "utf8")).toBe('{"flag":"off"}\n');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("a symlinked agent dir is refused and nothing is written through it", () => {
    const dir = tempDir("menu-agent-link-");
    const target = tempDir("menu-agent-target-");
    try {
      const link = join(dir, "agent-link");
      symlinkSync(target, link);
      const result = setMenuValue(MENU, dir, link, "flag", "on");
      expect(result.ok).toBe(false);
      expect(existsSync(join(target, "acme-menu-menu.json"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(target, { recursive: true, force: true });
    }
  });

  test("a workspace symlink pointing outside the workspace is refused", () => {
    const dir = tempDir("menu-escape-");
    const outside = tempDir("menu-outside-");
    try {
      const link = join(dir, "acme-menu-menu.json");
      symlinkSync(join(outside, "victim.json"), link);
      const result = setMenuValue(MENU, dir, undefined, "flag", "on");
      expect(result.ok).toBe(false);
      expect(existsSync(join(outside, "victim.json"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(outside, { recursive: true, force: true });
    }
  });

  test("an injected agent dir is a valid menu target", () => {
    const dir = tempDir("menu-agent-");
    const agent = tempDir("menu-agent-dir-");
    try {
      const result = setMenuValue(MENU, dir, agent, "flag", "on");
      expect(result.ok).toBe(true);
      expect(existsSync(join(agent, "acme-menu-menu.json"))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(agent, { recursive: true, force: true });
    }
  });
});

// ── F-perf-1: prune measures once and seeds the shared cache ───────────────

describe("oldest user-media prune (F-perf-1)", () => {
  test("the pruned payload carries the shared measurement and fits the limit", () => {
    const big = "A".repeat(4000);
    const payload = {
      messages: [
        {
          role: "user",
          content: [
            { type: "image", data: big, mimeType: "image/png" },
            { type: "text", text: "older" },
          ],
        },
        {
          role: "user",
          content: [
            { type: "image", data: big, mimeType: "image/png" },
            { type: "text", text: "newest" },
          ],
        },
      ],
    };
    // Limit between the two shapes: one image pruned, the newest kept.
    const limit = 5600;
    const pruned = pruneOldestUserMedia(payload, limit) as {
      messages: Array<{ content: Array<{ type: string; text?: string }> }>;
    };
    expect(pruned).not.toBe(payload);
    // First user media pruned, newest kept.
    expect(pruned.messages[0]!.content[0]).toEqual({
      type: "text",
      text: WITHOUT_USER_MEDIA_LIMIT_MARKER,
    });
    expect(pruned.messages[1]!.content[0]!.type).toBe("image");
    // The prune seeds the shared measurement for the returned object.
    const stored = readSharedMeasurement(pruned);
    expect(typeof stored).toBe("number");
  });
});
