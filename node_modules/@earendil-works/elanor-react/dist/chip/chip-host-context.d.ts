/**
 * Provided around a chip by a container that owns it, such as a composer's prompt drawing a chip
 * in its text. Not exported from the package: the dependency runs from the container to Chip.
 */
export interface ChipHostContextValue {
    /** Renders `data-selected` on `Chip.Root`. */
    readonly selected: boolean;
}
export declare const ChipHostContext: import("react").Context<ChipHostContextValue | null>;
