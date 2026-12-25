/**
 * The catalog registration contract (issue #15, unit 04-registro-catalogo).
 *
 * Pins the one contract a provider package registers against:
 *   AC1 — setCatalogAccess ALONE satisfies every registry passthrough at
 *         request time (no second invisible adapter install).
 *   AC2 — dual install keeps today's precedent (adapter answers adapter
 *         reads, access answers access reads) and the two clear hooks stay
 *         independent test hooks.
 *   AC3 — CatalogMeta.fetchedAt carries an honest no-date value and the
 *         debug report renders it honestly, dated or dateless.
 *   AC4 — nonChatModelIds is declared as the record shape the accessor
 *         consumes, so a record install classifies non-chat models.
 */

import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  clearCatalogAccess,
  setCatalogAccess,
  type CatalogAccess,
} from "../src/core/catalog-access.ts";
import {
  clearCatalogAdapter,
  setCatalogAdapter,
  type CatalogAdapter,
} from "../src/core/catalog-registry.ts";
import {
  chatCompletionsToolPolicyFor,
  isDedicatedModelId,
  responsesTwinBaseId,
} from "../src/core/catalog-registry.ts";
import {
  catalogMeta,
  setCatalogMeta,
  type CatalogMeta,
} from "../src/core/catalog-meta.ts";
import { NON_CHAT_MODEL_IDS } from "../src/core/fetch-models.ts";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";
import { buildDebugReport } from "../src/core/debug-report.ts";

/** NaN's measured generic 400 body (issue #7: profile data, not a core constant). */
const LITELLM_GENERIC_BAD_REQUEST =
  "Invalid request. Check your request parameters.";

const PROFILE: CoreProfile = {
  id: "nan",
  name: "NaN",
  envPrefix: "NAN",
  sidecarPrefix: "nan",
  logTag: "[catalog-registration]",
  settingsFile: "nan-provider.json",
  packageName: "pi-provider-core",
  defaultBaseUrl: "https://api.nan.builders/v1",
  signals: {
    genericBadRequest: LITELLM_GENERIC_BAD_REQUEST,
    coldCacheCeilingTokens: 200_000,
    truncationMarker: "nan_truncation",
  },
};

function accessFixture(overrides: Partial<CatalogAccess> = {}): CatalogAccess {
  return {
    generatedModels: [],
    isDedicatedModelId: (id) => id.startsWith("access/dedicated/"),
    responsesTwinBaseId: (modelId) =>
      modelId.endsWith("-access-responses")
        ? modelId.replace(/-access-responses$/, "")
        : undefined,
    chatCompletionsToolPolicyFor: () => "drop",
    ...overrides,
  };
}

const ADAPTER: CatalogAdapter = {
  isDedicatedModelId: (id) => id.startsWith("adapter/dedicated/"),
  responsesTwinBaseId: (modelId) =>
    modelId.endsWith("-adapter-responses")
      ? modelId.replace(/-adapter-responses$/, "")
      : undefined,
  chatCompletionsToolPolicyFor: () => "drop-unless-effort-none",
};

afterEach(() => {
  clearCatalogAdapter();
  clearCatalogAccess();
  deactivateProfile();
});

describe("AC1 — setCatalogAccess alone satisfies the registry passthroughs", () => {
  test("isDedicatedModelId resolves through the installed access", () => {
    setCatalogAccess(accessFixture());
    expect(isDedicatedModelId("access/dedicated/abc")).toBe(true);
    expect(isDedicatedModelId("chat-model")).toBe(false);
  });

  test("responsesTwinBaseId resolves through the installed access", () => {
    setCatalogAccess(accessFixture());
    expect(responsesTwinBaseId("gpt-x-access-responses")).toBe("gpt-x");
    expect(responsesTwinBaseId("gpt-x")).toBeUndefined();
  });

  test("chatCompletionsToolPolicyFor resolves through the installed access", () => {
    setCatalogAccess(accessFixture());
    expect(chatCompletionsToolPolicyFor("any")).toBe("drop");
  });

  test("no `no catalog adapter installed` error after an access-only install", () => {
    setCatalogAccess(accessFixture());
    expect(() => isDedicatedModelId("x")).not.toThrow();
  });
});

