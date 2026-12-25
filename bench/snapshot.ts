/**
 * Golden-output snapshot for the hot path (resource-optimization campaign).
 *
 * Runs the sanitizer, the marker detector and the admission classifier over a
 * fixed corpus and writes the JSON results to a file. `snapshot.json` (the
 * output produced at the pre-optimization commit) and the current run are
 * compared byte-for-byte by tools/snapshot-diff.sh — proof that the
 * optimizations changed no observable output.
 *
 * Usage: bun bench/snapshot.ts <out.json>
 */

import { writeFileSync } from "node:fs";
import { activateProfile, type CoreProfile } from "../src/core/profile.ts";
import { setCatalogAdapter } from "../src/core/catalog-registry.ts";
import { setCatalogAccess } from "../src/core/catalog-access.ts";
import { sanitizeOpenAICompatPayload } from "../src/core/openai-compat-sanitizer.ts";
import {
  isReasoningOnlyStreamChunk,
  REASONING_ONLY_STREAM_REASON,
} from "../src/core/reasoning-only-stream-guard.ts";
import { classifyAdmission429 } from "../src/core/admission.ts";
import { makeSnapshotTranscript } from "./fixture.ts";

/** NaN's measured generic 400 body (issue #7: profile data, not a core constant). */
const LITELLM_GENERIC_BAD_REQUEST =
  "Invalid request. Check your request parameters.";

const PROFILE: CoreProfile = {
  id: "nan",
  name: "NaN",
  envPrefix: "NAN",
  sidecarPrefix: "nan",
  logTag: "[snapshot]",
  settingsFile: "nan-provider.json",
  packageName: "pi-provider-core",
  defaultBaseUrl: "https://api.nan.builders/v1",
  signals: {
    genericBadRequest: LITELLM_GENERIC_BAD_REQUEST,
    coldCacheCeilingTokens: 200_000,
    truncationMarker: "nan_truncation",
  },
};
activateProfile(PROFILE);
setCatalogAdapter({
  isDedicatedModelId: (id) => id.startsWith("dedicated/"),
  responsesTwinBaseId: (id) =>
    id.endsWith("-responses") ? id.replace(/-responses$/, "") : undefined,
  chatCompletionsToolPolicyFor: () => "keep",
  nonChatModelIds: () => ({
    kokoro: "tts",
    whisper: "stt",
    "rerank-v2": "rerank",
  }),
});
setCatalogAccess({
  generatedModels: [],
  liveCapabilities: new Map(),
  measuredPins: new Map(),
} as never);

const out = process.argv[2];
if (!out) {
  console.error("usage: bun bench/snapshot.ts <out.json>");
  process.exit(2);
}

const transcripts = [2, 8, 40, 120].map((turns) =>
  makeSnapshotTranscript(turns),
);

// Edge messages the clean corpus never covers: every field-repair branch of
// the sanitizer, verified against the pre-optimization snapshot.
const edgeMessages: unknown[] = [
  // reasoning + reasoning_content both present: `reasoning` must be deleted.
  {
    role: "assistant",
    content: "plain",
    reasoning: "generic",
    reasoning_content: "kept",
  },
  // reasoning without reasoning_content: translated to reasoning_content.
  { role: "assistant", content: "plain", reasoning: "translated" },
  // reasoning_details stripped.
  {
    role: "assistant",
    content: "plain",
    reasoning_details: [{ type: "text" }],
  },
  // single text part (folds to string), multi text parts, empty array,
  // unknown part type, empty thinking, thinking fold, toolCall blocks,
  // cache_control survival, non-string arguments normalization.
  {
    role: "assistant",
    content: [{ type: "text", text: "one" }],
  },
  {
    role: "assistant",
    content: [
      { type: "text", text: "a" },
      { type: "text", text: "b" },
    ],
  },
  { role: "assistant", content: [] },
  {
    role: "assistant",
    content: [
      { type: "mystery", data: 1 },
      { type: "text", text: "keep" },
    ],
  },
  {
    role: "assistant",
    content: [
      { type: "thinking", thinking: "   " },
      { type: "text", text: "keep" },
    ],
  },
  {
    role: "assistant",
    content: [
      { type: "thinking", thinking: "reasoned" },
      { type: "text", text: "answered" },
    ],
  },
  {
    role: "assistant",
    content: [
      { type: "text", text: "labeled", cache_control: { type: "ephemeral" } },
    ],
  },
  {
    role: "assistant",
    content: [
      {
        type: "toolCall",
        id: "call_x",
        name: "read",
        arguments: { path: "a" },
      },
    ],
    tool_calls: [
      {
        id: "call_x",
        type: "function",
        function: { name: "read", arguments: '{"path":"a"}' },
      },
    ],
  },
  {
    role: "assistant",
    content: [{ type: "toolCall", id: "", name: "", arguments: { q: 1 } }],
  },
  {
    role: "assistant",
    content: null,
    tool_calls: [],
  },
  {
    role: "assistant",
    content: [{ type: "image_url", image_url: { url: "https://x/y.png" } }],
  },
  // tool-call repair family: empty id, planted collision with the mint,
  // orphan empty results, grammar (non-function) call untouched.
  {
    role: "assistant",
    content: null,
    tool_calls: [
      { id: "", type: "function", function: { name: "bash", arguments: "{}" } },
    ],
  },
  { role: "tool", tool_call_id: "call_real_1", content: "result" },
  {
    role: "assistant",
    content: null,
    tool_calls: [
      {
        id: "call_read_2_0",
        type: "function",
        function: { name: "read", arguments: "{}" },
      },
      { id: "", type: "function", function: { name: "read", arguments: "{}" } },
    ],
  },
  { role: "tool", tool_call_id: "", content: "orphan" },
  { role: "tool", tool_call_id: "", content: "orphan two" },
  {
    role: "assistant",
    content: null,
    tool_calls: [{ id: "g1", type: "custom", custom: { name: "grep" } }],
  },
];

