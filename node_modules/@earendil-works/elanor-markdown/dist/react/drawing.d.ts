/**
 * Where a drawing is: `loading` until the engine answers, `drawn` with what it made, or `source`
 * when there's no engine, it can't draw this, or it failed.
 */
export type Drawing<Result> = {
    readonly state: 'loading';
} | {
    readonly state: 'drawn';
    readonly result: Result;
} | {
    readonly state: 'source';
};
export interface DrawingOptions {
    /**
     * The drawings of one thing, such as a diagram at each width: while the drawing for `key` is on
     * its way, the last one of the group shown shows on, never the source.
     */
    readonly group?: string | undefined;
    /** Whether `draw` may draw yet, such as once a diagram knows its width: until then, `peek` only. */
    readonly ready?: boolean | undefined;
}
/**
 * What `engine` draws for `key`. What `peek` gives at once shows at once, also on mount; else the
 * source shows until `draw` answers, or the last drawing of its `group`. A failure is reported and
 * keeps the source. `peek` and `draw` must give the same drawing for the same engine and key.
 */
export declare function useDrawing<Engine extends WeakKey, Result>(engine: Engine | undefined, key: string, peek: (engine: Engine) => Result | null | undefined, draw: (engine: Engine) => Promise<Result | null>, { group, ready }?: DrawingOptions): Drawing<Result>;
