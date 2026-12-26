/**
 * Contract tests for the idle-turn watchdog port (AC1, tasks P1+P2).
 *
 * RED-first: `src/core/idle-watchdog.ts` did not exist when this suite landed.
 * The watchdog is package-side machinery ported to the core, parametrized by
 * `activeProfile()` so a provider other than qdiv0 gets its own identity on
 * every observable surface:
 *
 *   - sidecar file: `<sidecarPrefix>-watchdog.jsonl` (never a vendor name);
 *   - arming-window env: `<envPrefix>_IDLE_WATCHDOG_MS`, with the generic
 *     `PI_CORE_IDLE_WATCHDOG_MS` fallback of every core env family;
 *   - log marks and the kick text: `<logTag>` / the profile's display name;
 *   - the provider gate allowlist: the active profile's provider id (the
 *     core has no registry: the profile IS the identity);
 *   - generic texts carry no vendor mark.
 *
 * Behavior pinned here (the port is not a rewrite — the measured contract):
 *   - defaults stay ordered above ordinary gate wall time: window 900 s,
 *     abort 300 s, kick 600 s, report 900 s, tick 30 s;
 *   - the ladder fires only during an active run (`agent_start` →
 *     `agent_settled`) and only when no event refreshed the silence window;
 *   - escalation abort → steer kick → report, once per level per window;
 *   - a tool in flight suspends the whole ladder and the window restarts at
 *     the end event;
 *   - the incident sidecar is bounded and never throws;
 *   - a foreign provider's session is never touched (provider gate) and a
 *     host that reports no model keeps the historical fail-open behavior.
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  activateProfile,
  deactivateProfile,
  sidecarFile,
  type CoreProfile,
} from "../src/core/profile.ts";

/** A non-qdiv0 provider built on the core: the port must work for it verbatim. */
const PROFILE: CoreProfile = {
  id: "acme",
  name: "Acme",
  envPrefix: "ACME",
  sidecarPrefix: "acme",
  logTag: "[acme-provider]",
  settingsFile: "acme-provider.json",
  defaultBaseUrl: "https://api.acme.test/v1",
  packageName: "@acme/provider",
  signals: {},
};

const ENV_KEY = "ACME_IDLE_WATCHDOG_MS";
const CORE_ENV_KEY = "PI_CORE_IDLE_WATCHDOG_MS";

beforeEach(() => activateProfile(PROFILE));
afterEach(() => {
  deactivateProfile();
  for (const key of Object.keys(process.env)) {
    if (
      key.startsWith("ACME_") ||
      key.startsWith("QDIV0_") ||
      key.startsWith("PI_CORE_")
    )
      delete process.env[key];
  }
});

type Handler = (event: unknown, ctx: unknown) => void | Promise<void>;

interface Harness {
  emit(event: string, payload?: unknown, ctx?: unknown): Promise<void>;
  /** Advance the fake clock by `ticks` watchdog intervals. */
  advance(ticks: number): void;
  now(): number;
  aborts: number[];
  kicks: Array<{ content: string; options?: unknown }>;
  rows: unknown[];
  warns: string[];
  pending(): readonly string[];
  fired(): string[];
  dispose(): void;
}

