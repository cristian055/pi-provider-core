export interface EngineOptions {
    /**
     * How many results the engine keeps, the least recently used dropped first: by default 256 for a
     * diagram engine, and 64 for a highlighter engine, whose results weigh more. `0` keeps none.
     */
    readonly size?: number | undefined;
}
/** Results by key: the ones made, the least recently used dropped first, and the ones on the way. */
export interface Kept<Result> {
    /** The result made for `key`, `null` for one that can't be made, or `undefined` if none yet. */
    readonly peek: (key: string) => Result | null | undefined;
    /** The result for `key`: the one kept, the one on the way, or the one `make` makes, kept. */
    readonly get: (key: string, make: () => Promise<Result | null>) => Promise<Result | null>;
}
/** Results by key, as many as `options` say, else `defaultSize`. */
export declare function kept<Result>(options: EngineOptions | undefined, defaultSize: number): Kept<Result>;
