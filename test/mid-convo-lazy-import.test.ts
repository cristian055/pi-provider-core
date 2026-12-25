/**
 * Contract test for the lazy pi-ai stream factory's failure path (review
 * finding F1, from the coherence-review cycle 1 on issue #14).
 *
 * The mid-conversation repair path resolves pi-ai lazily (`import()`), because
 * the host package may be absent in a server-side consumer (issue #14 made all
 * peers optional). The buffered stream proxy must have an armed failure path:
 * when the lazy pi-ai resolution fails, the consumer's `for await` must still
 * end with a terminal error event carrying the gateway's own error — never a
 * microtask spin, never an unhandled rejection hanging the event loop.
 *
 * Written RED-first: at the reviewed head the proxy spins forever, so this
 * test times out. The mock replaces the pi-ai namespace with one whose factory
 * throws on first use — the host-free shape. The factory returns synchronously
 * (probes: a promise-returning factory makes Bun flag an unhandled rejection
 * in a shared worker once the real module is cached by a sibling file; a sync
 * factory cannot), so the failure surfaces exactly where the lazy import is
 * consumed.
 */

import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";
import {
  clearCatalogAdapter,
  setCatalogAdapter,
} from "../src/core/catalog-registry.ts";
import { withMidConvoSystemGuard } from "../src/core/mid-convo-system.ts";

/** NaN's measured generic 400 body (issue #7: profile data, not a core constant). */
const LITELLM_GENERIC_BAD_REQUEST =
  "Invalid request. Check your request parameters.";

const PROFILE: CoreProfile = {
  id: "nan",
  name: "NaN",
  envPrefix: "NAN",
  sidecarPrefix: "nan",
  logTag: "[contract-test]",
  settingsFile: "nan-provider.json",
  packageName: "pi-provider-core",
  defaultBaseUrl: "https://api.nan.builders/v1",
  signals: {
    genericBadRequest: LITELLM_GENERIC_BAD_REQUEST,
    coldCacheCeilingTokens: 200_000,
    truncationMarker: "nan_truncation",
  },
};

const MID_CONVO_CONTEXT = {
  messages: [
    { role: "system", content: "head" },
    { role: "user", content: "hi" },
    { role: "system", content: "tool redefinition" },
  ],
} as never;

const MODEL = {
  id: "m",
  compat: { supportsMidConvoSystemMessages: true },
  contextWindow: 200_000,
} as never;

const HOSTLESS_ERROR = "Cannot find package '@earendil-works/pi-ai'";

mock.module("@earendil-works/pi-ai", () => ({
  createAssistantMessageEventStream: () => {
    throw new Error(HOSTLESS_ERROR);
  },
  collapseSystemMessages: () => {
    throw new Error(HOSTLESS_ERROR);
  },
}));

beforeEach(() => {
  activateProfile(PROFILE);
  setCatalogAdapter({
    isDedicatedModelId: () => false,
    responsesTwinBaseId: () => undefined,
    chatCompletionsToolPolicyFor: () => "keep",
  });
});

afterEach(() => {
  deactivateProfile();
  clearCatalogAdapter();
});

describe("mid-convo lazy import failure (F1)", () => {
  test("consumer is released with the gateway error when pi-ai cannot be resolved", async () => {
    // The inner stream yields exactly one terminal error event: NaN's opaque
    // 400 on a request that carries mid-conversation system messages, so the
    // repair branch buffers it into the lazy proxy and awaits pi-ai.
    const gatewayError = {
      role: "assistant",
      content: [],
      api: "openai-completions",
      provider: "nan",
      model: "m",
      usage: {},
      stopReason: "error",
      errorMessage: LITELLM_GENERIC_BAD_REQUEST,
      timestamp: Date.now(),
    } as never;
    const inner = {
      id: "inner",
      stream: () =>
        (async function* () {
          yield {
            type: "error",
            reason: "error",
            error: gatewayError,
          } as never;
        })(),
      streamSimple: () => {
        throw new Error("not used in this test");
      },
    } as never;

    const api = withMidConvoSystemGuard(inner, {
      sink: { record: () => {} },
    });

    const events: { type: string; error?: { errorMessage?: string } }[] = [];
    const consume = (async () => {
      for await (const event of api.stream(
        MODEL,
        MID_CONVO_CONTEXT,
      ) as unknown as AsyncIterable<{
        type: string;
        error?: { errorMessage?: string };
      }>) {
        events.push(event);
      }
    })();

    // At the reviewed head this never settles: the proxy spins microtasks
    // while its lazy pi-ai resolution fails. The fix releases the consumer.
    const outcome = await Promise.race([
      consume.then(
        () => "completed" as const,
        () => "threw" as const,
      ),
      new Promise<"timeout">((resolve) =>
        setTimeout(() => resolve("timeout"), 2_000),
      ),
    ]);
    expect(outcome).toBe("completed");

    // The buffered gateway error must be the terminal event the caller sees.
    const terminal = events.at(-1);
    expect(terminal?.type).toBe("error");
    expect(terminal?.error?.errorMessage).toBe(LITELLM_GENERIC_BAD_REQUEST);
  });
});
