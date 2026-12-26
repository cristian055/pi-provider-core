/**
 * Vendor-marks sweep (AC3).
 *
 * The core is a shared engine: no provider another one would register may find
 * its own vendor marks in generic core texts, paths or router identities. The
 * sweep is the `rg -n "qdiv0|QDivZero|nan|NaN" src/core -g '*.ts'` the amended
 * acceptance criteria name (owner, issue #2, 2026-12-24: no vendor mark of any
 * kind), expressed as a test so a future module cannot quietly reintroduce
 * one.
 *
 * Allowed seams (documented, owner-decided — decisions D4):
 *   - `profile.ts` — the profile contract documents the provider ids;
 *   - `index.ts` — doc comments about the qdiv0-proven guards;
 *   - `qdiv0-config.ts` — the config schema module (owner decision): its NAME
 *     and its exported symbol names carry the mark, its prose does not;
 *   - the module path `./qdiv0-config.ts` wherever a module imports the
 *     schema — the same owner-decided seam;
 *   - a provenance URL citing a measurement (`https://qdiv0.com/…`,
 *     `https://nan.builders/…`): a citation, not an identity claim;
 *   - a settings-file example in a docstring (`nan-provider.json`, the
 *     provider's own `settingsFile` example);
 *   - a command whose own name is the vendor's (`/nan-debug`, `/nan-usage`):
 *     the command name is declared by the provider, not the core.
 *
 * Everything else — identity, sidecar names, env families, defaults, error
 * texts — resolves from `activeProfile()` (`profile.name`, `sidecarFile()`,
 * `logTag`, `gpuCliBin()`).
 *
 * The sweep is case-sensitive, exactly as the acceptance criterion writes it:
 * `rg -n "qdiv0|QDivZero|nan|NaN" src/core -g '*.ts'`, minus the seams above.
 */

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");
const CORE_DIR = join(REPO_ROOT, "src", "core");

/** Files whose vendor mark is a documented seam (contents allowed to name it). */
const SEAM_FILES = new Set(["profile.ts", "index.ts"]);

/** The AC sweep pattern: `qdiv0`, `QDivZero`, `nan` or `NaN`, case-sensitive. */
const VENDOR_MARK = /qdiv0|QDivZero|nan|NaN/;

/**
 * Exported symbol names that carry the config-schema module's mark: the
 * stability contract keeps these names, so they are part of the seam.
 */
const SEAM_IDENTIFIERS = [
  "loadQdiv0Config",
  "parseQdiv0Config",
  "Qdiv0Config",
  "Qdiv0ParanoidMode",
  "withQdiv0PlatformFeatures",
  "registerQdiv0AutoRouter",
  "QDIV0_CONFIG_FILE",
] as const;

/** Global `Number.NaN` / `Number.isNaN` spellings are JavaScript, not a mark. */
function withoutLanguageSpellings(line: string): string {
  return line.replaceAll("Number.isNaN", "").replaceAll("Number.NaN", "");
}

/** Strip the documented seam occurrences so they do not count as marks. */
function withoutSeams(line: string): string {
  let out = withoutLanguageSpellings(line);
  for (const name of SEAM_IDENTIFIERS) out = out.replaceAll(name, "");
  out = out.replaceAll("./qdiv0-config.ts", "");
  out = out.replace(/https:\/\/qdiv0\.com\/\S+/g, "");
  out = out.replace(/https:\/\/nan\.builders\/\S+/g, "");
  out = out.replaceAll("nan-provider.json", "");
  return out;
}

/** A command whose own name is the vendor's (`/nan-debug`, `/nan-usage`). */
function vendorCommandName(line: string): boolean {
  return /\/nan-(debug|usage)|nan-(debug|usage)/.test(line);
}

function coreSourceFiles(): string[] {
  const glob = new Bun.Glob("*.ts");
  return [...glob.scanSync(CORE_DIR)].sort();
}

function readCore(file: string): string {
  return readFileSync(join(CORE_DIR, file), "utf8");
}

