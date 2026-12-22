/**
 * Backward-compatibility pins: the core must reproduce the provider packages'
 * env semantics byte-for-byte, because existing installs keep their env vars.
 *
 * Every case here mirrors a behavior from pi-nan-provider / pi-qdiv0-unlimited
 * at 1.10/1.11 (see the providers' AGENTS.md env sections).
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  activateProfile as activate,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";

const NAN: CoreProfile = {
  id: "nan",
  name: "NaN",
  envPrefix: "NAN",
  sidecarPrefix: "nan",
  logTag: "[pi-roam-nan-provider]",
  settingsFile: "nan-provider.json",
  packageName: "@gtrabanco/pi-nan-provider",
  defaultBaseUrl: "https://api.nan.builders/v1",
  signals: {
    genericBadRequest: "Invalid request. Check your request parameters.",
    coldCacheCeilingTokens: 200_000,
    truncationMarker: "nan_truncation",
  },
};

const QDIV0: CoreProfile = {
  id: "qdiv0",
  name: "QDivZero",
  envPrefix: "QDIV0",
  sidecarPrefix: "qdiv0",
  logTag: "[pi-qdiv0-unlimited]",
  settingsFile: "qdiv0-provider.json",
  packageName: "pi-qdiv0-unlimited",
  defaultBaseUrl: "https://api.qdiv0.com/v1",
  signals: {
    genericBadRequest: "GPU selection or capacity is unavailable.",
    coldCacheCeilingTokens: 0,
    truncationMarker: "nan_truncation",
  },
};

beforeEach(() => deactivateProfile());
afterEach(() => {
  deactivateProfile();
  for (const key of Object.keys(process.env)) {
    if (
      key.startsWith("NAN_") ||
      key.startsWith("QDIV0_") ||
      key.startsWith("PI_CORE_")
    ) {
      delete process.env[key];
    }
  }
});

describe("historical env families keep their names per provider", () => {
  test("NAN_ADMISSION_MODE exists on the nan profile via envFamilyName", async () => {
    activate(NAN);
    const { envFamilyName } = await import("../src/core/base-url.ts");
    expect(envFamilyName("ADMISSION_MODE")).toBe("NAN_ADMISSION_MODE");
  });

  test("QDIV0_ADMISSION_MODE exists on the qdiv0 profile", async () => {
    activate(QDIV0);
    const { envFamilyName } = await import("../src/core/base-url.ts");
    expect(envFamilyName("ADMISSION_MODE")).toBe("QDIV0_ADMISSION_MODE");
  });

  test("sidecar files keep their historical names per provider", async () => {
    activate(NAN);
    const { cacheAnomalyFile } = await import("../src/core/cache-anomaly.ts");
    expect(cacheAnomalyFile()).toBe("nan-cache-anomalies.jsonl");
    const { responseRaysFile } = await import("../src/core/response-rays.ts");
    expect(responseRaysFile()).toBe("nan-response-rays.jsonl");
    const { httpAttemptsFile } = await import("../src/core/http-attempts.ts");
    expect(httpAttemptsFile()).toBe("nan-http-attempts.jsonl");

    activate(QDIV0);
    expect(cacheAnomalyFile()).toBe("qdiv0-cache-anomalies.jsonl");
  });

  test("the settings file derives from the profile", async () => {
    activate(NAN);
    const { stateFile } = await import("../src/core/provider-state.ts");
    expect(stateFile()).toBe("nan-provider.json");
    activate(QDIV0);
    expect(stateFile()).toBe("qdiv0-provider.json");
  });
});

describe("gateway signals stay per provider", () => {
  test("the generic 400 body answers from the active profile", async () => {
    activate(NAN);
    const co = await import("../src/core/context-overflow-classifier.ts");
    expect(co.genericBadRequest()).toBe(
      "Invalid request. Check your request parameters.",
    );
    activate(QDIV0);
    expect(co.genericBadRequest()).toBe(
      "GPU selection or capacity is unavailable.",
    );
  });

  test("the cold-cache ceiling is env-overridable, profile as default", async () => {
    activate(NAN);
    const co = await import("../src/core/context-overflow-classifier.ts");
    expect(co.coldCacheCeilingTokens()).toBe(200_000);
    process.env.NAN_COLD_CACHE_CEILING_TOKENS = "150000";
    expect(co.coldCacheCeilingTokens()).toBe(150_000);
  });

  test("the truncation marker comes from the profile", async () => {
    activate(NAN);
    const guard = await import("../src/core/reasoning-only-stream-guard.ts");
    expect(guard.truncationMarker()).toBe("nan_truncation");
  });
});
