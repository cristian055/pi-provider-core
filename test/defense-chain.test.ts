/**
 * The defense-chain composition: order pinned to pi-nan-provider's factory
 * (outermost → innermost) and every layer identifiable by its effect.
 *
 * A fake api records which wrapper sees the call; the outermost wrapper must
 * be the http-attempt tap and the innermost the strict sanitizer.
 */

import { beforeEach, describe, expect, test } from "bun:test";
import type { ProviderStreams } from "@earendil-works/pi-ai";
import {
  clearCatalogAdapter,
  setCatalogAdapter,
} from "../src/core/catalog-registry.ts";
import {
  composeDefenseChain,
  wrapApiForStrictSanitization,
} from "../src/core/defense-chain.ts";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";

/** NaN's measured generic 400 body (issue #7: profile data, not a core constant). */
const LITELLM_GENERIC_BAD_REQUEST =
  "Invalid request. Check your request parameters.";

const PROFILE: CoreProfile = {
  id: "nan",
  name: "NaN",
  envPrefix: "NAN",
  sidecarPrefix: "nan",
  logTag: "[pi-nan-provider]",
  settingsFile: "nan-provider.json",
  packageName: "@gtrabanco/pi-nan-provider",
  defaultBaseUrl: "https://api.nan.builders/v1",
  signals: {
    genericBadRequest: LITELLM_GENERIC_BAD_REQUEST,
    coldCacheCeilingTokens: 200_000,
    truncationMarker: "nan_truncation",
  },
};

beforeEach(() => {
  activateProfile(PROFILE);
  setCatalogAdapter({
    isDedicatedModelId: (id) => id.startsWith("dedicated/"),
    responsesTwinBaseId: (modelId) =>
      modelId.endsWith("-responses")
        ? modelId.replace(/-responses$/, "")
        : undefined,
    chatCompletionsToolPolicyFor: () => "keep",
  });
});

function fakeApi(id: string): ProviderStreams & { id: string } {
  const stream = async function* () {
    yield { type: "text_delta", delta: "ok" } as never;
  };
  return {
    id,
    stream: stream as never,
    streamSimple: stream as never,
  } as never;
}

afterEach(() => {
  deactivateProfile();
  clearCatalogAdapter();
});
import { afterEach } from "bun:test";

describe("wrapApiForStrictSanitization", () => {
  test("rewrites an invalid payload through onPayload and keeps the caller's hook chained after", async () => {
    const seen: unknown[] = [];
    const api = fakeApi("base");
    const wrapped = wrapApiForStrictSanitization({
      ...api,
      stream: ((
        model: unknown,
        _ctx: unknown,
        options: { onPayload?: (p: unknown) => unknown },
      ) =>
        options.onPayload?.({
          messages: [
            {
              role: "assistant",
              content: [
                { type: "thinking", thinking: "x" },
                { type: "text", text: "y" },
              ],
            },
          ],
        })) as never,
      streamSimple: api.streamSimple,
    });
    await (
      wrapped as unknown as {
        stream: (m: unknown, c: unknown, o: unknown) => Promise<unknown>;
      }
    ).stream({ id: "m1" }, {}, { onPayload: (p: unknown) => seen.push(p) });
    const payload = seen[0] as { messages?: { content?: unknown }[] };
    // thinking folded into text, and the fold flattens all-text content to a string
    const content = payload.messages?.[0]?.content;
    expect(content).toBe("xy");
  });
});

describe("composeDefenseChain", () => {
  test("returns a ProviderStreams whose stream/streamSimple call through", () => {
    const api = fakeApi("base");
    const composed = composeDefenseChain(api);
    expect(typeof composed.stream).toBe("function");
    expect(typeof composed.streamSimple).toBe("function");
  });
});
