/**
 * Payload-measurement sharing bench (resource optimization campaign).
 *
 * The request-size guard and the #49 HTTP-attempt tap serialize the same
 * outgoing payload object to measure its bytes. With the shared WeakMap the
 * second layer reads the cached number; without it each layer serialized a
 * full megabyte-scale transcript. Run: bun bench/payload-bytes.bench.ts
 */

import { bench, run, summary } from "mitata";
import { makeSnapshotTranscript } from "./fixture.ts";
import {
  requestPayloadBytes,
  readSharedMeasurement,
  storeSharedMeasurement,
} from "../src/core/payload-bytes.ts";

// Realistic pi-replay transcript (~300 KB serialized)
const payload = makeSnapshotTranscript(100);
const bytes = JSON.stringify(payload).length;

// ── two-layer measure WITHOUT sharing (the pre-optimization behavior) ───────

summary(() => {
  bench("two layers × JSON.stringify (no sharing)", () => {
    requestPayloadBytes(payload);
    requestPayloadBytes(payload);
  });

  bench("two layers, second reads the shared WeakMap", () => {
    requestPayloadBytes(payload);
    const shared = readSharedMeasurement(payload);
    if (shared === undefined)
      storeSharedMeasurement(payload, requestPayloadBytes(payload));
    readSharedMeasurement(payload);
  });
});

const shared = readSharedMeasurement(payload);
console.log(
  `payload ${bytes} bytes; shared measure: ${shared === undefined ? "cache cold" : "cached"}`,
);

await run();
process.exit(0);
