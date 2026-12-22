export type DrumTurnReason = 'drag' | 'wheel' | 'keyboard';
/** The track's transform for `position` (items); an item is `semantic.dimension.size.small`. */
export declare function trackTransform(position: number): string;
export interface DrumHost {
    readonly track: () => HTMLElement | null;
    /** The reader moved the drum to rest nearest item `index`. */
    readonly turned: (index: number, reason: DrumTurnReason) => void;
    /** Keep item `index` in front: new items came while the reader holds the drum. */
    readonly pin: (index: number) => void;
    /** The reader's hold is over: follow the newest item again. */
    readonly release: () => void;
    /** No roll is under way any more (it ended, was caught or cut): a replaced item may leave. */
    readonly settled: () => void;
}
export interface DrumUpdate {
    readonly front: number;
    readonly last: number;
    /** Whether items were only appended; otherwise positions shifted. */
    readonly grew: boolean;
    /** The Root's `live`; the drum also checks visibility and reduced motion. */
    readonly live: boolean;
}
export interface Drum {
    /** After each commit: rolls, cuts or holds still. Returns whether it rolled. */
    readonly update: (next: DrumUpdate) => boolean;
    /** Listens to the line; returns the detach function. */
    readonly attach: (line: HTMLElement) => () => void;
}
export declare function createDrum(host: DrumHost): Drum;