describe("AC2 — dual install precedent and independent clear hooks", () => {
  test("adapter reads go to the installed adapter, access reads to the installed access", () => {
    setCatalogAdapter(ADAPTER);
    setCatalogAccess(accessFixture());
    expect(isDedicatedModelId("adapter/dedicated/1")).toBe(true);
    expect(isDedicatedModelId("access/dedicated/1")).toBe(false);
    expect(chatCompletionsToolPolicyFor("any")).toBe("drop-unless-effort-none");
  });

  test("clearCatalogAdapter leaves the access install answering the passthroughs", () => {
    setCatalogAdapter(ADAPTER);
    setCatalogAccess(accessFixture());
    clearCatalogAdapter();
    expect(isDedicatedModelId("access/dedicated/1")).toBe(true);
    expect(chatCompletionsToolPolicyFor("any")).toBe("drop");
  });

  test("clearCatalogAccess leaves the adapter install answering the passthroughs", () => {
    setCatalogAdapter(ADAPTER);
    setCatalogAccess(accessFixture());
    clearCatalogAccess();
    expect(isDedicatedModelId("adapter/dedicated/1")).toBe(true);
    expect(chatCompletionsToolPolicyFor("any")).toBe("drop-unless-effort-none");
  });

  test("clearing both brings back the loud missing-install error", () => {
    setCatalogAdapter(ADAPTER);
    setCatalogAccess(accessFixture());
    clearCatalogAdapter();
    clearCatalogAccess();
    expect(() => isDedicatedModelId("x")).toThrow(/no catalog/);
  });
});

describe("AC3 — CatalogMeta.fetchedAt honest no-date value and debug render", () => {
  const BASE_META: CatalogMeta = {
    source: "generated",
    fetchedAt: null,
    modelCount: 2,
  };

  async function catalogBlockOf(meta: CatalogMeta) {
    activateProfile(PROFILE);
    setCatalogMeta(meta);
    const dir = mkdtempSync(join(tmpdir(), "catalog-registration-"));
    try {
      const report = await buildDebugReport({ agentDir: dir });
      return (report.metadata as { catalog?: Record<string, unknown> }).catalog;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  test("a dateless snapshot catalogMeta() returns fetchedAt null", () => {
    setCatalogMeta(BASE_META);
    expect(catalogMeta().fetchedAt).toBeNull();
  });

  test("the debug report renders fetched_at as null when the snapshot has no date", async () => {
    const catalog = await catalogBlockOf(BASE_META);
    expect(catalog?.fetched_at).toBeNull();
    expect(catalog?.source).toBe("generated");
    expect(catalog?.model_count).toBe(2);
  });

  test("the debug report renders fetched_at verbatim when the snapshot is dated", async () => {
    const dated: CatalogMeta = {
      ...BASE_META,
      fetchedAt: "2026-12-24T10:00:00.000Z",
    };
    const catalog = await catalogBlockOf(dated);
    expect(catalog?.fetched_at).toBe("2026-12-24T10:00:00.000Z");
  });
});

describe("AC4 — nonChatModelIds is the record shape the accessor consumes", () => {
  const RECORD: Readonly<Record<string, string>> = {
    "gpt-image-1": "image",
    "text-embedding-3-small": "embedding",
  };

  test("a record install is returned by NON_CHAT_MODEL_IDS and classifies its ids", () => {
    setCatalogAccess(
      accessFixture({
        nonChatModelIds: () => RECORD,
      }),
    );
    const ids = NON_CHAT_MODEL_IDS();
    expect(ids["gpt-image-1"]).toBe("image");
    expect(ids["text-embedding-3-small"]).toBe("embedding");
    expect(ids["chat-model"]).toBeUndefined();
  });

  test("the declared shape admits the record install (type-level pin)", () => {
    // Compile-time: the record install must satisfy the interface declaration.
    const access: CatalogAccess = accessFixture({
      nonChatModelIds: () => RECORD,
    });
    setCatalogAccess(access);
    expect(typeof access.nonChatModelIds).toBe("function");
  });

  test("the declared access type exposes the record return shape", () => {
    const access = accessFixture({ nonChatModelIds: () => RECORD });
    const ids: Readonly<Record<string, string>> | undefined =
      access.nonChatModelIds?.();
    expect(ids?.["gpt-image-1"]).toBe("image");
  });
});
