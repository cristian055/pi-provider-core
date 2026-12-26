/**
 * Feedback-sidecar naming (the send receipts of the provider's report
 * endpoint). The send flow itself is provider territory; the debug report
 * joins these receipts, so the file name resolves through the profile.
 */

import { sidecarFile } from "./profile.ts";

/** Sidecar base name for feedback-send receipts. */
export const FEEDBACK_SIDECAR = "feedback-sends";

/** The sidecar file name for the active provider (`<sidecarPrefix>-feedback-sends.jsonl`). */
export function feedbackFile(): string {
  return sidecarFile(FEEDBACK_SIDECAR);
}
