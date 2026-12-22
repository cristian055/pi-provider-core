/**
 * Small shared text utilities for the GPU tools.
 */

import { Buffer } from "node:buffer";

/** Default cap for remote text incorporated into a tool result. */
export const MAX_REMOTE_TEXT_BYTES = 8 * 1024;

/**
 * Cap text to `maxBytes` on a UTF-8 boundary, appending a total-size marker,
 * without leaving half a character behind.
 */
export function capText(
  text: string,
  maxBytes = MAX_REMOTE_TEXT_BYTES,
): string {
  const total = Buffer.byteLength(text);
  if (total <= maxBytes) return text;
  const suffix = `\n… [truncated: ${total} bytes total]`;
  const room = maxBytes - Buffer.byteLength(suffix);
  let body =
    room > 0 ? Buffer.from(text).subarray(0, room).toString("utf8") : "";
  if (body.endsWith("\uFFFD")) body = body.slice(0, -1);
  return `${body}${suffix}`;
}
