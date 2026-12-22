import { useRender } from '@base-ui/react/use-render';
export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type GridSpan = GridColumns | 'full';
export type GridBreakpoint = 'base' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge';
export type GridResponsiveSpan = GridSpan | Partial<Record<GridBreakpoint, GridSpan>>;
export type GridStart = GridColumns | 'auto' | 'end';
export type GridResponsiveStart = GridStart | Partial<Record<GridBreakpoint, GridStart>>;
export type GridGap = 'xxSmall' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge';
export interface GridRootProps extends useRender.ComponentProps<'div'> {
    /** Number of equal tracks. */
    readonly columns?: GridColumns;
    /** Space between tracks. */
    readonly gap?: GridGap;
}
export declare function GridRoot({ ref, columns, gap, render, className, ...props }: GridRootProps): import("react").JSX.Element;
export interface GridItemProps extends useRender.ComponentProps<'div'> {
    /**
     * Tracks to span, or `full` for a full row. Key by container breakpoint, such as
     * `{base: 'full', small: 6}`; each value applies until the next key.
     */
    readonly span?: GridResponsiveSpan;
    /** Track to start on, or `end` for the row's end. Keyed like `span`; full rows ignore it. */
    readonly start?: GridResponsiveStart;
}
export declare function GridItem({ ref, span, start, render, className, ...props }: GridItemProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface GridSubgridProps extends GridItemProps {
}
export declare function GridSubgrid({ ref, span, start, render, className, ...props }: GridSubgridProps): import("react").JSX.Element;
