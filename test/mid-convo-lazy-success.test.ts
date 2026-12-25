/**
 * Contract test for the lazy pi-ai stream proxy's success path (review finding
 * F1's companion scenario, from the coherence-review cycle 1 on issue #14):
 * the buffered proxy must remain transparent when the module resolves —
 * events arrive in order and the stream ends normally for the consumer.
 *
 * Lives in its own file because Bun's `mock.module` is file-isolated. The
 * mock replaces the factory's stream with a shim `text_delta`, proving the
 * repair path routes the retried events through the lazily resolved module —
 * and implicitly that the proxy forwards them unharmed.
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
import type { AssistantMessageEvent } from "@earendil-works/pi-ai";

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

describe("mid-convo lazy import success path", () => {
  test("repair path forwards the retried stream through the lazy proxy when pi-ai resolves", async () => {
    mock.module("@earendil-works/pi-ai", () => ({
      createAssistantMessageEventStream: () => ({
        push() {},
        end() {},
        [Symbol.asyncIterator]: async function* () {
          yield {
            type: "text_delta",
            contentIndex: 0,
            delta: "repaired",
            partial: { role: "assistant", content: [] } as never,
          } as AssistantMessageEvent;
        },
      }),
      collapseSystemMessages: (context: unknown) => context,
    }));

    // The gateway 400 drives the repair branch: pi-ai resolves (mocked), the
    // retry streams through the real factory's shim, and the proxy forwards.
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
          } as AssistantMessageEvent;
        })(),
      streamSimple: () => {
        throw new Error("not used in this test");
      },
    } as never;

    const api = withMidConvoSystemGuard(inner, {
      sink: { record: () => {} },
    });
    const events: AssistantMessageEvent[] = [];
    for await (const event of api.stream(MODEL, MID_CONVO_CONTEXT)) {
      events.push(event);
    }
    expect(events.map((event) => event.type)).toEqual(["text_delta"]);
    const delta = events.at(-1);
    if (delta?.type === "text_delta") {
      expect(delta.delta).toBe("repaired");
    }
  });
});
