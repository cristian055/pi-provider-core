/**
 * Deferred `<provider>_gpu_*` tools (issue #120, S4/S9). One tool per step with a
 * small TypeBox schema, outputSchema for codemode structuredContent, and
 * annotations that let permission hooks separate read-only inspection from
 * spending/destructive actions.
 */

import { type Static, Type } from "typebox";
import type {
  AgentToolResult,
  ToolDefinition,
} from "@earendil-works/pi-coding-agent";
import { activeProfile } from "./profile.ts";
import { capText } from "./text-cap.ts";
import { resolveProviderApiKeyFromRegistry } from "./api-key.ts";
import { ProviderGpuCli } from "./cli.ts";
import {
  checkGpu,
  downloadGpu,
  formatDownloadText,
  formatGpuError,
  formatPublishText,
  formatQuotesText,
  formatShowText,
  formatStatusText,
  formatStopText,
  getGpuStatus,
  launchGpu,
  preparePythonGpu,
  publishGpu,
  quoteGpu,
  showGpu,
  stopGpu,
  type GpuOperationDeps,
} from "./operations.ts";

export const GPU_TOOL_NAMES = [
  "<provider>_gpu_status",
  "<provider>_gpu_check",
  "<provider>_gpu_check_image",
  "<provider>_gpu_check_tensor",
  "<provider>_gpu_prepare_python",
  "<provider>_gpu_quote",
  "<provider>_gpu_launch",
  "<provider>_gpu_jobs",
  "<provider>_gpu_show",
  "<provider>_gpu_stop",
  "<provider>_gpu_download",
  "<provider>_gpu_publish",
] as const;
export type GpuToolName = (typeof GPU_TOOL_NAMES)[number];

const GPU_NAMESPACE = {
  name: () => `${activeProfile().id.toLowerCase()}_gpu`,
  aliases: [] as const,
  /** Resolved per read so importing the module before `activateProfile()` is safe. */
  get description(): string {
    return `${activeProfile().name} Dedicated GPU: deterministic CLI policy, quotes, human-approved launches and jobs.`;
  },
};

const OUT_SCHEMA = Type.Object(
  {
    error: Type.Optional(Type.Boolean()),
    code: Type.Optional(Type.String()),
    message: Type.Optional(Type.String()),
    text: Type.Optional(Type.String()),
  },
  { additionalProperties: true },
);

interface GpuToolDetails {
  error?: boolean;
  code?: string;
  message?: string;
}

function success(
  text: string,
  structured: Record<string, unknown>,
): AgentToolResult<GpuToolDetails | undefined> {
  return {
    content: [{ type: "text" as const, text: capText(text) }],
    details: undefined,
    structuredContent: { text, ...structured } as never,
  };
}

function failure(error: unknown): AgentToolResult<GpuToolDetails> {
  const text = `${activeProfile().name} GPU tool failed: ${formatGpuError(error)}`;
  const code = (error as { code?: unknown } | undefined)?.code;
  const details: GpuToolDetails = {
    error: true,
    ...(typeof code === "string" ? { code } : {}),
    message: capText(text),
  };
  return {
    content: [{ type: "text" as const, text: capText(text) }],
    details,
    isError: true,
    structuredContent: details as never,
  };
}

function depsFor(
  deps: GpuOperationDeps,
  ctx: { modelRegistry?: unknown } | undefined,
): GpuOperationDeps {
  if (deps.resolveApiKey) return deps;
  return {
    ...deps,
    // The personal API key authorizes the GPU plane (2026-12-21 correction,
    // provider support): registry → stored credential → the provider API key.
    resolveApiKey: () =>
      resolveProviderApiKeyFromRegistry(
        ctx?.modelRegistry as
          | {
              getApiKeyForProvider?(
                provider: string,
              ): Promise<string | undefined>;
            }
          | undefined,
      ),
  };
}

function cliOf(deps: GpuOperationDeps): ProviderGpuCli {
  return new ProviderGpuCli({
    ...(deps.exec ? { exec: deps.exec } : {}),
    ...(deps.cliTimeoutMs !== undefined
      ? { timeoutMs: deps.cliTimeoutMs }
      : {}),
  });
}

// ── parameter schemas ──────────────────────────────────────────────────────

const EMPTY_PARAMS = Type.Object({});

