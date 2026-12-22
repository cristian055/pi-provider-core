import { useRender } from '@base-ui/react/use-render';
export type SkeletonState = {
    readonly loading: boolean;
    /** The children are only strings or numbers, so the placeholder covers each line of the text instead of the element. */
    readonly text: boolean;
};
export interface SkeletonProps extends useRender.ComponentProps<'span', SkeletonState> {
    /** Covers the content with a placeholder of the same size. */
    readonly loading?: boolean;
}
/** Covers content that is still loading with a placeholder of its size. Renders a `span` by default. */
export declare function Skeleton({ ref, render, loading, children, ...props }: SkeletonProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface SkeletonTextProps extends Omit<useRender.ComponentProps<'span'>, 'children'> {
    /** Number of placeholder lines. */
    readonly lines?: number;
}
/** Placeholder lines in the size of the surrounding text, each a bar as tall as its capitals. Renders a `span` by default. */
export declare function SkeletonText({ ref, render, lines, ...props }: SkeletonTextProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
