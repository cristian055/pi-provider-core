/**
 * Profile: the single parameter surface of the core.
 *
 * Pinned behaviors (mirrors pi-nan-provider's env semantics — never breaking):
 *   - precedence: provider-historical env first, aliases, then the generic
 *     PI_CORE_* knob;
 *   - sidecar names derive per provider, keeping on-disk history intact;
 *   - reading env without an active profile is a loud bug, not a default.
 */

import { afterEach, describe, expect, test } from "bun:test";
import {
  CORE_ENV_PREFIX,
  activeProfile,
  activateProfile,
  deactivateProfile,
  envCandidates,
  resolveEnv,
  resolveEnvPrefix,
  resolveEnvFlag,
  sidecarFile,
  type CoreProfile,
} from "../src/core/profile.ts";

const BASE: CoreProfile = {
  id: "nan",
  name: "NaN",
  envPrefix: "NAN",
  sidecarPrefix: "nan",
  logTag: "[pi-nan-provider]",
  settingsFile: "nan-provider.json",
  packageName: "@gtrabanco/pi-nan-provider",
  defaultBaseUrl: "https://api.nan.builders/v1",
  signals: {
    genericBadRequest: "Invalid request. Check your request parameters.",
    coldCacheCeilingTokens: 200_000,
    truncationMarker: "nan_truncation",
  },
};

afterEach(() => {
  deactivateProfile();
  delete process.env.NAN_BASE_URL;
  delete process.env.PI_CORE_BASE_URL;
  delete process.env.NAN_MEDIA_MCP;
  delete process.env.PI_CORE_MEDIA_MCP;
  delete process.env.NAN_GPU_TOOLS;
});

describe("activateProfile", () => {
  test("reading env without a profile throws loudly", () => {
    expect(() => resolveEnv("BASE_URL")).toThrow(/no provider profile active/);
  });

  test("sidecarFile derives per provider and keeps history", () => {
    activateProfile(BASE);
    expect(sidecarFile("cache-anomalies")).toBe("nan-cache-anomalies.jsonl");

    activateProfile({
      ...BASE,
      id: "qdiv0",
      envPrefix: "QDIV0",
      sidecarPrefix: "qdiv0",
    });
    expect(sidecarFile("cache-anomalies")).toBe("qdiv0-cache-anomalies.jsonl");
  });

  test("profile is frozen after activation", () => {
    activateProfile(BASE);
    expect(Object.isFrozen(activeProfile())).toBe(true);
  });
});

describe("resolveEnv precedence", () => {
  test("provider-historical name wins over the generic core knob", () => {
    activateProfile(BASE);
    process.env.NAN_BASE_URL = "https://nan-first.example";
    process.env.PI_CORE_BASE_URL = "https://core-should-lose.example";
    expect(resolveEnv("BASE_URL")).toBe("https://nan-first.example");
  });

  test("generic PI_CORE knob answers when the family has no provider var", () => {
    activateProfile(BASE);
    process.env.PI_CORE_BASE_URL = "https://core-alias.example";
    expect(resolveEnv("BASE_URL")).toBe("https://core-alias.example");
  });

  test("envAliases sit between the historical name and the core knob", () => {
    activateProfile({ ...BASE, envAliases: { GPU_KEY: ["NAN_GPU_KEY"] } });
    process.env.PI_CORE_GPU_KEY = "core-key";
    expect(resolveEnv("GPU_KEY")).toBe("core-key");
    process.env.NAN_GPU_KEY = "alias-key";
    expect(resolveEnv("GPU_KEY")).toBe("alias-key");
  });

  test("a literal PROVIDER suffix is never expanded (prefix families use resolveEnvPrefix)", () => {
    activateProfile(BASE);
    process.env.NAN_CAPACITY_PROVIDER = "literal";
    expect(resolveEnv("CAPACITY_PROVIDER")).toBe("literal");
    delete process.env.NAN_CAPACITY_PROVIDER;
  });

  test("empty strings count as unset", () => {
    activateProfile(BASE);
    process.env.NAN_BASE_URL = "";
    expect(resolveEnv("BASE_URL")).toBeUndefined();
  });

  test("envCandidates documents the whole family in order", () => {
    activateProfile(BASE);
    expect(envCandidates("BASE_URL")).toEqual([
      "NAN_BASE_URL",
      `${CORE_ENV_PREFIX}_BASE_URL`,
    ]);
  });
});

describe("resolveEnvFlag", () => {
  test("capacity prefix family resolves via resolveEnvPrefix", () => {
    activateProfile(BASE);
    process.env.NAN_CAPACITY_MIMO = "1";
    expect(resolveEnvPrefix("CAPACITY_", "MIMO")).toBe("1");
    delete process.env.NAN_CAPACITY_MIMO;
    process.env.PI_CORE_CAPACITY_MIMO = "2";
    expect(resolveEnvPrefix("CAPACITY_", "MIMO")).toBe("2");
    delete process.env.PI_CORE_CAPACITY_MIMO;
    expect(resolveEnvPrefix("CAPACITY_", "MIMO")).toBeUndefined();
  });
  test("truthy tokens — including a historical 0-means-off override", () => {
    activateProfile(BASE);
    process.env.NAN_MEDIA_MCP = "1";
    expect(resolveEnvFlag("MEDIA_MCP", false)).toBe(true);
  });

  test("falsy tokens and undefined fall back correctly", () => {
    activateProfile(BASE);
    expect(resolveEnvFlag("MEDIA_MCP", true)).toBe(true);
    process.env.NAN_MEDIA_MCP = "0";
    expect(resolveEnvFlag("MEDIA_MCP", true)).toBe(false);
    process.env.NAN_MEDIA_MCP = "garbage";
    expect(resolveEnvFlag("MEDIA_MCP", true)).toBe(true);
  });
});
