/** The new border-box block sizes of a caller's elements that resized in one frame. */
export type SizeCallback = (blockSizes: ReadonlyMap<Element, number>) => void;
/**
 * Calls `callback` when `elements` resize, once a frame with the sizes of those that did, through
 * one `ResizeObserver` for every caller on the page. Like any `ResizeObserver`, it also reports
 * each element once after it starts observing. Returns the function that stops it.
 */
export declare function observeSize(elements: readonly Element[], callback: SizeCallback): () => void;