const CHECK_PARAMS = Type.Object({
  kind: Type.Optional(
    Type.Union([
      Type.Literal("inference"),
      Type.Literal("train"),
      Type.Literal("finetune"),
      Type.Literal("abliterate"),
      Type.Literal("simulation"),
      Type.Literal("quantize"),
      Type.Literal("tensor"),
      Type.Literal("python"),
      Type.Literal("docker"),
      Type.Literal("isolated"),
    ]),
  ),
  model: Type.Optional(
    Type.String({ description: "Hugging Face OWNER/MODEL" }),
  ),
  file: Type.Optional(
    Type.String({ description: "Tensor script path when kind=tensor" }),
  ),
  spot: Type.Optional(Type.Boolean()),
  lora: Type.Optional(Type.String()),
  textOnly: Type.Optional(Type.Boolean()),
  contextLength: Type.Optional(Type.Integer()),
  maxSequences: Type.Optional(Type.Integer()),
  sequenceLength: Type.Optional(Type.Integer()),
  quantization: Type.Optional(Type.String()),
  basePrecision: Type.Optional(Type.String()),
  adapter: Type.Optional(Type.Boolean()),
});

const CHECK_IMAGE_PARAMS = Type.Object({
  directory: Type.String({
    description:
      "Private local OCI/Docker schema 2 directory with blobs/sha256",
  }),
  digest: Type.String({
    description:
      "Trusted linux/amd64 manifest digest: sha256:<64 lowercase hex>",
  }),
});

const CHECK_TENSOR_PARAMS = Type.Object({
  file: Type.String({
    description: "Path to the tensor script, up to 64 KiB UTF-8",
  }),
});

const PREPARE_PYTHON_PARAMS = Type.Object({
  script: Type.String({
    description: "Path to the Python script (packed offline, never executed)",
  }),
  input: Type.Optional(
    Type.String({ description: "Optional input file path" }),
  ),
  out: Type.String({ description: "Fresh private output path for job.json" }),
});

const QUOTE_PARAMS = Type.Object({
  kind: Type.Optional(
    Type.Union([
      Type.Literal("inference"),
      Type.Literal("train"),
      Type.Literal("finetune"),
      Type.Literal("abliterate"),
      Type.Literal("simulation"),
      Type.Literal("quantize"),
      Type.Literal("tensor"),
      Type.Literal("python"),
      Type.Literal("docker"),
      Type.Literal("isolated"),
    ]),
  ),
  model: Type.Optional(Type.String()),
  file: Type.Optional(Type.String()),
  minutes: Type.Optional(
    Type.Integer({
      minimum: 5,
      maximum: 120,
      description: "Rental minutes, 5–120 (default 15)",
    }),
  ),
  region: Type.Optional(Type.String()),
  spot: Type.Optional(Type.Boolean()),
  lora: Type.Optional(Type.String()),
  textOnly: Type.Optional(Type.Boolean()),
  contextLength: Type.Optional(Type.Integer()),
  maxSequences: Type.Optional(Type.Integer()),
  dataId: Type.Optional(Type.String()),
  steps: Type.Optional(Type.Integer()),
  sequenceLength: Type.Optional(Type.Integer()),
  learningRate: Type.Optional(Type.Number()),
  seed: Type.Optional(Type.Integer()),
  rank: Type.Optional(Type.Integer()),
  basePrecision: Type.Optional(Type.String()),
  adapter: Type.Optional(Type.Boolean()),
  quantization: Type.Optional(Type.String()),
  diffusion: Type.Optional(Type.Number()),
  resumeFrom: Type.Optional(Type.String()),
});

const LAUNCH_PARAMS = Type.Object({
  quoteId: Type.String({
    description:
      "Quote id from <provider>_gpu_quote; a human approval record must exist for it",
  }),
  maxEur: Type.Optional(
    Type.Union([Type.String(), Type.Number()], {
      description: "Optional max EUR; must match the approved cap",
    }),
  ),
});

const SHOW_PARAMS = Type.Object({
  jobId: Type.String({
    description: "Job id returned by launch (deployment.id)",
  }),
});

const STOP_PARAMS = Type.Object({
  jobId: Type.Optional(Type.String({ description: "Managed job id to stop" })),
  deploymentId: Type.Optional(
    Type.String({ description: "Inference deployment id to stop" }),
  ),
  id: Type.Optional(Type.String()),
  kind: Type.Optional(
    Type.Union([Type.Literal("job"), Type.Literal("inference")]),
  ),
});

const DOWNLOAD_PARAMS = Type.Object({
  jobId: Type.String(),
  out: Type.String({
    description: "Fresh private path for the downloaded tar archive",
  }),
});

const PUBLISH_PARAMS = Type.Object({
  jobId: Type.String(),
  privateRepo: Type.String({
    description: "New private personal repository OWNER/NEW_NAME",
  }),
  confirm: Type.Boolean({ description: "Must be true; mapped to --confirm" }),
  wait: Type.Optional(
    Type.Boolean({
      description: "Use --wait only if CLI help proves it is supported",
    }),
  ),
});

// ── tool definitions ───────────────────────────────────────────────────────

