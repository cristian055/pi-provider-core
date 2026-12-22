/** A library or renderer loaded once: on first use, again after a failure. */
export interface LoadedOnce<Value> {
    /** The value, loading it on the first call. A failed load rejects, and the next call tries again. */
    readonly get: () => Promise<Value>;
    /** The value, once loaded. */
    readonly now: () => Value | undefined;
}
export declare function loadedOnce<Value>(load: () => Promise<Value>): LoadedOnce<Value>;
