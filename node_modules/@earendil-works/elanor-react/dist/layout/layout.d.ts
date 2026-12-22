import { useRender } from '@base-ui/react/use-render';
export interface LayoutRootProps extends useRender.ComponentProps<'div'> {
}
/** The page frame. The document scrolls, not Root. */
export declare function LayoutRoot({ ref, render, ...props }: LayoutRootProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface LayoutHeaderProps extends useRender.ComponentProps<'header'> {
}
/** Optional top region. Not sticky by default. */
export declare function LayoutHeader({ ref, render, ...props }: LayoutHeaderProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface LayoutBodyProps extends useRender.ComponentProps<'div'> {
}
/** Holds up to two asides and the main content; a row from the medium breakpoint. */
export declare function LayoutBody({ ref, render, ...props }: LayoutBodyProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface LayoutAsideProps extends useRender.ComponentProps<'aside'> {
}
/** Side region, sticky and scrollable from the medium breakpoint. Name it with `aria-label`. */
export declare function LayoutAside({ ref, render, ...props }: LayoutAsideProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface LayoutMainProps extends useRender.ComponentProps<'main'> {
}
/** The main landmark. Fills the remaining width, without a cap. */
export declare function LayoutMain({ ref, render, ...props }: LayoutMainProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface LayoutFooterProps extends useRender.ComponentProps<'footer'> {
}
/** Optional bottom region. */
export declare function LayoutFooter({ ref, render, ...props }: LayoutFooterProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