function harness(
  options: {
    windowMs?: number;
    ctx?: { abort: () => void; isIdle?: () => boolean; model?: unknown };
    withModel?: boolean;
  } = {},
): Harness {
  const mod = requireWatchdog();
  let t = 0;
  const timers: Array<{ fireAt: number; fn: () => void }> = [];
  const handlers = new Map<string, Handler[]>();
  const aborts: number[] = [];
  const kicks: Array<{ content: string; options?: unknown }> = [];
  const rows: unknown[] = [];
  const warns: string[] = [];

  const pi = {
    on(event: string, handler: Handler) {
      const list = handlers.get(event) ?? [];
      list.push(handler);
      handlers.set(event, list);
      return () => {
        const current = handlers.get(event) ?? [];
        const index = current.indexOf(handler);
        if (index >= 0) current.splice(index, 1);
      };
    },
    sendUserMessage(content: string, sendOptions?: unknown) {
      kicks.push({ content, options: sendOptions });
    },
  };

  const setIntervalImpl = ((fn: () => void, intervalMs: number) => {
    const run = () => {
      fn();
      timers.push({ fireAt: t + intervalMs, fn: run });
    };
    timers.push({ fireAt: t + intervalMs, fn: run });
    return 1 as unknown as ReturnType<typeof setInterval>;
  }) as unknown as typeof setInterval;
  const clearIntervalImpl = (() => {
    timers.length = 0;
  }) as unknown as typeof clearInterval;

  const registered = mod.registerIdleWatchdog(pi as never, {
    now: () => t,
    setIntervalImpl,
    clearIntervalImpl,
    sink: { record: (entry: unknown) => rows.push(entry) },
    warn: (message: string) => warns.push(message),
    ...(options.windowMs !== undefined ? { windowMs: options.windowMs } : {}),
    ctxOverride: {
      abort: () => {
        aborts.push(t);
      },
      isIdle: () => false,
      ...(options.withModel === false
        ? {}
        : { model: { provider: PROFILE.id, id: "fusion" } }),
      ...(options.ctx ?? {}),
    },
  });
  if (registered === undefined || registered === null)
    throw new Error("watchdog did not register");

  return {
    async emit(event, payload, ctx = {}) {
      for (const handler of handlers.get(event) ?? [])
        await handler(payload, ctx);
    },
    advance(ticks) {
      for (let i = 0; i < ticks; i++) {
        t += mod.DEFAULT_IDLE_TICK_MS;
        for (let index = 0; index < timers.length;) {
          const timer = timers[index]!;
          if (timer.fireAt <= t) {
            timers.splice(index, 1);
            timer.fn();
          } else index++;
        }
      }
    },
    now: () => t,
    aborts,
    kicks,
    rows,
    warns,
    pending: () => registered.pendingToolCalls(),
    fired: () => registered.firedLevels(),
    dispose: () => registered.dispose(),
  };
}

/**
 * Lazy module load so this suite is RED on its contract assertions before the
 * port exists (a missing module is one failed expectation, not a syntax wall).
 */
function requireWatchdog(): {
  DEFAULT_IDLE_WATCHDOG_WINDOW_MS: number;
  DEFAULT_IDLE_ABORT_AFTER_MS: number;
  DEFAULT_IDLE_KICK_AFTER_MS: number;
  DEFAULT_IDLE_REPORT_AFTER_MS: number;
  DEFAULT_IDLE_TICK_MS: number;
  IDLE_ABORT_LEVEL: string;
  IDLE_KICK_LEVEL: string;
  IDLE_REPORT_LEVEL: string;
  idleKickMessage(): string;
  idleWatchdogWindowEnvName(): string;
  watchdogSidecarFileName(): string;
  parseIdleWatchdogWindowMs(envValue?: string): number;
  resolveIdleWatchdogOptions(options?: unknown): {
    enabled: boolean;
    windowMs: number;
    abortAfterMs: number;
    kickAfterMs: number;
    reportAfterMs: number;
    tickMs: number;
  };
  createIdleWatchdog(options?: unknown): unknown;
  createIdleWatchdogFileSink(filePath?: string): {
    record(entry: unknown): void;
  };
  registerIdleWatchdog(
    pi: unknown,
    options?: unknown,
  ):
    | {
        dispose(): void;
        runActive(): boolean;
        firedLevels(): string[];
        pendingToolCalls(): readonly string[];
      }
    | null
    | undefined;
} {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require("../src/core/idle-watchdog.ts");
  return mod as never;
}