export function gpuTools(deps: GpuOperationDeps = {}): ToolDefinition[] {
  const exec = <
    T extends object,
    R extends AgentToolResult<GpuToolDetails | undefined>,
  >(
    params: T,
    ctx: unknown,
    run: (callDeps: GpuOperationDeps) => Promise<R>,
  ): Promise<R | AgentToolResult<GpuToolDetails>> => {
    const callDeps = depsFor(
      deps,
      ctx as { modelRegistry?: unknown } | undefined,
    );
    return run(callDeps).catch((error: unknown) => failure(error));
  };

  return [
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_status`,
      label: `${activeProfile().name} GPU Status`,
      description:
        "Read-only Dedicated GPU status: lists active dedicated endpoints via GET /dedicated/v1/models with the personal key even without the CLI, and adds CLI balance (available_micros), active jobs and deployments when the GPU CLI 0.2.14+ is available. Never prints credentials or raw status JSON.",
      parameters: EMPTY_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (_toolCallId, _params, _signal, _onUpdate, ctx) =>
        exec({}, ctx, async (callDeps) => {
          const status = await getGpuStatus(callDeps);
          return success(
            formatStatusText(status),
            status as unknown as Record<string, unknown>,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_check`,
      label: `${activeProfile().name} GPU Check`,
      description:
        "Check eligibility/pricing metadata for an inference model or a managed job kind (`gpu check` / `gpu jobs check`) without reserving credit. Managed job kinds require CLI 0.2.14+ and capabilities proving the exact kind and rental mode; arbitrary Python/Docker/isolated workloads always stop. Use the same flags when quoting.",
      parameters: CHECK_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof CHECK_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await checkGpu(params, callDeps);
          const text = `GPU check result:\n${JSON.stringify(result)}`;
          return success(text, result);
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_check_image`,
      label: `${activeProfile().name} GPU Check Image`,
      description:
        "Offline-only validation of a restricted OCI/Docker schema 2 image directory against a trusted manifest digest (`gpu jobs check-image`). Requires local_only=true, hosted_execution=false, profile=app-v1 and a matching digest. Never fetches, unpacks, runs Docker or weakens isolation.",
      parameters: CHECK_IMAGE_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof CHECK_IMAGE_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await cliOf(callDeps).checkImage(
            params.directory,
            params.digest,
          );
          return success(
            `Image check local_only=true profile=app-v1 digest=${params.digest}`,
            result,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_check_tensor`,
      label: `${activeProfile().name} GPU Check Tensor`,
      description:
        "Offline syntax/operation check for a managed tensor script (`gpu jobs check-tensor`), returning local_only=true. It parses without executing; unsupported operations/sizes are reported and never worked around by running the script.",
      parameters: CHECK_TENSOR_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof CHECK_TENSOR_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await cliOf(callDeps).checkTensor(params.file);
          return success(
            `Tensor check local_only=true for ${params.file}`,
            result,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_prepare_python`,
      label: `${activeProfile().name} GPU Prepare Python`,
      description:
        "Package one Python script and optional input file into a local job.json offline (`gpu jobs prepare-python`), returning local_only=true, output_bytes and sha256. The bundle contains plaintext source/base64 data: never upload it as a dataset, paste it in chat or commit it; arbitrary hosted Python remains STOP.",
      parameters: PREPARE_PYTHON_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { destructiveHint: false },
      execute: async (
        _toolCallId,
        params: Static<typeof PREPARE_PYTHON_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await preparePythonGpu(params, callDeps);
          return success(
            `Prepared local bundle: output_bytes=${String(result.output_bytes)} sha256=${String(result.sha256)} (keep private; never upload as dataset).`,
            result,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_quote`,
      label: `${activeProfile().name} GPU Quote`,
      description:
        "Request free GPU quotes (`gpu quote` for inference, `gpu jobs quote`/`tensor` for managed jobs) with 5–120 minutes. Returns/ caches quote ids, GPU/region/Spot risk, hourly and max_cost_micros (integer micros; ceiling for approval) and expiry. Managed kinds require capabilities with the exact kind and mode; arbitrary Python/Docker always stop. Compare offers before any approval; never increase a cap to make an offer fit.",
      parameters: QUOTE_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof QUOTE_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await quoteGpu(params, callDeps);
          return success(formatQuotesText(result.quotes), {
            kind: result.kind,
            quotes: result.quotes,
          });
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_launch`,
      label: `${activeProfile().name} GPU Launch`,
      description:
        "Launch a quoted paid endpoint/job with the approved maximum (`gpu launch` / `gpu jobs launch`). Refuses without an unexpired human approval created by `the provider gpu approve command <quote-id> --max-eur ...`; refuses an increased or mismatching cap; sends consent flags only from the quote matrix. Uncertain/malformed responses become launch_outcome_unknown and must be verified via status/jobs before any retry — never retried blindly.",
      parameters: LAUNCH_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { destructiveHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof LAUNCH_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await launchGpu(params, callDeps);
          return success(
            `Launched quote ${result.quoteId}: deployment.id=${result.deploymentId}${result.endpointId ? ` endpoint_id=${result.endpointId}` : ""}. Track it with <provider>_gpu_show.`,
            result as unknown as Record<string, unknown>,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_jobs`,
      label: `${activeProfile().name} GPU Jobs`,
      description:
        "List managed GPU jobs (`gpu jobs ls --json`). If unavailable_jobs is positive some rentals may still be billing: check rental status separately with <provider>_gpu_show. Read-only and never delays monitoring/stopping an existing rental.",
      parameters: EMPTY_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (_toolCallId, _params, _signal, _onUpdate, ctx) =>
        exec({}, ctx, async (callDeps) => {
          const result = await cliOf(callDeps).jobsList();
          const jobs = Array.isArray(result.jobs) ? result.jobs : [];
          const unavailable =
            typeof result.unavailable_jobs === "number"
              ? result.unavailable_jobs
              : 0;
          const lines = [
            `GPU jobs (${jobs.length} listed${unavailable > 0 ? `, unavailable_jobs=${unavailable} — some rentals may still be billing; check rental status separately` : ""}):`,
          ];
          for (const job of jobs) {
            if (job && typeof job === "object") {
              const row = job as Record<string, unknown>;
              lines.push(
                `  ${String(row.id ?? "?")} · job_state=${String(row.job_state ?? "?")} · status=${String(row.status ?? "?")} · artifact_bytes=${String(row.artifact_bytes ?? "?")}`,
              );
            }
          }
          return success(lines.join("\n"), result);
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_show`,
      label: `${activeProfile().name} GPU Show`,
      description:
        "Inspect one managed GPU job (`gpu jobs show ID --json`): job_state, rental status, artifact_bytes, failure_code, checkpoint/expiry and release verification (terminal status plus billing_ended_at). Use after an uncertain launch or before resuming/publishing.",
      parameters: SHOW_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { readOnlyHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof SHOW_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await showGpu(params.jobId, callDeps);
          return success(
            formatShowText(result),
            result as unknown as Record<string, unknown>,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_stop`,
      label: `${activeProfile().name} GPU Stop`,
      description:
        "Stop a managed job (`gpu jobs stop ID`) or inference deployment (`gpu stop ID`) and verify release with terminal rental status plus billing_ended_at. A missing billing_ended_at while stopping means release is not established; report it and do not retry blindly.",
      parameters: STOP_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { destructiveHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof STOP_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const id = params.jobId ?? params.deploymentId ?? params.id;
          if (!id)
            throw new Error(
              "<provider>_gpu_stop needs jobId, deploymentId or id.",
            );
          const kind =
            params.kind ??
            (params.deploymentId && !params.jobId ? "inference" : "job");
          const result = await stopGpu({ id, kind }, callDeps);
          return success(
            formatStopText(result),
            result as unknown as Record<string, unknown>,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_download`,
      label: `${activeProfile().name} GPU Download`,
      description:
        "Download a completed job artifact tar into a fresh private path (`gpu jobs download JOB_ID --out FILE --json`) and inspect it safely: lists entries and reads only a bounded root report.json directly from the archive bytes, never extracts files, never follows links/traversal and treats the archive as untrusted.",
      parameters: DOWNLOAD_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { destructiveHint: false },
      execute: async (
        _toolCallId,
        params: Static<typeof DOWNLOAD_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await downloadGpu(params, callDeps);
          return success(
            formatDownloadText(result),
            result as unknown as Record<string, unknown>,
          );
        }),
    },
    {
      name: `${activeProfile().id.toLowerCase()}_gpu_publish`,
      label: `${activeProfile().name} GPU Publish`,
      description:
        "Publish a finished, completed job artifact to a new private personal Hugging Face repository (`gpu jobs publish`). Requires job_state=done with positive artifact_bytes, an OWNER/NAME private repo, explicit confirm=true (--confirm), HF_TOKEN exported locally (never read/printed) and --wait only after CLI help proves support. Treat publication as a separate external action.",
      parameters: PUBLISH_PARAMS,
      outputSchema: OUT_SCHEMA,
      exposure: "deferred",
      namespace: GPU_NAMESPACE as never,
      annotations: { destructiveHint: true },
      execute: async (
        _toolCallId,
        params: Static<typeof PUBLISH_PARAMS>,
        _signal,
        _onUpdate,
        ctx,
      ) =>
        exec(params, ctx, async (callDeps) => {
          const result = await publishGpu(params, callDeps);
          return success(
            formatPublishText(result),
            result as unknown as Record<string, unknown>,
          );
        }),
    },
  ];
}
