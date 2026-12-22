type Source = 'hover' | 'focus';
interface OverflowTip {
    /** The cut-off label; the popup covers it exactly. */
    anchor: HTMLElement;
    text: string | null;
    source: Source;
    open: boolean;
}
export interface OverflowTooltipStore {
    /** Shows the row's full name if its label is cut off; otherwise closes the tooltip. */
    show: (row: HTMLElement | null, source: Source) => void;
    /** Closes the tooltip if `source` opened it. Returns whether it was open. */
    hide: (source: Source | 'all') => boolean;
    dispose: () => void;
    get: () => OverflowTip | null;
    subscribe: (listener: () => void) => () => void;
}
/**
 * One tooltip for the whole tree. State lives outside React, like the tab stop, so showing it
 * renders only the tooltip, never the rows.
 */
export declare function createOverflowTooltipStore(): OverflowTooltipStore;
export declare function OverflowTooltip({ store }: {
    store: OverflowTooltipStore;
}): import("react").JSX.Element | null;
export {};