function payloadWithEdge(roleMessages: unknown[]): Record<string, unknown> {
  return {
    model: "glm5.3",
    messages: roleMessages,
    stream: true,
  };
}

const sanitizer: unknown[] = [];
for (const payload of transcripts) {
  sanitizer.push(sanitizeOpenAICompatPayload(structuredClone(payload)));
  sanitizer.push(
    sanitizeOpenAICompatPayload(structuredClone(payload), { dedicated: true }),
  );
  sanitizer.push(
    sanitizeOpenAICompatPayload(structuredClone(payload), { dropTools: true }),
  );
  sanitizer.push(
    sanitizeOpenAICompatPayload(structuredClone(payload), {
      preserveStreamOptions: true,
    }),
  );
  sanitizer.push(
    sanitizeOpenAICompatPayload(structuredClone(payload), {
      preserveMaxCompletionTokens: true,
    }),
  );
  sanitizer.push(
    sanitizeOpenAICompatPayload(structuredClone(payload), {
      dropToolsUnlessEffortNone: true,
    }),
  );
  // /v1/responses payload family: repeated reasoning items with status.
  sanitizer.push({
    input: [
      { type: "reasoning", status: "completed", id: "r1", summary: [] },
      { type: "message", status: "completed", role: "user", content: "hi" },
      { type: "function_call", status: "completed", id: "f1" },
    ],
  });
}

// Edge-message batches, whole-corpus and per-message, with the interacting
// field-drop options.
const edgeBatches: unknown[][] = [
  edgeMessages,
  ...edgeMessages.map((message) => [message]),
];
for (const batch of edgeBatches) {
  sanitizer.push(sanitizeOpenAICompatPayload(payloadWithEdge(batch)));
  sanitizer.push(
    sanitizeOpenAICompatPayload(payloadWithEdge(batch), { dropTools: true }),
  );
  sanitizer.push(
    sanitizeOpenAICompatPayload(payloadWithEdge(batch), {
      preserveStreamOptions: true,
    }),
  );
}
// Dedicated-mode edge run (reasoning controls, remote images, response_format).
sanitizer.push(
  sanitizeOpenAICompatPayload(
    payloadWithEdge([
      ...edgeMessages,
      {
        role: "user",
        content: [
          { type: "text", text: "look" },
          {
            type: "image_url",
            image_url: { url: "https://remote.example/x.png" },
          },
          {
            type: "image_url",
            image_url: { url: "data:image/png;base64,AAA" },
          },
        ],
      },
    ]),
    { dedicated: true },
  ),
);
// Top-level field drops: store/stream_options/max_completion_tokens/empty tools.
sanitizer.push(
  sanitizeOpenAICompatPayload({
    ...payloadWithEdge(edgeMessages.slice(0, 4)),
    store: true,
    stream_options: { include_usage: true },
    max_completion_tokens: 4096,
    tools: [],
    tool_choice: "auto",
  }),
);

const chunkMarkers = [
  { nan_truncation: { reason: REASONING_ONLY_STREAM_REASON } },
  { response: { nan_truncation: { reason: REASONING_ONLY_STREAM_REASON } } },
  { nan_truncation: { reason: "other" } },
  { id: "chatcmpl-1", created: 1, choices: [] },
  null,
  "string",
  { response: { response_id: "x" } },
].map(isReasoningOnlyStreamChunk);

const admissions = [
  {
    input: {
      headers: new Headers({ "retry-after": "1" }),
      bodyText: "Rate limit exceeded",
    },
  },
  { input: { headers: { "retry-after": "600" }, bodyText: "{}" } },
  { input: { headers: {}, bodyText: "insufficient_quota: monthly limit" } },
  { input: { headers: new Headers({ "x-ratelimit-remaining": "3" }) } },
  { input: { headers: null, bodyText: "weird ✉ text" } },
].map(({ input }) => classifyAdmission429(input as never, 1_000_000));

const snapshot = JSON.stringify(
  { sanitizer, chunkMarkers, admissions },
  null,
  1,
);
writeFileSync(out, snapshot);
console.log(`snapshot written: ${out} (${snapshot.length} bytes)`);
