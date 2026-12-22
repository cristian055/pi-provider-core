import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area';
export type { ScrollAreaRootState, ScrollAreaViewportState, ScrollAreaContentState, ScrollAreaScrollbarState, ScrollAreaThumbState, ScrollAreaCornerProps, } from '@base-ui/react/scroll-area';
export type ScrollAreaRootProps = BaseScrollArea.Root.Props;
export interface ScrollAreaViewportProps extends BaseScrollArea.Viewport.Props {
    /**
     * Fades the content out at each edge with more to scroll to; a fade shrinks as a person scrolls
     * to its edge. It adds to a visible Scrollbar, which doesn't fade. Root draws the focus ring.
     * Renders `data-fade`.
     */
    readonly fade?: boolean | undefined;
}
export type ScrollAreaContentProps = BaseScrollArea.Content.Props;
export type ScrollAreaScrollbarVisibility = 'always' | 'scrolling';
export interface ScrollAreaScrollbarProps extends BaseScrollArea.Scrollbar.Props {
    /** `always` while content overflows; `scrolling` only while a person scrolls or points at it. */
    readonly visibility?: ScrollAreaScrollbarVisibility;
}
export type ScrollAreaThumbProps = BaseScrollArea.Thumb.Props;
export declare function ScrollAreaRoot({ ref, className, ...props }: ScrollAreaRootProps): import("react").JSX.Element;
/**
 * A Viewport named with `aria-label` or `aria-labelledby` is a `region` landmark with that name
 * while its content overflows, and has no role or name while it fits. Another `role` keeps its role
 * and name.
 */
export declare function ScrollAreaViewport({ ref, fade, className, render, role, 'aria-label': label, 'aria-labelledby': labelledBy, ...props }: ScrollAreaViewportProps): import("react").JSX.Element;
export declare function ScrollAreaContent({ ref, className, ...props }: ScrollAreaContentProps): import("react").JSX.Element;
/** Renders `data-visibility`, and `data-reader-scrolling` while a person scrolls. */
export declare function ScrollAreaScrollbar({ ref, visibility, className, ...props }: ScrollAreaScrollbarProps): import("react").JSX.Element;
export declare function ScrollAreaThumb({ ref, className, ...props }: ScrollAreaThumbProps): import("react").JSX.Element;
