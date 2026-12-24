/**
 * Shared outgoing-payload byte measurement (resource optimization).
 *
 * Two layers measure the fully serialized request payload: the request-size
 * guard (throws over the gateway limit) and the #49 HTTP-attempt tap (records
 * `payload_bytes`). When both wrap the same stream chain they serialized the
 * identical payload object back-to-back — a ≤700 KB transcript cost two
 * `JSON.stringify` walks (~100 µs each p50, plus the GC pressure of a
 * discarded megabyte-scale string) per request.
 *
 * This module owns the measurement once:
 *
 *   - `requestPayloadBytes(payload)` — the historic behavior, one
 *     `JSON.stringify` + `Buffer.byteLength`, `null` when unserializable;
 *   - `readSharedMeasurement(payload)` / `storeSharedMeasurement(payload,
 *     bytes)` — a WeakMap keyed on the payload object, so a sibling layer
 *     re-measuring the SAME object reads the cached number for free.
 *
 * WeakKeys mean the cache disappears with the payload: no leak, no
 * invalidation. A payload is never mutated between the measuring layers
 * (the sanitizer runs before both, and its output is the object that flows
 * down the chain unchanged), so one measurement is exact for every reader.
 *
 * Guard against unbounded growth without WeakRefs: entries vanish only with
 * the payload itself, which is the lifetime of one request — the map cannot
 * outgrow the set of concurrently-measured payloads.
 */

/**
 * The shared per-payload measurement. Weak keys: the entry dies with the
 * payload object, exactly the lifetime of one request chain.
 */
const measurements = new WeakMap<object, number | null>();

/** The utf8 byte length of the serialized payload, or null on failure. */
export function requestPayloadBytes(payload: unknown): number | null {
  try {
    return Buffer.byteLength(JSON.stringify(payload) ?? "", "utf8");
  } catch {
    return null;
  }
}

/** The cached measurement for this payload object, or undefined when absent. */
export function readSharedMeasurement(
  payload: unknown,
): number | null | undefined {
  if (typeof payload !== "object" || payload === null) return undefined;
  return measurements.get(payload);
}

/** Cache a measurement for sibling layers measuring the same payload object. */
export function storeSharedMeasurement(
  payload: unknown,
  bytes: number | null,
): void {
  if (typeof payload !== "object" || payload === null) return;
  measurements.set(payload, bytes);
}