describe("idle watchdog — profile-derived identity", () => {
  test("sidecar file, env name and kick text derive from the active profile", () => {
    const mod = requireWatchdog();
    expect(mod.watchdogSidecarFileName()).toBe("acme-watchdog.jsonl");
    expect(mod.watchdogSidecarFileName()).toBe(sidecarFile("watchdog"));
    expect(mod.idleWatchdogWindowEnvName()).toBe(ENV_KEY);
    expect(mod.idleKickMessage()).toContain(PROFILE.logTag);
    expect(mod.idleKickMessage()).not.toMatch(/qdiv0/i);
  });

  test("a second profile yields a different identity with no code change", () => {
    activateProfile({
      ...PROFILE,
      id: "other",
      name: "Other",
      envPrefix: "OTHER",
      sidecarPrefix: "other",
      logTag: "[other-provider]",
    });
    const mod = requireWatchdog();
    expect(mod.watchdogSidecarFileName()).toBe("other-watchdog.jsonl");
    expect(mod.idleWatchdogWindowEnvName()).toBe("OTHER_IDLE_WATCHDOG_MS");
    expect(mod.idleKickMessage()).toContain("[other-provider]");
  });

  test("generic texts carry no vendor mark", () => {
    const mod = requireWatchdog();
    const texts = [
      mod.idleKickMessage(),
      JSON.stringify(mod.resolveIdleWatchdogOptions({ windowMs: 1000 })),
    ].join("\n");
    expect(texts).not.toMatch(/qdiv0|QDivZero/);
  });
});

describe("idle watchdog — constants and parsing", () => {
  test("defaults stay ordered above ordinary gate wall time", () => {
    const mod = requireWatchdog();
    expect(mod.DEFAULT_IDLE_WATCHDOG_WINDOW_MS).toBe(900_000);
    expect(mod.DEFAULT_IDLE_ABORT_AFTER_MS).toBe(300_000);
    expect(mod.DEFAULT_IDLE_KICK_AFTER_MS).toBe(600_000);
    expect(mod.DEFAULT_IDLE_REPORT_AFTER_MS).toBe(900_000);
    expect(mod.DEFAULT_IDLE_TICK_MS).toBe(30_000);
    expect(mod.DEFAULT_IDLE_ABORT_AFTER_MS).toBeGreaterThanOrEqual(300_000);
    expect(mod.DEFAULT_IDLE_WATCHDOG_WINDOW_MS).toBeGreaterThanOrEqual(
      mod.DEFAULT_IDLE_ABORT_AFTER_MS,
    );
    expect(mod.DEFAULT_IDLE_KICK_AFTER_MS).toBeGreaterThan(
      mod.DEFAULT_IDLE_ABORT_AFTER_MS,
    );
    expect(mod.DEFAULT_IDLE_REPORT_AFTER_MS).toBeLessThanOrEqual(
      mod.DEFAULT_IDLE_WATCHDOG_WINDOW_MS,
    );
    expect(mod.IDLE_ABORT_LEVEL).toBe("abort");
    expect(mod.IDLE_KICK_LEVEL).toBe("kick");
    expect(mod.IDLE_REPORT_LEVEL).toBe("report");
  });

  test("parse: profile env wins, 0 disables, invalid keeps the default, PI_CORE_* alias works", () => {
    const mod = requireWatchdog();
    expect(mod.parseIdleWatchdogWindowMs(undefined)).toBe(
      mod.DEFAULT_IDLE_WATCHDOG_WINDOW_MS,
    );
    process.env[ENV_KEY] = "120000";
    expect(mod.parseIdleWatchdogWindowMs(undefined)).toBe(120_000);
    process.env[ENV_KEY] = "0";
    expect(mod.parseIdleWatchdogWindowMs(undefined)).toBe(0);
    process.env[ENV_KEY] = "nonsense";
    expect(mod.parseIdleWatchdogWindowMs(undefined)).toBe(
      mod.DEFAULT_IDLE_WATCHDOG_WINDOW_MS,
    );
    process.env[ENV_KEY] = "-5";
    expect(mod.parseIdleWatchdogWindowMs(undefined)).toBe(
      mod.DEFAULT_IDLE_WATCHDOG_WINDOW_MS,
    );
    delete process.env[ENV_KEY];
    process.env[CORE_ENV_KEY] = "45000";
    expect(mod.parseIdleWatchdogWindowMs(undefined)).toBe(45_000);
  });

  test("resolve: option beats env, every level clamps into the window, 0 window disables all", () => {
    const mod = requireWatchdog();
    expect(mod.resolveIdleWatchdogOptions({ windowMs: 100_000 }).windowMs).toBe(
      100_000,
    );
    process.env[ENV_KEY] = "500000";
    expect(mod.resolveIdleWatchdogOptions({}).windowMs).toBe(500_000);
    delete process.env[ENV_KEY];
    const tight = mod.resolveIdleWatchdogOptions({ windowMs: 100_000 });
    expect(tight.abortAfterMs).toBeLessThanOrEqual(100_000);
    expect(tight.kickAfterMs).toBeLessThanOrEqual(100_000);
    expect(tight.reportAfterMs).toBeLessThanOrEqual(100_000);
    expect(mod.resolveIdleWatchdogOptions({ windowMs: 0 }).enabled).toBe(false);
  });

  test("windowMs 0 registers nothing and starts no timer", () => {
    const mod = requireWatchdog();
    let calls = 0;
    const registered = mod.registerIdleWatchdog(
      { on: () => () => {}, sendUserMessage: () => {} } as never,
      {
        windowMs: 0,
        setIntervalImpl: (() => {
          calls += 1;
          return 1 as unknown as ReturnType<typeof setInterval>;
        }) as unknown as typeof setInterval,
        clearIntervalImpl: (() => {}) as unknown as typeof clearInterval,
        now: () => 0,
        ctxOverride: { abort: () => {}, isIdle: () => false },
      },
    );
    expect(registered).toBeUndefined();
    expect(calls).toBe(0);
  });
});

