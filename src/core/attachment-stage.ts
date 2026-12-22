/**
 * Attachment staging for the multimodal tool path (the chat request consumes
 * the queue once per request). Provider-agnostic: any provider whose gateway
 * accepts staged documents uses this queue from its own tool definitions.
 */

/** What the chat path consumes per request. */
export interface StagedAttachment {
  filename: string;
  fileData: string;
  bytes: number;
}

/** Module-level stage, emptied by `takeStagedAttachments()`. */
const staged: StagedAttachment[] = [];

/** Per-request gateway limits (measured on the qdiv0 multimodal launch). */
export const MAX_ATTACHMENTS_PER_REQUEST = 10;
export const MAX_ATTACHMENT_TOTAL_BYTES = 50 * 1024 * 1024;

/** Stage one attachment (the tool's execute path appends). */
export function stageAttachment(attachment: StagedAttachment): void {
  staged.push(attachment);
}

/** Drain the staged attachments (the chat path calls this once per request). */
export function takeStagedAttachments(): StagedAttachment[] {
  return staged.splice(0, staged.length);
}

/** Attachments currently staged. */
export function stagedAttachmentCount(): number {
  return staged.length;
}
