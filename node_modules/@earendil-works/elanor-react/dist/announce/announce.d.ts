export type AnnouncePriority = 'polite' | 'assertive';
/** `text` as a status says it: trimmed, without a trailing "…" or "...". */
export declare function announcedWords(text: string): string;
/**
 * Announces `message` to screen readers without moving focus. `from` picks the document and the
 * open modal dialog it is in, if any. A newer message replaces one not yet read. `priority`
 * defaults to `polite`.
 */
export declare function announce(message: string, from: Element, priority?: AnnouncePriority): void;