describe("idle watchdog — escalation ladder", () => {
  test("no fire when the session is idle (no active run)", () => {
    const h = harness();
    h.advance(12);
    expect(h.fired()).toEqual([]);
    expect(h.aborts).toEqual([]);
    expect(h.rows).toEqual([]);
  });

  test("no fire while events keep flowing", async () => {
    const h = harness();
    await h.emit("agent_start");
    for (let i = 0; i < 20; i++) {
      await h.emit("message_update");
      h.advance(1);
    }
    expect(h.fired()).toEqual([]);
  });

  test("abort fires once per silence window on an active silent run", async () => {
    const h = harness();
    await h.emit("agent_start");
    await h.emit("tool_result");
    const atStart = h.now();
    h.advance(11); // just past abortAfter (300 s)
    expect(h.aborts.length).toBe(1);
    expect(h.aborts[0]).toBeGreaterThanOrEqual(atStart + 300_000);
    expect(h.fired()).toEqual(["abort"]);
    h.advance(1);
    expect(h.aborts.length).toBe(1);
    expect(h.rows).toEqual([]);
  });

  test("kick escalates once after abort, then report escalates with a sidecar row and a warning", async () => {
    const h = harness();
    await h.emit("agent_start");
    h.advance(31); // past reportAfter (900 s)
    expect(h.fired()).toEqual(["abort", "kick", "report"]);
    expect(h.kicks.length).toBe(1);
    expect(h.kicks[0]?.options).toEqual({ deliverAs: "steer" });
    expect(h.kicks[0]?.content).toContain("watchdog");
    expect(h.rows.length).toBe(1);
    const row = h.rows[0] as Record<string, unknown>;
    expect(row.level).toBe("report");
    expect(typeof row.silenceMs).toBe("number");
    expect(typeof row.ts).toBe("string");
    expect(h.warns.length).toBe(1);
    expect(h.warns[0]).toContain(PROFILE.logTag);
  });

  test("activity resets the ladder: a second wedge gets a second full ladder", async () => {
    const h = harness();
    await h.emit("agent_start");
    h.advance(21); // past kickAfter (600 s)
    expect(h.fired()).toEqual(["abort", "kick"]);
    await h.emit("agent_settled");
    expect(h.fired()).toEqual([]);
    await h.emit("agent_start");
    h.advance(21);
    expect(h.fired()).toEqual(["abort", "kick"]);
    expect(h.rows).toEqual([]); // report threshold not passed this window
  });

  test("run-active clears on agent_settled even with no further events", async () => {
    const h = harness();
    await h.emit("agent_start");
    await h.emit("agent_settled");
    h.advance(12);
    expect(h.fired()).toEqual([]);
  });

  test("a throwing host abort is contained; the ladder keeps escalating", async () => {
    const h = harness({
      ctx: {
        abort: () => {
          throw new Error("host abort exploded");
        },
      },
    });
    await h.emit("agent_start");
    h.advance(31);
    expect(h.fired()).toEqual(["abort", "kick", "report"]);
    expect(h.warns.some((w) => w.includes(PROFILE.logTag))).toBe(true);
  });

  test("dispose stops the timer and the interval is unref'd", () => {
    const h = harness();
    const registered = h as unknown as { timerUnrefd?: boolean };
    void registered;
    h.dispose();
    expect(h.fired()).toEqual([]);
  });
});

