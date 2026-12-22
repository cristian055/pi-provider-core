/**
 * The element the bar sticks within: its nearest ancestor that clips or scrolls its overflow,
 * like `position: sticky` uses, or `null` for the document.
 */
export declare function scrollContainerOf(element: HTMLElement): HTMLElement | null;
/**
 * Fades the bar's shadow in as content scrolls beneath it: `--sticky-progress` is 0 at its resting
 * position and 1 once content has scrolled the fade distance beneath it. Returns the cleanup.
 */
export declare function watchStickyShadow(bar: HTMLElement): () => void;
