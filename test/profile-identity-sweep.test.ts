/**
 * Profile-derived identity sweep (AC3): sidecar names and log marks.
 *
 * The vendor-marks sweep (`core-vendor-marks.test.ts`) covers the qdiv0 marks
 * the acceptance criteria name. This suite pins the two remaining hard-coded
 * identity facts the same criterion covers in prose — a sidecar file name and
 * a log tag — so a second provider consuming the core never writes another
 * provider's sidecar nor logs under another provider's tag.
 */

import { afterEach, describe, expect, test } from "bun:test";
import {
  activateProfile,
  deactivateProfile,
  type CoreProfile,
} from "../src/core/profile.ts";
import {
  MID_CONVO_SYSTEM_SIDECAR,
  defaultMidConvoCollapsePath,
  midConvoSystemLogFile,
} from "../src/core/mid-convo-system.ts";
import { resolvePiAiSpecifier } from "../src/core/pi-ai-loader.ts";

const NAN: CoreProfile = {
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
  defaults: {},
};

const ACME: CoreProfile = {
  ...NAN,
  id: "acme",
  name: "Acme",
  envPrefix: "ACME",
  sidecarPrefix: "acme",
  logTag: "[acme-provider]",
  settingsFile: "acme-provider.json",
  packageName: "acme-provider",
  defaultBaseUrl: "https://api.acme.example/v1",
};

afterEach(() => {
  deactivateProfile();
});

describe("the mid-conversation sidecar name derives from the profile", () => {
  test("the sidecar name carries the profile's sidecar prefix, not a vendor literal", () => {
    activateProfile(ACME);
    expect(midConvoSystemLogFile()).toBe(
      `acme-${MID_CONVO_SYSTEM_SIDECAR}.jsonl`,
    );
    activateProfile(NAN);
    expect(midConvoSystemLogFile()).toBe(
      `nan-${MID_CONVO_SYSTEM_SIDECAR}.jsonl`,
    );
  });

  test("the default sidecar path ends with the profile-derived name", async () => {
    activateProfile(ACME);
    const path = await defaultMidConvoCollapsePath();
    expect(path.endsWith("acme-mid-convo-system.jsonl")).toBe(true);
  });
});

describe("the lazy pi-ai loader warns under the profile's log tag", () => {
  test("the anchorless warning carries the profile tag, never a vendor literal", () => {
    const warnings: string[] = [];
    activateProfile(ACME);
    resolvePiAiSpecifier("@earendil-works/pi-ai", {
      anchorUrl: undefined,
      warn: (message: string) => warnings.push(message),
      resolve: (specifier: string) => specifier,
    });
    expect(warnings.length).toBe(1);
    expect(warnings[0]).toContain("[acme-provider]");
    expect(warnings[0]).not.toContain("nan-provider");
  });
});