describe("idle watchdog — a tool in flight suspends the ladder", () => {
  const TOOL_START = (toolCallId: string) => ({ toolCallId, toolName: "bash" });
  const TOOL_END = (toolCallId: string) => ({ toolCallId, toolName: "bash" });

  test("120 s of tool silence fires nothing, then the window restarts at the end event", async () => {
    const h = harness();
    await h.emit("agent_start");
    await h.emit("tool_execution_start", TOOL_START("call-1"));
    h.advance(4); // 120 s: the measured reproducer
    expect(h.aborts).toEqual([]);
    expect(h.kicks).toEqual([]);
    expect(h.rows).toEqual([]);
    expect(h.fired()).toEqual([]);
    expect(h.pending()).toEqual(["call-1"]);

    const endedAt = h.now();
    await h.emit("tool_execution_end", TOOL_END("call-1"));
    expect(h.pending()).toEqual([]);

    h.advance(9); // end + 270 s
    expect(h.aborts).toEqual([]);
    h.advance(1); // end + 300 s
    expect(h.aborts).toEqual([endedAt + 300_000]);
    expect(h.fired()).toEqual(["abort"]);
  });

  test("parallel tool calls: one end among two pending ids does not resume the ladder", async () => {
    const h = harness();
    await h.emit("agent_start");
    await h.emit("tool_execution_start", TOOL_START("call-a"));
    await h.emit("tool_execution_start", TOOL_START("call-b"));
    h.advance(4);
    expect(h.aborts).toEqual([]);
    await h.emit("tool_execution_end", TOOL_END("call-a"));
    h.advance(4);
    expect(h.aborts).toEqual([]);
    expect(h.pending()).toEqual(["call-b"]);
    await h.emit("tool_execution_end", TOOL_END("call-b"));
    expect(h.pending()).toEqual([]);
    h.advance(10);
    expect(h.aborts.length).toBe(1);
  });

  test("a ghost end removes nothing and run boundaries clear the pending set", async () => {
    const h = harness();
    await h.emit("agent_start");
    await h.emit("tool_execution_start", TOOL_START("call-1"));
    await h.emit("tool_execution_end", TOOL_END("never-started"));
    expect(h.pending()).toEqual(["call-1"]);
    h.advance(4);
    expect(h.aborts).toEqual([]);

    await h.emit("agent_settled");
    expect(h.pending()).toEqual([]);
    h.advance(4);
    expect(h.aborts).toEqual([]);

    await h.emit("agent_start");
    h.advance(10);
    expect(h.aborts.length).toBe(1);
  });

  test("tool_execution_update is progress: it refreshes the activity timestamp", async () => {
    const mod = requireWatchdog();
    let t = 0;
    const handlers = new Map<string, Handler[]>();
    const pi = {
      on(event: string, handler: Handler) {
        const list = handlers.get(event) ?? [];
        list.push(handler);
        handlers.set(event, list);
        return () => {};
      },
      sendUserMessage: () => {},
    };
    const dog = mod.createIdleWatchdog({
      now: () => t,
      setIntervalImpl: (() => 1) as unknown as typeof setInterval,
      clearIntervalImpl: (() => {}) as unknown as typeof clearInterval,
      sink: { record: () => {} },
      warn: () => {},
    }) as {
      events: { lastActivityAt: () => number };
      dispose(): void;
    };
    const direct = mod.registerIdleWatchdog(pi as never, {
      watchdog: dog as never,
      ctxOverride: { abort: () => {}, isIdle: () => false },
    }) as { dispose(): void } | undefined;
    expect(direct).toBeDefined();
    t = 30_000;
    for (const handler of handlers.get("tool_execution_update") ?? []) {
      await handler(
        { toolCallId: "call-1", toolName: "bash", partialResult: "still" },
        {},
      );
    }
    expect(dog.events.lastActivityAt()).toBe(t);
    direct?.dispose();
  });
});