describe("vendor-mark sweep over src/core", () => {
  test("no core module carries a hard vendor mark outside the documented seams", () => {
    const offenders: string[] = [];
    for (const file of coreSourceFiles()) {
      if (SEAM_FILES.has(file)) continue;
      const lines = readCore(file).split("\n");
      lines.forEach((line, index) => {
        if (VENDOR_MARK.test(withoutSeams(line)) && !vendorCommandName(line)) {
          offenders.push(`${file}:${index + 1}: ${line.trim()}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });

  test("the named hard marks stay gone", () => {
    const all = coreSourceFiles().map(readCore).join("\n");
    expect(all).not.toContain('ROUTER_PROVIDER_ID = "qdiv0"');
    expect(all).not.toContain('DECIDER_PROVIDER_PRECEDENCE = ["qdiv0"]');
    expect(all).not.toContain("[pi-qdiv0-unlimited]");
    expect(all).not.toContain("QDivZero stream timed out");
    expect(all).not.toContain("exceeds QDivZero gateway limit");
    expect(all).not.toContain(".qdiv0/spill");
    expect(all).not.toContain('"qdiv0", id');
    expect(all).not.toContain('"nan-admission-shadow.jsonl"');
    expect(all).not.toContain('options.providerId ?? "nan"');
    expect(all).not.toContain('ADMISSION_SHADOW_FILE = "nan');
    expect(all).not.toContain('NAN_GPU_CLI_BIN = "nan"');
  });

  test("the router identity is resolved from the profile, never a literal", () => {
    const autoRouter = readCore("auto-router.ts");
    expect(autoRouter).not.toContain('= "qdiv0"');
    expect(autoRouter).toContain("routerProviderId()");
    const decisionRouter = readCore("decision-router.ts");
    expect(decisionRouter).not.toContain('["qdiv0"]');
    expect(decisionRouter).toContain("deciderProviderPrecedence()");
  });

  test("the spill path derives from the profile id", () => {
    const guard = readCore("request-size-guard.ts");
    expect(guard).toContain("defaultSpillDir");
    expect(guard).toMatch(/\.\$\{activeProfile\(\)\.id\.toLowerCase\(\)\}/);
  });

  test("no module logs under a vendor's own tag", () => {
    const offenders: string[] = [];
    for (const file of coreSourceFiles()) {
      if (SEAM_FILES.has(file)) continue;
      const lines = readCore(file).split("\n");
      lines.forEach((line, index) => {
        if (/\[(nan|qdiv0|pi-nan|pi-qdiv0)-provider\]/.test(line)) {
          offenders.push(`${file}:${index + 1}: ${line.trim()}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });

  test("the mid-conversation sidecar name is not a vendor literal", () => {
    expect(readCore("mid-convo-system.ts")).not.toContain(
      '"nan-mid-convo-system.jsonl"',
    );
    expect(readCore("mid-convo-system.ts")).toContain("sidecarFile(");
  });

  test("the admission shadow sidecar name derives from the profile", () => {
    const admission = readCore("admission.ts");
    expect(admission).not.toContain('"nan-admission-shadow.jsonl"');
    expect(admission).toContain("sidecarFile(");
  });

  test("the GPU CLI binary name derives from the profile, never a literal", () => {
    const cli = readCore("cli.ts");
    expect(cli).not.toContain('NAN_GPU_CLI_BIN = "nan"');
    expect(cli).not.toContain('?? "nan"');
    expect(cli).toContain("gpuCliBin()");
    expect(readCore("shell-guard.ts")).not.toContain('base === "nan"');
  });

  test("the reasoning-only guard scopes to the profile provider, not a literal", () => {
    const guard = readCore("reasoning-only-stream-guard.ts");
    expect(guard).not.toContain('options.providerId ?? "nan"');
    expect(guard).not.toContain("NaN timed out the stream");
  });

  test("the debug report's provider filter reads the profile", () => {
    const report = readCore("debug-report.ts");
    expect(report).not.toContain('record.provider !== "nan"');
  });
});
