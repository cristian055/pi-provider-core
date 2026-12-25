/**
 * Vendor-marks sweep (AC3).
 *
 * The core is a shared engine: no provider another one would register may find
 * its own vendor marks in generic core texts, paths or router identities. The
 * sweep is the `rg -n "qdiv0|QDivZero" src/core -g '*.ts'` the acceptance
 * criteria name, expressed as a test so a future module cannot quietly
 * reintroduce one.
 *
 * Allowed seams (documented, owner-decided):
 *   - `profile.ts` — the profile contract documents the provider ids;
 *   - `index.ts` — doc comments about the qdiv0-proven guards;
 *   - `qdiv0-config.ts` — the config schema module (owner decision): its NAME
 *     and its exported symbol names carry the mark, its prose does not;
 *   - the module path `./qdiv0-config.ts` wherever a module imports the
 *     schema — the same owner-decided seam;
 *   - a provenance URL citing the measurement that produced a constant
 *     (`https://qdiv0.com/…`): a citation, not an identity claim.
 *
 * The sweep is case-sensitive, exactly as the acceptance criterion writes it:
 * `rg -n "qdiv0|QDivZero" src/core -g '*.ts'`, minus the seams above.
 */

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");
const CORE_DIR = join(REPO_ROOT, "src", "core");

/** Files whose vendor mark is a documented seam (contents allowed to name it). */
const SEAM_FILES = new Set(["profile.ts", "index.ts"]);

/** The AC sweep pattern: `qdiv0` or `QDivZero`, case-sensitive. */
const VENDOR_MARK = /qdiv0|QDivZero/;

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

/** Strip the documented seam occurrences so they do not count as marks. */
function withoutSeams(line: string): string {
  let out = line;
  for (const name of SEAM_IDENTIFIERS) out = out.replaceAll(name, "");
  out = out.replaceAll("./qdiv0-config.ts", "");
  out = out.replace(/https:\/\/qdiv0\.com\/\S+/g, "");
  return out;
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
        if (VENDOR_MARK.test(withoutSeams(line))) {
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
});