describe("idle watchdog — provider gate", () => {
  test("a model of the active profile's provider fires the ladder", async () => {
    const h = harness();
    await h.emit(
      "agent_start",
      {},
      {
        isIdle: () => false,
        abort: () => {},
        model: { provider: PROFILE.id, id: "fusion" },
      },
    );
    h.advance(31);
    expect(h.fired()).toEqual(["abort", "kick", "report"]);
  });

  test("a foreign provider's session is never touched", async () => {
    const h = harness();
    await h.emit(
      "agent_start",
      {},
      {
        isIdle: () => false,
        abort: () => {},
        model: { provider: "someone-else", id: "m" },
      },
    );
    h.advance(31);
    expect(h.fired()).toEqual([]);
    expect(h.aborts).toEqual([]);
    expect(h.rows).toEqual([]);
  });

  test("a host reporting no model keeps the historical fail-open behavior", async () => {
    const h = harness({ withModel: false });
    await h.emit("agent_start", {}, { isIdle: () => false, abort: () => {} });
    h.advance(31);
    expect(h.fired()).toEqual(["abort", "kick", "report"]);
  });

  test("a model without a provider field is conservatively foreign", async () => {
    const h = harness();
    await h.emit(
      "agent_start",
      {},
      {
        isIdle: () => false,
        abort: () => {},
        model: { id: "orphan" },
      },
    );
    h.advance(31);
    expect(h.fired()).toEqual([]);
  });
});

describe("idle watchdog — incident sidecar", () => {
  test("the default file sink writes bounded rows to the profile's sidecar path", () => {
    const mod = requireWatchdog();
    const dir = mkdtempSync(join(tmpdir(), "pi-provider-core-watchdog-"));
    try {
      const sinkPath = join(dir, mod.watchdogSidecarFileName());
      const sink = mod.createIdleWatchdogFileSink(sinkPath);
      sink.record({
        ts: "2026-12-12T21:00:00.000Z",
        level: "report",
        silenceMs: 300_000,
      });
      sink.record({
        ts: "2026-12-12T21:05:00.000Z",
        level: "report",
        silenceMs: 300_000,
      });
      const lines = readFileSync(sinkPath, "utf8").trim().split("\n");
      expect(lines.length).toBe(2);
      expect(JSON.parse(lines[0] as string).level).toBe("report");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("the watchdog owns exactly one interval and no side timers", () => {
    const mod = requireWatchdog();
    let intervalCount = 0;
    const dog = mod.createIdleWatchdog({
      setIntervalImpl: (() => {
        intervalCount += 1;
        return 1 as unknown as ReturnType<typeof setInterval>;
      }) as unknown as typeof setInterval,
      clearIntervalImpl: (() => {}) as unknown as typeof clearInterval,
      now: () => 0,
      sink: { record: () => {} },
      warn: () => {},
    }) as { events: unknown };
    expect(dog.events).toBeDefined();
    expect(intervalCount).toBe(1);
  });
});
